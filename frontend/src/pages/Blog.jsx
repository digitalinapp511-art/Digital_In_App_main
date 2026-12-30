import { ArrowRight, Calendar, Clock, Search } from "lucide-react";
import axios from "axios";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";

function Blog() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!API) return;
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API}/blogs`);
        if (Array.isArray(res.data?.allPost)) {
          setPosts(res.data.allPost);
        }
      } catch (error) {
        console.error("Blog API error:", error.message);
      }
    };
    fetchData();
  }, []);

  const filtered = posts.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.title || "").toLowerCase().includes(q) ||
      String(p.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Engineering Insights
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            Blog: AI, SaaS, ERP &amp; software engineering.
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-7 text-slate-400">
            Practical notes on building scalable web apps, Flutter products,
            custom ERPs, and growth systems.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex max-w-md items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <Search size={17} className="text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>

        {filtered.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => (
              <article
                key={post._id || post.slug}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-md"
              >
                {post.image && (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="h-48 w-full object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    {post.date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} /> {post.date}
                      </span>
                    )}
                    {post.readTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} /> {post.readTime}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-lg font-bold text-slate-950">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {post.excerpt}
                    </p>
                  )}
                  <Link
                    to={`/blog/${post.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600"
                  >
                    Read article <ArrowRight size={13} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h2 className="font-display text-xl font-bold text-slate-950">
              {API ? "No articles found" : "Insights coming soon"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {API
                ? "Try a different search term or check back soon for new engineering posts."
                : "New engineering articles, SaaS notes, and product case studies will appear here soon. In the meantime, explore our flagship products."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/dinex-pos"
                className="rounded-lg bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                Explore DineX POS
              </Link>
              <Link
                to="/divine-bhakti"
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Explore Divine Bhakti
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Blog;
