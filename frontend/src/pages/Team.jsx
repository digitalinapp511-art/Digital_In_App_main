import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import founderImg from "../assets/founder.jpeg";
import cofounderImg from "../assets/cofounder.jpeg";
import developer4Img from "../assets/developer4.jpg";
import vaibhavImg from "../assets/vaibhav.PNG";
import dhruvImg from "../assets/dhruv.jpeg";
import mohitImg from "../assets/mohit.jpg";
import ayushImg from "../assets/ayush.jpg";
import alkaImg from "../assets/alka.jpg";
import aryanImg from "../assets/aryan.jpg";
import tanishkaImg from "../assets/tanishka.jpg";
import niyatiImg from "../assets/niyati.jpg";
import priyanshiImg from "../assets/priyanshi.png";
import trishaImg from "../assets/trisha.png";
import abuzarImg from "../assets/abuzar.png";

const leadership = [
  {
    name: "Vikrant Bhawani",
    role: "Founder & CEO",
    image: founderImg,
    profile: "/team/vikrant-bhawani",
    desc: "Leading company vision, product architecture, and long-term engineering strategy.",
    tags: ["Vision", "Strategy", "Product"],
  },
  {
    name: "Ankit Kumar",
    role: "Co-Founder & COO",
    image: cofounderImg,
    desc: "Managing operations, client delivery, and execution across web, mobile, and ERP builds.",
    tags: ["Operations", "Delivery", "Growth"],
  },
];

const members = [
  { name: "Abuzar Ahmed", role: "Full Stack Developer", image: abuzarImg, tags: ["React", "Next.js", "Laravel", "MySQL"] },
  { name: "Anirudh Saini", role: "PHP Backend Developer", image: developer4Img, tags: ["PHP", "Laravel", "REST API", "MySQL"] },
  { name: "Vaibhav Baliyan", role: "Application Developer", image: vaibhavImg, tags: ["Flutter", "React Native", "Firebase"] },
  { name: "Dhruv Vashishtha", role: "Android Developer", image: dhruvImg, tags: ["Kotlin", "Compose", "Firebase"] },
  { name: "Mohit", role: "Mobile App Developer", image: mohitImg, tags: ["Kotlin", "MVVM", "Room DB"] },
  { name: "Ayush Pandey", role: "Frontend Developer", image: ayushImg, tags: ["React", "TypeScript", "Tailwind"] },
  { name: "Alka Rautela", role: "Frontend Developer", image: alkaImg, tags: ["React", "TypeScript", "Vite"] },
  { name: "Aryan Singh", role: "Sales & Business Dev", image: aryanImg, tags: ["Sales", "CRM", "Client Relations"] },
  { name: "Priyanshi Saini", role: "Sales & Business Dev", image: priyanshiImg, tags: ["Lead Gen", "Partnerships", "CRM"] },
  { name: "Tisha Bhatia", role: "Lead CRM", image: trishaImg, tags: ["CRM", "Pipeline", "Outreach"] },
  { name: "Tanishka Thapa", role: "Human Resources", image: tanishkaImg, tags: ["Hiring", "Onboarding", "Culture"] },
  { name: "Niyati Singhal", role: "Human Resources", image: niyatiImg, tags: ["Recruitment", "Operations"] },
];

function Team() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Our Team
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
            Meet the engineers, designers &amp; operators behind Digital In App.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-7 text-slate-400">
            A hands-on product team building web platforms, Flutter apps, SaaS
            products, and AI tools from Dehradun, India.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        {/* LEADERSHIP */}
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
          Leadership
        </h2>
        <div className="mt-7 grid gap-6 md:grid-cols-2">
          {leadership.map((leader) => (
            <div
              key={leader.name}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-lg"
            >
              <div className="grid sm:grid-cols-[200px_1fr]">
                <div className="h-64 overflow-hidden bg-slate-100 sm:h-full">
                  <img
                    src={leader.image}
                    alt={leader.name}
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-col justify-between p-7">
                  <div>
                    <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.15em] text-indigo-600">
                      {leader.role}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-slate-950">
                      {leader.name}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {leader.desc}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {leader.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-slate-600"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  {leader.profile && (
                    <Link
                      to={leader.profile}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-950 hover:text-indigo-600"
                    >
                      View profile <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CORE TEAM */}
        <h2 className="mt-16 font-display text-2xl font-extrabold tracking-tight text-slate-950">
          Engineering, Sales &amp; Operations
        </h2>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member) => (
            <div
              key={member.name}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-md"
            >
              <div className="h-56 overflow-hidden bg-slate-100">
                <img
                  src={member.image}
                  alt={member.name}
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] text-indigo-600">
                  {member.role}
                </p>
                <h3 className="mt-1.5 font-display text-base font-bold text-slate-950">
                  {member.name}
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {member.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Team;
