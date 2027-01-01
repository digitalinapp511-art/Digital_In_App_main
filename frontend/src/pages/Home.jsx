import React, { lazy, Suspense } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { Phone, Calendar } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import FestivalSaleBanner from "../components/home/FestivalSaleBanner";

const Hero = lazy(() => import("../components/home/Hero"));
const FlagshipProducts = lazy(() => import("../components/home/FlagshipProducts"));
const Services = lazy(() => import("../components/home/Services"));
const ProcessStrip = lazy(() => import("../components/home/ProcessStrip"));
const About = lazy(() => import("../components/home/About"));
const Testimonials = lazy(() => import("../components/home/Testimonials"));
const OurTeam = lazy(() => import("../components/home/OurTeam"));
const HomeFaq = lazy(() => import("../components/home/HomeFaq"));
const Contact = lazy(() => import("../components/home/Contact"));
const AIChatbot = lazy(() => import("../components/home/AIChatbot"));

const SectionLoader = ({ children }) => (
  <Suspense fallback={<div className="min-h-[180px]" />}>
    {children}
  </Suspense>
);

function Home() {
  const { config } = useSiteConfig();
  const vis = config.visibility || {};

  return (
    <main className="overflow-x-hidden bg-[#FAFAFA] text-slate-900">
      <FestivalSaleBanner />
      <SectionLoader>
        <Hero />
      </SectionLoader>

      {vis.flagshipProducts !== false && (
        <SectionLoader>
          <FlagshipProducts />
        </SectionLoader>
      )}

      {vis.services !== false && (
        <SectionLoader>
          <Services />
        </SectionLoader>
      )}

      {vis.process !== false && (
        <SectionLoader>
          <ProcessStrip />
        </SectionLoader>
      )}

      {vis.about !== false && (
        <SectionLoader>
          <About />
        </SectionLoader>
      )}

      {vis.testimonials !== false && (
        <SectionLoader>
          <Testimonials />
        </SectionLoader>
      )}

      {vis.team !== false && (
        <SectionLoader>
          <OurTeam />
        </SectionLoader>
      )}

      {vis.faq !== false && (
        <SectionLoader>
          <HomeFaq />
        </SectionLoader>
      )}

      {vis.contact !== false && (
        <SectionLoader>
          <Contact />
        </SectionLoader>
      )}

      <SectionLoader>
        <AIChatbot />
      </SectionLoader>

      {/* CLEAN MOBILE QUICK ACTION BAR */}
      <div className="fixed bottom-3 left-1/2 z-40 flex w-[92%] max-w-sm -translate-x-1/2 items-center gap-2 rounded-full border border-slate-200 bg-white/95 p-1.5 shadow-xl backdrop-blur md:hidden">
        <a
          href={`tel:${(config.contact.phonePrimary || "+917419064919").replace(/\s+/g, "")}`}
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-slate-950 text-xs font-semibold text-white"
        >
          <Phone size={13} />
          Call
        </a>

        <a
          href={config.contact.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-600 text-xs font-semibold text-white"
        >
          <FaWhatsapp size={14} />
          WhatsApp
        </a>

        <a
          href={config.contact.calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-900"
        >
          <Calendar size={13} />
          Book
        </a>
      </div>
    </main>
  );
}

export default Home;
