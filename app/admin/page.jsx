'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  FiFileText, FiPlus, FiEdit2, FiTrash2, FiCheckCircle, FiXCircle, 
  FiLock, FiUnlock, FiRefreshCw, FiSearch, FiArrowLeft, FiLogOut, FiEye, FiSettings 
} from 'react-icons/fi';

// Auto-growing textarea component
function AutoGrowTextarea({ value, onChange, onFocus, onKeyDown, onClick, placeholder }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => {
        onChange(e);
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
      }}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      onClick={onClick}
      rows={1}
      placeholder={placeholder}
      className="w-full bg-transparent border-0 focus:outline-none text-gray-200 font-mono text-sm resize-none overflow-hidden p-1 leading-relaxed"
    />
  );
}

export default function AdminPage() {
  const [secretKey, setSecretKey] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('hariz_cms_secret') || '' : '');
  const [apiUrl, setApiUrl] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('hariz_cms_api') || 'http://localhost:4000' : 'http://localhost:4000');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [posts, setPosts] = useState([]);
  const [view, setView] = useState('dashboard'); // 'dashboard', 'list', 'editor'
  const [currentPost, setCurrentPost] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Editor form state
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('Technology');
  const [formTags, setFormTags] = useState('');
  const [formCoverImage, setFormCoverImage] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formPublished, setFormPublished] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [pastedImagePreview, setPastedImagePreview] = useState(null);
  const [imgAltInput, setImgAltInput] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const verifyAndLogin = useCallback(async (key, url) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${url}/api/v1/blog`, {
        headers: {
          'Authorization': `Bearer ${key}`
        }
      });
      const data = await res.json();
      if (res.ok || data.success) {
        setIsAuthenticated(true);
        localStorage.setItem('hariz_cms_secret', key);
        localStorage.setItem('hariz_cms_api', url);
        setPosts(data.data || []);
        setView('dashboard');
      } else {
        setError(data.message || 'Authentication failed');
      }
    } catch (err) {
      setError(`Failed to connect to API at ${url}. Ensure server is running.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (secretKey) {
      verifyAndLogin(secretKey, apiUrl);
    }
  }, [secretKey, apiUrl, verifyAndLogin]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    verifyAndLogin(secretKey, apiUrl);
  };

  const handleLogout = () => {
    localStorage.removeItem('hariz_cms_secret');
    setIsAuthenticated(false);
    setSecretKey('');
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/v1/blog`);
      const data = await res.json();
      if (data.success) {
        setPosts(data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setIsEditing(false);
    setCurrentPost(null);
    setFormTitle('');
    setFormSlug('');
    setFormDescription('');
    setFormCategory('Technology');
    setFormTags('Next.js, Web Development');
    setFormCoverImage('');
    setFormContent('# Introduction\n\nWrite your blog content here...');
    setFormPublished(false);
    setView('editor');
  };

  const handleEditPost = (post) => {
    setIsEditing(true);
    setCurrentPost(post);
    setFormTitle(post.title || '');
    setFormSlug(post.slug || '');
    setFormDescription(post.description || '');
    setFormCategory(post.category || 'Technology');
    setFormTags(Array.isArray(post.tags) ? post.tags.join(', ') : (post.tags || ''));
    setFormCoverImage(post.coverImage || '');
    setFormContent(post.content || '');
    setFormPublished(post.published || false);
    setView('editor');
  };

  const handleSavePost = async (shouldPublish) => {
    setLoading(true);
    setError('');
    setSuccessMessage('');

    const payload = {
      title: formTitle,
      slug: formSlug || undefined,
      description: formDescription,
      category: formCategory,
      tags: typeof formTags === 'string' ? formTags.split(',').map(t => t.trim()).filter(Boolean) : (formTags || []),
      coverImage: formCoverImage,
      content: formContent,
      published: shouldPublish !== undefined ? shouldPublish : formPublished
    };

    try {
      let url = `${apiUrl}/api/v1/blog`;
      let method = 'POST';

      if (isEditing && currentPost) {
        url = `${apiUrl}/api/v1/blog/${currentPost.slug}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${secretKey}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage(data.message || 'Saved successfully!');
        await fetchPosts();
        setTimeout(() => {
          setView('list');
          setSuccessMessage('');
        }, 1200);
      } else {
        setError(data.message || 'Failed to save post');
      }
    } catch (err) {
      setError(err.message || 'Network error while saving. Ensure API server is running on port 4000.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (slug) => {
    if (!confirm(`Are you sure you want to delete post "${slug}"?`)) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/v1/blog/${slug}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${secretKey}`
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage('Post deleted successfully');
        await fetchPosts();
      } else {
        setError(data.message || 'Failed to delete');
      }
    } catch (err) {
      setError('Error deleting post');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (post) => {
    const action = post.published ? 'unpublish' : 'publish';
    const targetPublishedState = !post.published;
    setLoading(true);
    setPosts(posts.map(p => p.slug === post.slug ? { ...p, syncing: true } : p));
    try {
      const res = await fetch(`${apiUrl}/api/v1/blog/${post.slug}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${secretKey}`
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage(`Post ${action}ed. Waiting for GitHub Actions & live slug verification at /blog/${post.slug}/...`);
        
        // Poll deployment status until GitHub Actions workflow succeeds AND the slug is live on website
        let isFullyLive = false;
        let attempts = 0;
        while (!isFullyLive && attempts < 30) {
          await new Promise(r => setTimeout(r, 6000)); // wait 6 seconds between checks
          attempts++;
          try {
            const statusRes = await fetch(`${apiUrl}/api/v1/blog/${post.slug}/deploy-status?published=${targetPublishedState}`);
            const statusData = await statusRes.json();
            if (statusData.success && statusData.data.isFullyLive) {
              isFullyLive = true;
            }
          } catch (e) {
            // ignore network glitch during poll
          }
        }

        if (isFullyLive) {
          setSuccessMessage(`Slug /blog/${post.slug}/ verified live and active on GitHub Pages!`);
        } else {
          setSuccessMessage(`Deployment triggered for /blog/${post.slug}/. Verification check timed out — please verify live URL in 1 minute.`);
        }

        await fetchPosts();
      } else {
        setError(data.message || 'Failed to update status');
        await fetchPosts();
      }
    } catch (err) {
      setError('Error toggling publish status');
      await fetchPosts();
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <FiLock className="text-indigo-400 text-2xl" />
            <h1 className="text-2xl font-bold tracking-tight">CMS Admin Access</h1>
          </div>
          {error && (
            <div className="bg-red-950/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase mb-1">API Endpoint URL</label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Admin Secret Key (Bearer Token)</label>
              <input
                type="password"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="Enter admin secret key"
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
            >
              {loading ? <FiRefreshCw className="animate-spin" /> : <FiUnlock />}
              Access CMS Dashboard
            </button>
          </form>
        </div>
      </main>
    );
  }

  const publishedCount = posts.filter(p => p.published).length;
  const draftCount = posts.filter(p => !p.published).length;
  const filteredPosts = posts.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.slug.toLowerCase().includes(searchTerm.toLowerCase());
    if (statusFilter === 'published') return matchesSearch && p.published;
    if (statusFilter === 'draft') return matchesSearch && !p.published;
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Hariz CMS & Blog Publishing
          </h1>
          <nav className="flex items-center gap-2 ml-6">
            <button
              onClick={() => setView('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === 'dashboard' ? 'bg-gray-800 text-indigo-400' : 'text-gray-400 hover:text-gray-200'}`}
            >
              Dashboard
            </button>
            <button
              onClick={() => { setView('list'); fetchPosts(); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === 'list' ? 'bg-gray-800 text-indigo-400' : 'text-gray-400 hover:text-gray-200'}`}
            >
              Articles ({posts.length})
            </button>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { fetchPosts(); }}
            className="p-2 text-gray-400 hover:text-gray-200 bg-gray-900 border border-gray-800 rounded-lg transition-colors"
            title="Refresh Data"
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} />
          </button>
          <a
            href="/"
            target="_blank"
            className="px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg text-sm text-gray-300 hover:text-white transition-colors"
          >
            View Portfolio ↗
          </a>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 bg-red-950/40 border border-red-900/50 rounded-lg text-sm text-red-300 hover:bg-red-900/50 transition-colors flex items-center gap-1.5"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {error && (
          <div className="bg-red-950/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg mb-6 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-400 hover:text-red-200 font-bold">×</button>
          </div>
        )}
        {successMessage && (
          <div className="bg-green-950/50 border border-green-800 text-green-200 px-4 py-3 rounded-lg mb-6 text-sm flex items-center justify-between">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage('')} className="text-green-400 hover:text-green-200 font-bold">×</button>
          </div>
        )}

        {/* Dashboard View */}
        {view === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Total Articles</span>
                  <FiFileText className="text-indigo-400 text-xl" />
                </div>
                <div className="text-3xl font-bold text-gray-100">{posts.length}</div>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Published</span>
                  <FiCheckCircle className="text-green-400 text-xl" />
                </div>
                <div className="text-3xl font-bold text-gray-100">{publishedCount}</div>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Drafts</span>
                  <FiXCircle className="text-amber-400 text-xl" />
                </div>
                <div className="text-3xl font-bold text-gray-100">{draftCount}</div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Quick Actions</h2>
                <button
                  onClick={handleCreateNew}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <FiPlus /> New Article
                </button>
              </div>
              <p className="text-sm text-gray-400">
                Manage your blog posts, publish drafts, update content, or create new posts via REST API and CMS. All changes automatically commit to GitHub and trigger deployment.
              </p>
            </div>
          </div>
        )}

        {/* Article List View */}
        {view === 'list' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full md:w-auto flex-1">
                <div className="relative w-full md:w-80">
                  <FiSearch className="absolute left-3 top-3 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search articles..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-gray-200"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <button
                onClick={handleCreateNew}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <FiPlus /> New Article
              </button>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-900/50">
                      <th className="p-4">Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Date</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 text-sm">
                    {filteredPosts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-gray-500">
                          No articles found.
                        </td>
                      </tr>
                    ) : (
                      filteredPosts.map((post) => (
                        <tr key={post.slug} className="hover:bg-gray-850/50 transition-colors">
                          <td className="p-4 font-medium text-gray-200">
                            <div>{post.title}</div>
                            <div className="text-xs text-gray-500 font-mono">/{post.slug}</div>
                          </td>
                          <td className="p-4 text-gray-400">{post.category}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${post.syncing ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-900/50 animate-pulse' : post.published ? 'bg-green-950/60 text-green-400 border border-green-900/50' : 'bg-amber-950/60 text-amber-400 border border-amber-900/50'}`}>
                              {post.syncing ? <FiRefreshCw className="animate-spin" /> : post.published ? <FiCheckCircle /> : <FiXCircle />}
                              {post.syncing ? 'Syncing / Deploying...' : post.published ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td className="p-4 text-gray-400 text-xs">{post.publishedAt}</td>
                          <td className="p-4 text-right space-x-2">
                            <button
                              onClick={() => handleTogglePublish(post)}
                              className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs font-medium text-gray-300 transition-colors"
                              title={post.published ? 'Unpublish' : 'Publish'}
                            >
                              {post.published ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              onClick={() => handleEditPost(post)}
                              className="p-1.5 bg-gray-800 hover:bg-indigo-600 rounded-lg text-gray-300 hover:text-white transition-colors"
                              title="Edit"
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              onClick={() => handleDeletePost(post.slug)}
                              className="p-1.5 bg-gray-800 hover:bg-red-600 rounded-lg text-gray-300 hover:text-white transition-colors"
                              title="Delete"
                            >
                              <FiTrash2 />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Article Editor View */}
        {view === 'editor' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setView('list')}
                className="text-sm text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
              >
                <FiArrowLeft /> Back to Articles
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className="px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg text-sm text-gray-300 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <FiEye /> {previewMode ? 'Edit Mode' : 'Preview'}
                </button>
                <button
                  onClick={() => handleSavePost(false)}
                  disabled={loading}
                  className="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg text-sm font-medium transition-colors"
                >
                  Save as Draft
                </button>
                <button
                  onClick={() => handleSavePost(true)}
                  disabled={loading}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  {loading && <FiRefreshCw className="animate-spin" />}
                  Publish Post
                </button>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Article title..."
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Slug (URL friendly)</label>
                  <input
                    type="text"
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    placeholder="auto-generated-from-title"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Category</label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="Next.js, React, Cloud"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Description / Summary</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  placeholder="Brief description for SEO and article cards..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Cover Image URL</label>
                <input
                  type="text"
                  value={formCoverImage}
                  onChange={(e) => setFormCoverImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-200"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-3">
                    <label className="block text-xs font-medium text-gray-400 uppercase">Markdown Content</label>
                    <button
                      type="button"
                      onClick={() => setImageModalOpen(true)}
                      className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-indigo-400 hover:text-indigo-300 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 border border-gray-700"
                    >
                      <span>📷 Insert Photo</span>
                    </button>
                  </div>
                  <span className="text-xs text-gray-500">Supports Markdown & GFM</span>
                </div>
                {previewMode ? (
                  <div className="w-full bg-gray-950 border border-gray-800 rounded-lg p-6 min-h-[400px] prose prose-invert max-w-none text-gray-200 overflow-y-auto space-y-3 font-sans">
                    {(() => {
                      // Normalize unicode & line endings
                      const cleanText = formContent.normalize('NFC');
                      const lines = cleanText.split('\n');
                      let inCodeBlock = false;
                      let codeBlockContent = [];
                      let inTable = false;
                      let tableRows = [];

                      const elements = [];

                      lines.forEach((line, idx) => {
                        const trimmed = line.trim();

                        // Code blocks ```
                        if (trimmed.startsWith('```')) {
                          if (inCodeBlock) {
                            elements.push(
                              <pre key={`code-${idx}`} className="bg-gray-900 border border-gray-800 p-4 rounded-lg font-mono text-xs text-indigo-300 overflow-x-auto my-3">
                                <code>{codeBlockContent.join('\n')}</code>
                              </pre>
                            );
                            codeBlockContent = [];
                            inCodeBlock = false;
                          } else {
                            inCodeBlock = true;
                          }
                          return;
                        }

                        if (inCodeBlock) {
                          codeBlockContent.push(line);
                          return;
                        }

                        // Tables | col | col |
                        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
                          if (!inTable) {
                            inTable = true;
                            tableRows = [];
                          }
                          if (!trimmed.includes('---')) {
                            const cells = trimmed.split('|').filter(Boolean).map(c => {
                              const cellText = c.trim();
                              return cellText
                                .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
                                .replace(/\*([^*]+)\*/g, '<em class="italic text-gray-200">$1</em>')
                                .replace(/`([^`]+)`/g, '<code class="bg-gray-900 border border-gray-800 px-1 py-0.5 rounded text-indigo-300 font-mono text-[10px]">$1</code>');
                            });
                            tableRows.push(cells);
                          }
                          return;
                        } else if (inTable) {
                          // Render accumulated table
                          elements.push(
                            <div key={`table-${idx}`} className="overflow-x-auto my-3">
                              <table className="w-full text-left border-collapse border border-gray-800 text-xs">
                                <tbody>
                                  {tableRows.map((row, rIdx) => (
                                    <tr key={rIdx} className={rIdx === 0 ? 'bg-gray-900 font-bold border-b border-gray-800 text-white' : 'border-b border-gray-800/50'}>
                                      {row.map((cell, cIdx) => (
                                        <td key={cIdx} className="p-2 border-r border-gray-800 text-gray-300" dangerouslySetInnerHTML={{ __html: cell }}></td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          );
                          inTable = false;
                          tableRows = [];
                        }

                        // Headings
                        if (line.startsWith('# ')) {
                          elements.push(<h1 key={idx} className="text-3xl font-bold text-white mt-4 border-b border-gray-800 pb-2">{line.replace('# ', '')}</h1>);
                          return;
                        }
                        if (line.startsWith('## ')) {
                          elements.push(<h2 key={idx} className="text-2xl font-bold text-white mt-3">{line.replace('## ', '')}</h2>);
                          return;
                        }
                        if (line.startsWith('### ')) {
                          elements.push(<h3 key={idx} className="text-xl font-bold text-white mt-2">{line.replace('### ', '')}</h3>);
                          return;
                        }

                        // Blockquote >
                        if (line.startsWith('> ')) {
                          const quoteContent = line.replace('> ', '');
                          let formattedQuote = quoteContent
                            .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
                            .replace(/\*([^*]+)\*/g, '<em class="italic text-gray-200">$1</em>')
                            .replace(/`([^`]+)`/g, '<code class="bg-gray-900 border border-gray-800 px-1 py-0.5 rounded text-indigo-300 font-mono text-[10px]">$1</code>');
                          elements.push(<blockquote key={idx} className="border-l-4 border-indigo-500 pl-3 italic text-gray-400 my-2 text-xs" dangerouslySetInnerHTML={{ __html: formattedQuote }}></blockquote>);
                          return;
                        }

                        // Horizontal rule --- or *** or ___
                        if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
                          elements.push(<hr key={idx} className="border-gray-800 my-4" />);
                          return;
                        }

                        // Inline formatting parser (bold, italic, strikethrough, code, links, images)
                        let formatted = line
                          .replace(/!\[([^\]]+)\]\(([^)]+)\)(?:\s+data-size="([^"]+)")?/g, (match, alt, url, size) => {
                            const maxWidthClass = size === 'small' ? 'max-w-[240px]' : size === 'medium' ? 'max-w-[450px]' : size === 'large' ? 'max-w-[700px]' : 'w-full';
                            return `<img src="${url}" alt="${alt}" class="${maxWidthClass} h-auto mx-auto object-contain rounded-xl my-4" />`;
                          })
                          .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-indigo-400 underline">$1</a>')
                          .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
                          .replace(/\*([^*]+)\*/g, '<em class="italic text-gray-200">$1</em>')
                          .replace(/~~([^~]+)~~/g, '<del class="line-through text-gray-500">$1</del>')
                          .replace(/`([^`]+)`/g, '<code class="bg-gray-900 border border-gray-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono text-xs">$1</code>');

                        // Bullet lists (supporting indented sub-items)
                        if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('+ ')) {
                          const isIndented = line.startsWith('   ') || line.startsWith('\t') || line.startsWith('  ');
                          const listContent = trimmed.substring(2);
                          let formattedList = listContent
                            .replace(/!\[([^\]]+)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full rounded-lg my-2" />')
                            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-indigo-400 underline">$1</a>')
                            .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
                            .replace(/\*([^*]+)\*/g, '<em class="italic text-gray-200">$1</em>')
                            .replace(/~~([^~]+)~~/g, '<del class="line-through text-gray-500">$1</del>')
                            .replace(/`([^`]+)`/g, '<code class="bg-gray-900 border border-gray-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono text-xs">$1</code>');
                          
                          elements.push(
                            <li 
                              key={idx} 
                              className={`list-disc text-gray-300 ${isIndented ? 'ml-10 text-xs text-gray-400 my-0.5' : 'ml-6'}`} 
                              dangerouslySetInnerHTML={{ __html: formattedList }}
                            ></li>
                          );
                          return;
                        }

                        // Numbered lists
                        if (/^\d+\.\s/.test(line)) {
                          const numContent = line.replace(/^\d+\.\s/, '');
                          let formattedNum = numContent
                            .replace(/!\[([^\]]+)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full rounded-lg my-2" />')
                            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-indigo-400 underline">$1</a>')
                            .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
                            .replace(/\*([^*]+)\*/g, '<em class="italic text-gray-200">$1</em>')
                            .replace(/~~([^~]+)~~/g, '<del class="line-through text-gray-500">$1</del>')
                            .replace(/`([^`]+)`/g, '<code class="bg-gray-900 border border-gray-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono text-xs">$1</code>');
                          
                          // Check if previous line was NOT a numbered list item to restart numbering via CSS counter or value attribute
                          const prevLine = idx > 0 ? lines[idx - 1].trim() : '';
                          const isNewListGroup = !/^\d+\.\s/.test(prevLine);

                          elements.push(
                            <li 
                              key={idx} 
                              value={isNewListGroup ? 1 : undefined}
                              className="list-decimal ml-6 text-gray-300" 
                              dangerouslySetInnerHTML={{ __html: formattedNum }}
                            ></li>
                          );
                          return;
                        }

                        elements.push(
                          <p key={idx} className="leading-relaxed text-gray-300" dangerouslySetInnerHTML={{ __html: formatted }}></p>
                        );
                      });

                      return elements;
                    })()}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Visual Editor Area with inline image widgets */}
                    <div 
                      onPaste={(e) => {
                        const items = e.clipboardData?.items;
                        if (!items) return;
                        for (let i = 0; i < items.length; i++) {
                          if (items[i].type.indexOf('image') !== -1) {
                            const blob = items[i].getAsFile();
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const base64 = event.target.result;
                              const mdImageSnippet = `\n![Pasted Image](${base64}) data-size="full"\n`;
                              
                              const activeTa = window._activeTextarea;
                              if (activeTa && typeof activeTa.selectionStart === 'number') {
                                const start = activeTa.selectionStart;
                                const val = activeTa.value;
                                const updatedSubText = val.substring(0, start) + mdImageSnippet + val.substring(start);
                                
                                const regex = /!\[([^\]]*)\]\((data:image\/[^)]+)\)(?:\s+data-size="([^"]+)")?/g;
                                const parts = [];
                                let lastIdx = 0;
                                let match;
                                while ((match = regex.exec(formContent)) !== null) {
                                  if (match.index > lastIdx) parts.push({ type: 'text', content: formContent.substring(lastIdx, match.index) });
                                  parts.push({ type: 'image', raw: match[0] });
                                  lastIdx = regex.lastIndex;
                                }
                                if (lastIdx < formContent.length) parts.push({ type: 'text', content: formContent.substring(lastIdx) });

                                let textPartCount = 0;
                                const newFormContent = parts.map(p => {
                                  if (p.type === 'text') {
                                    if (window._activeTextarea_index === textPartCount) {
                                      textPartCount++;
                                      return updatedSubText;
                                    }
                                    textPartCount++;
                                  }
                                  return p.type === 'image' ? p.raw : p.content;
                                }).join('');

                                setFormContent(newFormContent);
                              } else {
                                setFormContent(formContent + mdImageSnippet);
                              }
                            };
                            reader.readAsDataURL(blob);
                            e.preventDefault();
                            break;
                          }
                        }
                      }}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg p-4 font-sans text-sm focus-within:border-indigo-500 text-gray-200 min-h-[400px] space-y-3"
                    >
                      <p className="text-xs text-gray-500 italic pb-2 border-b border-gray-900">
                        💡 Tip: You can paste images directly (Ctrl+V) anywhere or use &quot;Insert Photo&quot; above. Images display visually below.
                      </p>
                      
                      {/* Render blocks: split formContent by markdown images or render textarea */}
                      {(() => {
                        const regex = /!\[([^\]]*)\]\((data:image\/[^)]+)\)(?:\s+data-size="([^"]+)")?/g;
                        const parts = [];
                        let lastIdx = 0;
                        let match;

                        while ((match = regex.exec(formContent)) !== null) {
                          // Push text before image
                          if (match.index > lastIdx) {
                            parts.push({ type: 'text', content: formContent.substring(lastIdx, match.index) });
                          }
                          // Push image widget
                          parts.push({ type: 'image', alt: match[1], url: match[2], size: match[3] || 'full', raw: match[0] });
                          lastIdx = regex.lastIndex;
                        }
                        if (lastIdx < formContent.length) {
                          parts.push({ type: 'text', content: formContent.substring(lastIdx) });
                        }

                        return parts.map((part, pIdx) => {
                          if (part.type === 'image') {
                            return (
                              <div key={pIdx} className="relative my-4 group/img inline-block max-w-full">
                                <div className="relative rounded-xl overflow-hidden border border-gray-800 bg-black/40">
                                  <img 
                                    src={part.url} 
                                    alt={part.alt} 
                                    className={`h-auto mx-auto object-contain rounded-xl cursor-pointer ${
                                      part.size === 'small' ? 'max-w-[240px]' :
                                      part.size === 'medium' ? 'max-w-[450px]' :
                                      part.size === 'large' ? 'max-w-[700px]' : 'w-full max-w-none'
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      // Toggle active selection for float toolbar
                                      const el = e.currentTarget.nextElementSibling;
                                      if (el) el.classList.toggle('hidden');
                                    }}
                                  />
                                  {/* Floating Toolbar (Notch) - Shown on Click */}
                                  <div className="absolute top-2 right-2 hidden items-center gap-1 bg-gray-900/95 backdrop-blur border border-gray-700 rounded-lg p-1.5 shadow-xl z-25">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedRaw = part.raw.replace(/\sdata-size="[^"]+"/, '') + ` data-size="small"`;
                                        setFormContent(formContent.replace(part.raw, updatedRaw));
                                      }}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${!part.size || part.size === 'small' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                                    >
                                      S
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedRaw = part.raw.replace(/\sdata-size="[^"]+"/, '') + ` data-size="medium"`;
                                        setFormContent(formContent.replace(part.raw, updatedRaw));
                                      }}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${part.size === 'medium' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                                    >
                                      M
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedRaw = part.raw.replace(/\sdata-size="[^"]+"/, '') + ` data-size="large"`;
                                        setFormContent(formContent.replace(part.raw, updatedRaw));
                                      }}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${part.size === 'large' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                                    >
                                      L
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedRaw = part.raw.replace(/\sdata-size="[^"]+"/, '') + ` data-size="full"`;
                                        setFormContent(formContent.replace(part.raw, updatedRaw));
                                      }}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${part.size === 'full' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                                    >
                                      Full
                                    </button>
                                    <div className="h-3 w-[1px] bg-gray-700 mx-0.5"></div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = formContent.replace(part.raw, '');
                                        setFormContent(updated);
                                      }}
                                      className="px-2 py-0.5 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-semibold transition-colors"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          } else {
                            return (
                              <AutoGrowTextarea
                                key={pIdx}
                                value={part.content}
                                onChange={(e) => {
                                  const newParts = [...parts];
                                  newParts[pIdx].content = e.target.value;
                                  setFormContent(newParts.map(p => p.type === 'image' ? p.raw : p.content).join(''));
                                }}
                                onFocus={(e) => {
                                  window._activeTextarea = e.target;
                                  window._activeTextarea_index = pIdx;
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    window._activeTextarea = e.target;
                                    window._activeTextarea_index = pIdx;
                                  }
                                }}
                                onClick={(e) => {
                                  window._activeTextarea = e.target;
                                  window._activeTextarea_index = pIdx;
                                }}
                                placeholder="Write markdown text here..."
                              />
                            );
                          }
                        });
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Insert Photo Modal */}
            {imageModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-lg w-full shadow-2xl space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2"><span>📷</span> Insert Photo into Article</h3>
                  <p className="text-xs text-gray-400">Upload a photo from your device or paste an image directly from your clipboard.</p>
                  
                  {/* File Upload / Drag Drop Zone */}
                  <div 
                    onPaste={(e) => {
                      const items = e.clipboardData?.items;
                      if (!items) return;
                      for (let i = 0; i < items.length; i++) {
                        if (items[i].type.indexOf('image') !== -1) {
                          const blob = items[i].getAsFile();
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            setPastedImagePreview(event.target.result);
                          };
                          reader.readAsDataURL(blob);
                          e.preventDefault();
                          break;
                        }
                      }
                    }}
                    className="border-2 border-dashed border-gray-700 hover:border-indigo-500 rounded-xl p-6 text-center bg-gray-950 transition-colors focus:outline-none"
                    tabIndex={0}
                  >
                    {pastedImagePreview ? (
                      <div className="space-y-3">
                        <img src={pastedImagePreview} alt="Preview" className="max-h-40 mx-auto rounded-lg border border-gray-800 object-contain" />
                        <button
                          type="button"
                          onClick={() => setPastedImagePreview(null)}
                          className="text-xs text-red-400 hover:text-red-300 underline"
                        >
                          Remove / Choose another
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-300 font-medium">Click to upload or drag & drop</p>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB (or press Ctrl+V to paste)</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                setPastedImagePreview(event.target.result);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="block w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer mt-3"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Alt Text (Description)</label>
                    <input
                      type="text"
                      value={imgAltInput}
                      onChange={(e) => setImgAltInput(e.target.value)}
                      placeholder="Diagram showing AWS architecture..."
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => { setImageModalOpen(false); setPastedImagePreview(null); setImgAltInput(''); }}
                      className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!pastedImagePreview) return;
                        const mdImageSnippet = `\n![${imgAltInput || 'Image'}](${pastedImagePreview}) data-size="full"\n`;
                        
                        // Insert at active cursor position if tracked, else append
                        const activeTa = window._activeTextarea;
                        if (activeTa && typeof activeTa.selectionStart === 'number') {
                          const start = activeTa.selectionStart;
                          const val = activeTa.value;
                          const updatedSubText = val.substring(0, start) + mdImageSnippet + val.substring(start);
                          
                          // Find which part this textarea belongs to
                          const regex = /!\[([^\]]*)\]\((data:image\/[^)]+)\)(?:\s+data-size="([^"]+)")?/g;
                          const parts = [];
                          let lastIdx = 0;
                          let match;
                          while ((match = regex.exec(formContent)) !== null) {
                            if (match.index > lastIdx) parts.push({ type: 'text', content: formContent.substring(lastIdx, match.index) });
                            parts.push({ type: 'image', raw: match[0] });
                            lastIdx = regex.lastIndex;
                          }
                          if (lastIdx < formContent.length) parts.push({ type: 'text', content: formContent.substring(lastIdx) });

                          let textPartCount = 0;
                          const newFormContent = parts.map(p => {
                            if (p.type === 'text') {
                              if (window._activeTextarea_index === textPartCount) {
                                textPartCount++;
                                return updatedSubText;
                              }
                              textPartCount++;
                            }
                            return p.type === 'image' ? p.raw : p.content;
                          }).join('');

                          setFormContent(newFormContent);
                        } else {
                          setFormContent(formContent + mdImageSnippet);
                        }

                        setImageModalOpen(false);
                        setPastedImagePreview(null);
                        setImgAltInput('');
                      }}
                      disabled={!pastedImagePreview}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium transition-colors"
                    >
                      Insert into Article
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
