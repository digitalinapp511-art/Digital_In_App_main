import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#FAFAFA] px-4 py-24">
      <div className="max-w-lg text-center">
        <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.22em] text-indigo-600">
          Error 404
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-slate-950 md:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          The page you are looking for does not exist or may have moved. Head
          back home or explore our flagship products.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            <ArrowLeft size={15} />
            Back to Home
          </Link>
          <Link
            to="/dinex-pos"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            DineX POS
            <ArrowRight size={14} />
          </Link>
          <Link
            to="/divine-bhakti"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            Divine Bhakti
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default NotFound;
