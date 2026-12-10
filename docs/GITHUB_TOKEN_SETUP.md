# GitHub Personal Access Token (PAT) Guide for Blog Publishing

To enable the publishing server to commit new blog posts to your GitHub repository and trigger deployment, you need a **GitHub Personal Access Token (PAT)**.

## How to Create a GitHub PAT

1. Go to [GitHub Settings > Developer Settings > Personal Access Tokens](https://github.com/settings/tokens?type=beta) (Fine-grained tokens recommended) or [Classic Tokens](https://github.com/settings/tokens).
2. Click **Generate new token (classic)** or **Fine-grained token**.
3. Configure permissions:
   - **Repository permissions**: `Contents` -> **Read and write** (required to commit `.mdx` files to `content/blog/`).
4. Generate and copy the token (`ghp_...`).

## Adding it to your `.env`

Add your GitHub token to your root `.env` file (`C:\Users\hariz\Desktop\Projects - Hariz\Hariz-Portfolio-Github\.env`):

```env
ADMIN_SECRET_KEY=your-secure-bearer-token-here
BLOG_API_URL=http://localhost:4000/api/v1/blog
GITHUB_TOKEN=ghp_your_actual_github_token_here
GITHUB_OWNER=Hariz-Harisun
GITHUB_REPO=Hariz-Harisun.github.io
GITHUB_BRANCH=main
```

Restart your server (`npm run dev:all`) and publishing requests will successfully authenticate with GitHub and trigger your deployment workflow.
