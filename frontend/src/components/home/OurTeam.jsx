import { memo } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import founderImg from "../../assets/founder.jpeg";
import cofounderImg from "../../assets/cofounder.jpeg";

const leaders = [
  {
    name: "Vikrant Bhawani",
    role: "Founder & CEO",
    image: founderImg,
    desc: "Leading product vision, engineering direction, and growth strategy focused on scalable digital systems.",
    link: "/team/vikrant-bhawani",
    linkedin: "https://www.linkedin.com/in/vikrant-bhawani-saini-415980175/",
  },
  {
    name: "Ankit Kumar",
    role: "Co-Founder & COO",
    image: cofounderImg,
    desc: "Driving operations, client delivery, and team execution across web, mobile, and ERP engagements.",
    link: "/team",
  },
];

const OurTeam = memo(() => {
  return (
    <section id="team" className="border-t border-slate-200/80 bg-[#FAFAFA] py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
              Leadership
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
              Led by builders &amp; operators
            </h2>
          </div>

          <Link
            to="/team"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            Meet the full team
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {leaders.map((member) => (
            <div
              key={member.name}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/60"
            >
              <div className="grid sm:grid-cols-[200px_1fr]">
                <div className="h-64 overflow-hidden bg-slate-100 sm:h-full">
                  <img
                    src={member.image}
                    alt={member.name}
                    width={200}
                    height={256}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-col justify-between p-7">
                  <div>
                    <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.15em] text-indigo-600">
                      {member.role}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950">
                      {member.name}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {member.desc}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to={member.link}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-950 transition hover:text-indigo-600"
                    >
                      View profile
                      <ArrowRight size={14} />
                    </Link>

                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
                      >
                        LinkedIn
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default OurTeam;
