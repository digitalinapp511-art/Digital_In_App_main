import { useEffect, useState } from "react";
import axios from "axios";
import { ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { Badge, PageHeader } from "../components/AdminUI";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";

function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        title="Live Blog List (MongoDB)"
        subtitle="Manage every live and AI-published blog article appearing on digitalinapp.in/blog."
        button="Refresh"
        onButtonClick={loadBlogs}
      />
      {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</div>}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b bg-slate-50">
              <tr>
                {["#", "Blog", "Category", "Author", "Status", "Created", "Action"].map((heading) => (
                  <th key={heading} className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {blogs.map((blog, index) => (
                <tr key={blog._id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 text-xs text-slate-500">{index + 1}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {blog.coverImage ? (
                        <img src={blog.coverImage} alt="" className="h-11 w-16 rounded-lg object-cover" />
                      ) : (
                        <div className="flex h-11 w-16 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-indigo-300">SEO</div>
                      )}
                      <div>
                        <p className="max-w-[300px] truncate text-sm font-bold text-slate-900">{blog.title}</p>
                        <a href={`/blog/${blog.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:underline">
                          /blog/{blog.slug} <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5"><span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">{blog.category}</span></td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{blog.author || "Editorial"}</td>
                  <td className="px-5 py-3.5"><Badge label={blog.status || "published"} /></td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{blog.createdAt ? new Date(blog.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                  <td className="px-5 py-3.5">
                    <button type="button" onClick={() => deleteBlog(blog._id)} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100">
                      <Trash2 size={13} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {loading && <div className="mt-4 rounded-2xl bg-white p-8 text-center text-sm text-slate-500"><RefreshCw size={16} className="mx-auto mb-2 animate-spin" /> Loading blogs...</div>}
      {!loading && blogs.length === 0 && <div className="mt-4 rounded-2xl bg-white p-8 text-center text-sm font-semibold text-slate-500">No live blogs yet. Use New Blog → AI Blog Auto-Drafter to publish one!</div>}
    </div>
  );
}

export default BlogList;
