// scripts/publish-blog.mjs
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import dotenv from 'dotenv';
import fetch from 'node-fetch'; // or global fetch in Node 18+

dotenv.config();

const API_URL = process.env.BLOG_API_URL || process.env.API_URL || 'http://localhost:4000/api/v1/blog';
const SECRET_KEY = process.env.ADMIN_SECRET_KEY;

async function publishBlogFile(filePath, options = {}) {
  if (!SECRET_KEY) {
    console.error('Error: ADMIN_SECRET_KEY is missing in environment variables (.env).');
    process.exit(1);
  }

  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`Error: File not found: ${absolutePath}`);
    process.exit(1);
  }

  const rawContent = fs.readFileSync(absolutePath, 'utf8');
  const { data: frontmatter, content } = matter(rawContent);

  const payload = {
    title: options.title || frontmatter.title || path.basename(filePath, path.extname(filePath)),
    slug: options.slug || frontmatter.slug || undefined,
    description: options.description || frontmatter.summary || frontmatter.description || '',
    category: options.category || frontmatter.category || 'Technology',
    tags: options.tags || frontmatter.tags || ['General'],
    coverImage: options.coverImage || frontmatter.coverImage || '',
    content,
    published: options.published !== undefined ? options.published : (frontmatter.draft !== true)
  };

  console.log(`Publishing "${payload.title}" to API (${API_URL})...`);

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SECRET_KEY}`
      },
      body: JSON.stringify(payload)
    });

    const result = await res.json();
    if (res.ok && result.success) {
      console.log('Success:', result.message);
      console.log('Data:', result.data);
    } else {
      console.error('API Error:', result.message || result);
      process.exit(1);
    }
  } catch (err) {
    console.error('Network or server error:', err.message);
    process.exit(1);
  }
}

// CLI execution
const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('Usage: node scripts/publish-blog.mjs <path-to-markdown-file>');
  process.exit(0);
}

publishBlogFile(args[0]);
