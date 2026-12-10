# Blog Publishing Service & CMS Documentation

A robust Blog Publishing Service and private administrative CMS for Hariz's Next.js Portfolio.

## Architecture

```
External Client / CMS (/admin)
  → REST API Server (Express.js on Railway / Local)
      → GitHub REST API (Octokit)
          → GitHub Repository (`content/blog/*.mdx`)
              → GitHub Actions (`deploy.yml`)
                  → GitHub Pages (Static Portfolio Deployment)
```

## 1. Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=4000
ADMIN_SECRET_KEY=your-secure-bearer-token-here
GITHUB_TOKEN=ghp_your_github_personal_access_token_here
GITHUB_OWNER=Hariz-Harisun
GITHUB_REPO=Hariz-Harisun.github.io
GITHUB_BRANCH=main
```

## 2. Local Development & Running

1. **Install dependencies**:
   ```bash
   cd server
   npm install
   ```

2. **Run the Publishing API server**:
   ```bash
   npm run dev
   # or npm start
   ```

3. **Access the CMS Interface**:
   - Start portfolio dev server: `npm run dev` (root)
   - Open browser at `http://localhost:3000/admin`
   - Enter API Endpoint URL (`http://localhost:4000`) and your `ADMIN_SECRET_KEY`.

## 3. API Endpoints Reference

All write operations require header: `Authorization: Bearer <ADMIN_SECRET_KEY>`.

| Method | Endpoint | Description | Payload / Params |
|---|---|---|---|
| GET | `/api/v1/health` | Health check | None |
| GET | `/api/v1/blog` | List all blog posts | None |
| GET | `/api/v1/blog/:slug` | Get specific post | None |
| POST | `/api/v1/blog` | Create a blog post | `{ title, description, content, tags, category, coverImage, published }` |
| PUT | `/api/v1/blog/:slug` | Update a blog post | `{ title, description, content, tags, category, coverImage, published }` |
| DELETE | `/api/v1/blog/:slug` | Delete a blog post | None |
| POST | `/api/v1/blog/:slug/publish` | Publish a draft | None |
| POST | `/api/v1/blog/:slug/unpublish` | Unpublish a post | None |

### Example cURL Request (Create Post):

```bash
curl -X POST http://localhost:4000/api/v1/blog \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-secure-bearer-token-here" \
  -d '{
    "title": "My New Cloud Architecture Journey",
    "description": "Learning AWS and microservices architecture.",
    "content": "# Introduction\n\nToday I explored...",
    "tags": ["AWS", "Cloud", "DevOps"],
    "category": "Cloud Computing",
    "published": true
  }'
```

## 4. Deployment

- **Publishing API**: Deploy the `server/` directory to **Railway**, **Render**, or **AWS Lambda**. Set environment variables in your cloud provider dashboard.
- **Portfolio & CMS Frontend**: Deployed automatically to **GitHub Pages** via GitHub Actions whenever the API commits changes to `content/blog/`.
