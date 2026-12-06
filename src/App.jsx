import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://jsonplaceholder.typicode.com/posts";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("Nilimesh Basu");
  const [category, setCategory] = useState("API");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activePost, setActivePost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPosts() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`${API_URL}?_limit=6`);
        if (!res.ok) throw new Error("Failed to fetch posts from API");
        const data = await res.json();
        setPosts(
          data.map((item) => ({
            id: item.id,
            title: item.title,
            author: `User ${item.userId}`,
            category: "API",
            content: item.body,
            updatedAt: new Date().toLocaleDateString(),
          }))
        );
      } catch (err) {
        setError(err.message || "Error loading posts");
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  function resetForm() {
    setTitle("");
    setAuthor("Nilimesh Basu");
    setCategory("API");
    setContent("");
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const today = new Date().toLocaleDateString();
    const payload = { title: title.trim(), body: content.trim(), userId: 1 };

    try {
      setError("");
      if (editingId !== null) {
        if (editingId <= 100) {
          const res = await fetch(`${API_URL}/${editingId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, id: editingId }),
          });
          if (!res.ok) throw new Error("Failed to update post on API");
        }
        const updated = {
          id: editingId,
          title: payload.title,
          author: author.trim() || "Anonymous",
          category: category.trim() || "API",
          content: payload.body,
          updatedAt: today,
        };
        setPosts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
        if (activePost?.id === editingId) setActivePost(updated);
        resetForm();
        return;
      }

      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create post on API");
      const created = await res.json();

      setPosts((prev) => [
        {
          id: created.id || Date.now(),
          title: payload.title,
          author: author.trim() || "Anonymous",
          category: category.trim() || "API",
          content: payload.body,
          updatedAt: today,
        },
        ...prev,
      ]);
      resetForm();
    } catch (err) {
      setError(err.message || "API request failed");
    }
  }

  function handleEdit(post) {
    setEditingId(post.id);
    setTitle(post.title);
    setAuthor(post.author);
    setCategory(post.category);
    setContent(post.content);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    try {
      setError("");
      if (id <= 100) {
        const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete post on API");
      }
      setPosts((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
      if (activePost?.id === id) setActivePost(null);
    } catch (err) {
      setError(err.message || "Delete failed");
    }
  }

  const categories = ["All", ...new Set(posts.map((p) => p.category))];
  const filteredPosts = posts.filter((post) => {
    const matchesCat = selectedCategory === "All" || post.category === selectedCategory;
    const q = search.toLowerCase();
    return (
      matchesCat &&
      (post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q))
    );
  });

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Blog Application (REST API)</h1>
          <p className="subtitle">Connected to {API_URL} with GET, POST, PUT, and DELETE</p>
        </div>
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">{posts.length}</span>
            <span className="stat-label">Loaded Posts</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{categories.length - 1}</span>
            <span className="stat-label">Categories</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="reader-banner" style={{ borderColor: "#dc2626" }}>
          <p className="reader-body" style={{ margin: 0, color: "#fca5a5" }}>{error}</p>
        </div>
      )}

      <main className="layout-grid">
        <section className="panel form-panel">
          <h2>{editingId !== null ? "Edit Post (PUT)" : "Create Post (POST)"}</h2>
          <form onSubmit={handleSubmit} className="post-form">
            <label className="field">
              <span>Title</span>
              <input type="text" placeholder="Enter post title..." value={title} onChange={(e) => setTitle(e.target.value)} required />
            </label>
            <div className="two-col">
              <label className="field">
                <span>Author</span>
                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} />
              </label>
              <label className="field">
                <span>Category</span>
                <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>Content</span>
              <textarea rows={5} placeholder="Write your blog post..." value={content} onChange={(e) => setContent(e.target.value)} required />
            </label>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">{editingId !== null ? "Update Post" : "Publish Post"}</button>
              {editingId !== null && <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </section>

        <section className="panel feed-panel">
          <div className="toolbar">
            <input type="search" className="search-input" placeholder="Search posts..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="select-input" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          {activePost && (
            <div className="reader-banner">
              <div className="reader-top">
                <span className="badge">{activePost.category}</span>
                <button type="button" className="btn btn-small btn-ghost" onClick={() => setActivePost(null)}>Close Reader</button>
              </div>
              <h3>{activePost.title}</h3>
              <p className="meta">By {activePost.author} • Updated {activePost.updatedAt}</p>
              <p className="reader-body">{activePost.content}</p>
            </div>
          )}

          {loading ? (
            <div className="empty-state"><p>Loading posts from API...</p></div>
          ) : (
            <div className="posts-list">
              {filteredPosts.length === 0 ? (
                <div className="empty-state"><p>No posts match your current filter.</p></div>
              ) : (
                filteredPosts.map((post) => (
                  <article key={post.id} className="post-card">
                    <div className="post-top">
                      <span className="badge">{post.category}</span>
                      <span className="meta">{post.updatedAt}</span>
                    </div>
                    <h3 className="post-title">{post.title}</h3>
                    <p className="meta">By {post.author}</p>
                    <p className="post-excerpt">{post.content}</p>
                    <div className="card-actions">
                      <button type="button" className="btn btn-small btn-secondary" onClick={() => setActivePost(post)}>Read</button>
                      <button type="button" className="btn btn-small btn-ghost" onClick={() => handleEdit(post)}>Edit</button>
                      <button type="button" className="btn btn-small btn-danger" onClick={() => handleDelete(post.id)}>Delete</button>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
