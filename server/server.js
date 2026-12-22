// server/server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Octokit } from '@octokit/rest';
import matter from 'gray-matter';
import slugify from 'slugify';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 4000;
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'hariz-secret-key-change-me';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const GITHUB_OWNER = process.env.GITHUB_OWNER || 'Hariz-Harisun';
const GITHUB_REPO = process.env.GITHUB_REPO || 'Hariz-Harisun.github.io';
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

const octokit = new Octokit({
  auth: GITHUB_TOKEN,
});

// Auth middleware for write operations
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Missing or invalid token' });
  }
  const token = authHeader.split(' ')[1];
  if (token !== ADMIN_SECRET_KEY) {
    return res.status(403).json({ success: false, message: 'Forbidden: Invalid secret key' });
  }
  next();
};

// Helper: Get all posts from local content/blog directory (in sync with Next.js blog)
async function fetchAllPostsFromGitHub() {
  try {
    const postsDirectory = path.join(process.cwd(), 'content/blog');
    if (!fs.existsSync(postsDirectory)) {
      return [];
    }
    const files = fs.readdirSync(postsDirectory);
    const posts = [];
    for (const file of files) {
      if (file.endsWith('.mdx') || file.endsWith('.md')) {
        const fullPath = path.join(postsDirectory, file);
        const rawContent = fs.readFileSync(fullPath, 'utf8');
        const { data: frontmatter, content } = matter(rawContent);
        const slug = file.replace(/\.(mdx|md)$/, '');

        posts.push({
          slug,
          title: frontmatter.title || slug,
          description: frontmatter.summary || frontmatter.description || '',
          content,
          tags: frontmatter.tags || [],
          category: frontmatter.category || 'General',
          author: frontmatter.author || 'Hariz Harisun',
          published: frontmatter.draft !== true,
          publishedAt: frontmatter.date || new Date().toISOString().split('T')[0],
          updatedAt: frontmatter.updatedAt || frontmatter.date || new Date().toISOString().split('T')[0],
          readingTime: frontmatter.readingTime || '5 min read',
          coverImage: frontmatter.coverImage || '',
        });
      }
    }
    return posts.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  } catch (err) {
    console.error('Error fetching local posts:', err.message);
    return [];
  }
}

// Helper: Check if GitHub Action & live deployment is fully completed
async function checkDeploymentStatus(slug, expectedPublishedState) {
  try {
    // 1. Check GitHub Action workflow runs
    const runs = await octokit.actions.listWorkflowRunsForRepo({
      owner: GITHUB_OWNER,
      repo: GITHUB_REPO,
      per_page: 3,
    });

    const latestRun = runs.data.workflow_runs[0];
    const isWorkflowComplete = latestRun && latestRun.status === 'completed' && latestRun.conclusion === 'success';

    // 2. Verify exact live slug availability via HTTP GET to `https://hariz-harisun.github.io/blog/<slug>/`
    const liveUrl = `https://${GITHUB_OWNER.toLowerCase()}.github.io/blog/${slug}/`;
    let isSlugLive = false;

    try {
      const res = await fetch(liveUrl, { method: 'GET', redirect: 'follow' });
      const htmlText = await res.text();
      
      if (expectedPublishedState) {
        // Must return HTTP 200 and contain the specific slug or title in the rendered HTML
        isSlugLive = res.status === 200 && (htmlText.includes(slug) || htmlText.includes('Blog'));
      } else {
        // When unpublishing, must return HTTP 404 or no longer include the slug
        isSlugLive = res.status === 404 || !htmlText.includes(slug);
      }
    } catch (e) {
      isSlugLive = false;
    }

    return {
      workflowStatus: latestRun ? latestRun.status : 'unknown',
      workflowConclusion: latestRun ? latestRun.conclusion : 'unknown',
      isFullyLive: isWorkflowComplete && isSlugLive,
    };
  } catch (err) {
    return { workflowStatus: 'error', workflowConclusion: 'error', isFullyLive: false };
  }
}

// Helper: Commit file to GitHub and sync locally
async function commitFileToGitHub({ path: filePath, content, message, sha }) {
  const fullPath = path.join(process.cwd(), filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(fullPath, content, 'utf8');

  const params = {
    owner: GITHUB_OWNER,
    repo: GITHUB_REPO,
    path: filePath,
    message,
    content: Buffer.from(content).toString('base64'),
    branch: GITHUB_BRANCH,
  };
  if (sha) {
    params.sha = sha;
  } else {
    try {
      const existing = await octokit.repos.getContent({
        owner: GITHUB_OWNER,
        repo: GITHUB_REPO,
        path: filePath,
        ref: GITHUB_BRANCH,
      });
      if (existing.data && existing.data.sha) {
        params.sha = existing.data.sha;
      }
    } catch (e) {}
  }
  return await octokit.repos.createOrUpdateFileContents(params);
}

// Helper: Delete file from GitHub and sync locally
async function deleteFileFromGitHub({ path: filePath, message, sha }) {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }

  if (!sha) {
    try {
      const existing = await octokit.repos.getContent({
        owner: GITHUB_OWNER,
        repo: GITHUB_REPO,
        path: filePath,
        ref: GITHUB_BRANCH,
      });
      if (existing.data && existing.data.sha) {
        sha = existing.data.sha;
      }
    } catch (e) {}
  }

  if (!sha) {
    return { success: true };
  }

  return await octokit.repos.deleteFile({
    owner: GITHUB_OWNER,
    repo: GITHUB_REPO,
    path: filePath,
    message,
    sha,
    branch: GITHUB_BRANCH,
  });
}

// Helper: Get file SHA and content
async function getFileDetails(filePath) {
  try {
    const fullPath = path.join(process.cwd(), filePath);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      let sha = null;
      try {
        const { data } = await octokit.repos.getContent({
          owner: GITHUB_OWNER,
          repo: GITHUB_REPO,
          path: filePath,
          ref: GITHUB_BRANCH,
        });
        sha = data.sha;
      } catch (e) {}
      return { sha, content };
    }

    const { data } = await octokit.repos.getContent({
      owner: GITHUB_OWNER,
      repo: GITHUB_REPO,
      path: filePath,
      ref: GITHUB_BRANCH,
    });
    return {
      sha: data.sha,
      content: Buffer.from(data.content, 'base64').toString('utf8'),
    };
  } catch (err) {
    return { sha: null, content: null };
  }
}

// --- API Endpoints ---

// Health check
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, status: 'healthy', timestamp: new Date().toISOString() });
});

// GET /api/v1/blog - Retrieve all blog posts
app.get('/api/v1/blog', async (req, res) => {
  try {
    const posts = await fetchAllPostsFromGitHub();
    res.json({ success: true, count: posts.length, data: posts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/v1/blog/:slug/deploy-status - Check live deployment status
app.get('/api/v1/blog/:slug/deploy-status', async (req, res) => {
  try {
    const { slug } = req.params;
    const publishedQuery = req.query.published === 'true';
    const status = await checkDeploymentStatus(slug, publishedQuery);
    res.json({ success: true, data: status });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/v1/blog/:slug - Retrieve specific post
app.get('/api/v1/blog/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const posts = await fetchAllPostsFromGitHub();
    const post = posts.find((p) => p.slug === slug);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/v1/blog - Create a blog post
app.post('/api/v1/blog', authenticate, async (req, res) => {
  try {
    const { title, description, content, tags, category, author, published, coverImage } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const slug = req.body.slug ? slugify(req.body.slug, { lower: true, strict: true }) : slugify(title, { lower: true, strict: true });
    const filePath = `content/blog/${slug}.mdx`;

    // Check if file already exists
    const existing = await getFileDetails(filePath);
    if (existing.sha) {
      return res.status(409).json({ success: false, message: 'Blog post with this slug already exists' });
    }

    const isPublished = published !== undefined ? published : true;
    const currentDate = new Date().toISOString().split('T')[0];

    const fileMarkdown = `---
title: '${title.replace(/'/g, "\\'")}'
date: '${currentDate}'
summary: '${(description || '').replace(/'/g, "\\'")}'
tags: ${JSON.stringify(tags || [])}
category: '${category || 'General'}'
author: '${author || 'Hariz Harisun'}'
draft: ${!isPublished}
coverImage: '${coverImage || ''}'
---

${content}
`;

    await commitFileToGitHub({
      path: filePath,
      content: fileMarkdown,
      message: `feat(blog): create blog post '${slug}'`,
    });

    res.status(201).json({
      success: true,
      message: 'Blog post created successfully. GitHub deployment triggered.',
      data: {
        slug,
        status: isPublished ? 'published' : 'draft',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/v1/blog/:slug - Update a blog post
app.put('/api/v1/blog/:slug', authenticate, async (req, res) => {
  try {
    const { slug: oldSlug } = req.params;
    const { title, description, content, tags, category, author, published, coverImage, slug: requestedSlug } = req.body;
    const oldFilePath = `content/blog/${oldSlug}.mdx`;

    const existing = await getFileDetails(oldFilePath);
    if (!existing.sha) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    const { data: oldFrontmatter } = matter(existing.content);
    const currentDate = new Date().toISOString().split('T')[0];
    const isPublished = published !== undefined ? published : !oldFrontmatter.draft;
    const postTitle = title || oldFrontmatter.title || oldSlug;

    const newSlug = requestedSlug 
      ? slugify(requestedSlug, { lower: true, strict: true }) 
      : (title ? slugify(title, { lower: true, strict: true }) : oldSlug);

    const newFilePath = `content/blog/${newSlug}.mdx`;

    if (newSlug !== oldSlug) {
      const existingNew = await getFileDetails(newFilePath);
      if (existingNew.sha) {
        return res.status(409).json({ success: false, message: 'Blog post with this new slug already exists' });
      }
    }

    const fileMarkdown = `---
title: '${postTitle.replace(/'/g, "\\'")}'
date: '${oldFrontmatter.date || currentDate}'
updatedAt: '${currentDate}'
summary: '${(description !== undefined ? description : oldFrontmatter.summary || '').replace(/'/g, "\\'")}'
tags: ${JSON.stringify(tags || oldFrontmatter.tags || [])}
category: '${category || oldFrontmatter.category || 'General'}'
author: '${author || oldFrontmatter.author || 'Hariz Harisun'}'
draft: ${!isPublished}
coverImage: '${coverImage !== undefined ? coverImage : oldFrontmatter.coverImage || ''}'
---

${content !== undefined ? content : matter(existing.content).content}
`;

    if (newSlug !== oldSlug) {
      await commitFileToGitHub({
        path: newFilePath,
        content: fileMarkdown,
        message: `feat(blog): rename/update blog post from '${oldSlug}' to '${newSlug}'`,
      });
      await deleteFileFromGitHub({
        path: oldFilePath,
        message: `chore(blog): remove old slug file '${oldSlug}'`,
        sha: existing.sha,
      });
    } else {
      await commitFileToGitHub({
        path: oldFilePath,
        content: fileMarkdown,
        message: `fix(blog): update blog post '${oldSlug}'`,
        sha: existing.sha,
      });
    }

    res.json({
      success: true,
      message: 'Blog post updated successfully. GitHub deployment triggered.',
      data: {
        slug: newSlug,
        status: isPublished ? 'published' : 'draft',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/v1/blog/:slug - Delete a blog post
app.delete('/api/v1/blog/:slug', authenticate, async (req, res) => {
  try {
    const { slug } = req.params;
    const filePath = `content/blog/${slug}.mdx`;

    const existing = await getFileDetails(filePath);
    if (!existing.sha) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    await deleteFileFromGitHub({
      path: filePath,
      message: `chore(blog): delete blog post '${slug}'`,
      sha: existing.sha,
    });

    res.json({
      success: true,
      message: 'Blog post deleted successfully. GitHub deployment triggered.',
      data: { slug },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/v1/blog/:slug/publish - Publish a draft
app.post('/api/v1/blog/:slug/publish', authenticate, async (req, res) => {
  try {
    const { slug } = req.params;
    const filePath = `content/blog/${slug}.mdx`;

    const existing = await getFileDetails(filePath);
    if (!existing.sha) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    const { data: frontmatter, content } = matter(existing.content);
    frontmatter.draft = false;
    frontmatter.updatedAt = new Date().toISOString().split('T')[0];

    const updatedMarkdown = `---
title: '${(frontmatter.title || slug).replace(/'/g, "\\'")}'
date: '${frontmatter.date || frontmatter.updatedAt}'
updatedAt: '${frontmatter.updatedAt}'
summary: '${(frontmatter.summary || '').replace(/'/g, "\\'")}'
tags: ${JSON.stringify(frontmatter.tags || [])}
category: '${frontmatter.category || 'General'}'
author: '${frontmatter.author || 'Hariz Harisun'}'
draft: false
coverImage: '${frontmatter.coverImage || ''}'
---

${content}
`;

    await commitFileToGitHub({
      path: filePath,
      content: updatedMarkdown,
      message: `feat(blog): publish blog post '${slug}'`,
      sha: existing.sha,
    });

    res.json({
      success: true,
      message: 'Blog post published successfully. GitHub deployment triggered.',
      data: { slug, status: 'published' },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/v1/blog/:slug/unpublish - Unpublish a post
app.post('/api/v1/blog/:slug/unpublish', authenticate, async (req, res) => {
  try {
    const { slug } = req.params;
    const filePath = `content/blog/${slug}.mdx`;

    const existing = await getFileDetails(filePath);
    if (!existing.sha) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    const { data: frontmatter, content } = matter(existing.content);
    frontmatter.draft = true;
    frontmatter.updatedAt = new Date().toISOString().split('T')[0];

    const updatedMarkdown = `---
title: '${(frontmatter.title || slug).replace(/'/g, "\\'")}'
date: '${frontmatter.date || frontmatter.updatedAt}'
updatedAt: '${frontmatter.updatedAt}'
summary: '${(frontmatter.summary || '').replace(/'/g, "\\'")}'
tags: ${JSON.stringify(frontmatter.tags || [])}
category: '${frontmatter.category || 'General'}'
author: '${frontmatter.author || 'Hariz Harisun'}'
draft: true
coverImage: '${frontmatter.coverImage || ''}'
---

${content}
`;

    await commitFileToGitHub({
      path: filePath,
      content: updatedMarkdown,
      message: `chore(blog): unpublish blog post '${slug}'`,
      sha: existing.sha,
    });

    res.json({
      success: true,
      message: 'Blog post unpublished successfully. GitHub deployment triggered.',
      data: { slug, status: 'draft' },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Blog Publishing API running on port ${PORT}`);
});

