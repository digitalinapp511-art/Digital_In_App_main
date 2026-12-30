import { memo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    num: "01",
    title: "Discovery & Scope",
    desc: "We align on business goals, user workflows, technical requirements, and a realistic milestone plan before writing a line of code.",
  },
  {
    num: "02",
    title: "UI/UX & Architecture",
    desc: "Interactive wireframes, scalable database schemas, and API contracts designed for speed, security, and maintainability.",
  },
  {
    num: "03",
    title: "Sprint Engineering",
    desc: "Iterative frontend, backend, and mobile development with weekly demos, clean code reviews, and continuous QA testing.",
  },
  {
    num: "04",
    title: "Launch & Scale",
    desc: "Smooth production deployment, cloud monitoring, documentation, and long-term engineering support as your product grows.",
  },
];

const ProcessStrip = () => {
  return (
    <section className="border-y border-slate-200/80 bg-[#09090B] py-20 text-white md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
              How We Work
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              From idea to production in four clear stages
            </h2>
          </div>

          <Link
            to="/process"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 transition hover:text-white"
          >
            See full process
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="border-t border-white/15 pt-6"
            >
              <span className="font-mono-tech text-xs font-semibold text-indigo-400">
                {step.num}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-white">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-6 text-slate-400">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(ProcessStrip);
