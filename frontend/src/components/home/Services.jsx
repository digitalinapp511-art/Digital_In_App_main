import { memo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  Smartphone,
  LayoutDashboard,
  Brain,
  ServerCog,
  Palette,
} from "lucide-react";
import { useSiteConfig } from "../../context/SiteConfigContext";

const ICONS = {
  code: Code2,
  smartphone: Smartphone,
  dashboard: LayoutDashboard,
  brain: Brain,
  server: ServerCog,
  palette: Palette,
};

const Services = () => {
  const { config } = useSiteConfig();
  const visibleServices = (config.services || []).filter((s) => s.visible !== false);

  if (!visibleServices.length) return null;

  return (
    <section className="border-t border-slate-200/80 bg-white py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
              Capabilities
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
              End-to-end engineering services
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-slate-600">
              From architecture and interface design to production deployment
              and ongoing support.
            </p>
          </div>

          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            Explore all services
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((service, idx) => {
            const Icon = ICONS[service.iconKey] || Code2;
            return (
              <motion.div
                key={`${service.title}-${idx}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="group flex flex-col justify-between bg-white p-7 transition-colors hover:bg-slate-50/80 md:p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-900 transition group-hover:border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white">
                      <Icon size={19} />
                    </span>
                    <span className="font-mono-tech text-xs font-medium text-slate-400">
                      {service.code || String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-lg font-bold tracking-tight text-slate-950">
                    {service.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {service.desc}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(service.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={service.link || "/services"}
                    aria-label={service.title}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition group-hover:border-slate-950 group-hover:bg-slate-950 group-hover:text-white"
                  >
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default memo(Services);
