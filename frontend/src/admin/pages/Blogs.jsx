import { useEffect, useState } from "react";
import axios from "axios";
import { Save, Trash2, X, ExternalLink, RefreshCw } from "lucide-react";
import { Badge, PageHeader } from "../components/AdminUI";
import AiBlogDrafter from "../components/AiBlogDrafter";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";

function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    category: "WEB DEVELOPMENT",
    author: "Digital In App Editorial",
    readTime: 5,
    status: "published",
    shortDescription: "",
    content: "",
    tags: "",
    coverImage: null,
  });

  const loadBlogs = async () => {
    if (!API) return setLoading(false);
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/blogs`);
      const list = res.data?.blogs || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      setBlogs(list);
    } catch {
      setError("Could not load live blogs from MongoDB.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "coverImage") {
      setForm((prev) => ({ ...prev, coverImage: files?.[0] || null }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    setSaving(true);
    setError("");
    try {
      const slug =
        form.title.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-") ||
        `blog-${Date.now()}`;
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("slug", slug);
      fd.append("category", form.category);
      fd.append("author", form.author.trim() || "Admin");
      fd.append("readTime", String(Number(form.readTime) || 5));
      fd.append("status", form.status);
      fd.append("shortDescription", form.shortDescription.trim());
      fd.append("content", form.content.trim());
      fd.append("tags", JSON.stringify(form.tags.split(",").map((t) => t.trim()).filter(Boolean)));
      fd.append("publishDate", new Date().toISOString());
      if (form.coverImage) fd.append("coverImage", form.coverImage);

      await axios.post(`${API}/create/blog`, fd, { headers: getAuthHeaders() });
      setForm({
        title: "",
        category: "WEB DEVELOPMENT",
        author: "Digital In App Editorial",
        readTime: 5,
        status: "published",
        shortDescription: "",
        content: "",
        tags: "",
        coverImage: null,
      });
      setShowForm(false);
      await loadBlogs();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to publish blog.");
    } finally {
      setSaving(false);
    }
  };

  const deleteBlog = async (id) => {
    if (!window.confirm("Delete this blog permanently from MongoDB?")) return;
    try {
      await axios.delete(`${API}/blog/delete/${id}`, { headers: getAuthHeaders() });
      setBlogs((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete blog.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Blogs (Live MongoDB)"
        subtitle="Draft & publish SEO blogs with DIVA-1 Pro AI or create manually — synced live with /blog."
        button={showForm ? "Close Form" : "Create Blog"}
        onButtonClick={() => setShowForm((v) => !v)}
      />

      <AiBlogDrafter />

      {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Title *</label>
              <input name="title" value={form.title} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Enter SEO blog title" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm">
                {["AI", "ERP", "AI AGENTS", "MOBILE APP", "WEB DEVELOPMENT", "CMS", "Cybersecurity", "Digital Services", "SEO"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Author</label>
              <input name="author" value={form.author} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Read Time (min)</label>
              <input type="number" min="1" name="readTime" value={form.readTime} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Meta / Short Description</label>
              <input name="shortDescription" value={form.shortDescription} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" placeholder="140-158 character SEO summary..." />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Content (Markdown) *</label>
              <textarea required rows={6} name="content" value={form.content} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" placeholder="Write your helpful article content..." />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Tags (comma-separated)</label>
              <input name="tags" value={form.tags} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" placeholder="SEO, Dehradun, Website" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Cover Image (optional)</label>
              <input type="file" accept="image/*" name="coverImage" onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button disabled={saving} className="flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-50">
              <Save size={15} /> {saving ? "Publishing..." : "Publish Live Blog"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-2.5 text-xs font-bold text-slate-700">
              <X size={15} /> Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500">{loading ? "Loading..." : `${blogs.length} live blog(s) in MongoDB`}</p>
        <button type="button" onClick={loadBlogs} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {blogs.map((blog) => (
          <article key={blog._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {blog.coverImage ? (
              <img src={blog.coverImage} alt={blog.title} className="h-44 w-full object-cover" />
            ) : (
              <div className="flex h-44 items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-900 text-4xl font-black text-indigo-300">B</div>
            )}
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge label={blog.status || "published"} />
                <span className="font-mono-tech text-[10px] font-semibold text-indigo-600">{blog.category}</span>
              </div>
              <h3 className="mt-3 line-clamp-2 font-display text-base font-bold text-slate-950">{blog.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{blog.shortDescription || blog.slug}</p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <a href={`/blog/${blog.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
                  <ExternalLink size={12} /> View Live
                </a>
                <button type="button" onClick={() => deleteBlog(blog._id)} className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Blogs;
