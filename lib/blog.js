// lib/blog.js
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const postsDirectory = path.join(process.cwd(), 'content/blog');

export function getLatestPost() {
  if (!fs.existsSync(postsDirectory)) {
    return null;
  }
  const files = fs.readdirSync(postsDirectory).filter(file => file.endsWith('.mdx') || file.endsWith('.md'));
  const posts = files.map(file => {
    const fullPath = path.join(postsDirectory, file);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data } = matter(fileContents);
    return {
      slug: file.replace(/\.(mdx|md)$/, ''),
      title: data.title || file.replace(/\.(mdx|md)$/, ''),
      date: data.date || '',
      summary: data.summary || data.description || '',
      draft: data.draft === true,
    };
  }).filter(post => !post.draft);

  posts.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  return posts[0] || null;
}
