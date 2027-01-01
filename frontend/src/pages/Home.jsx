import React, { lazy, Suspense } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { Phone, Calendar } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import FestivalSaleBanner from "../components/home/FestivalSaleBanner";
import Hero from "../components/home/Hero";
import ClientLogosStrip from "../components/home/ClientLogosStrip";
import FlagshipProducts from "../components/home/FlagshipProducts";

const Services = lazy(() => import("../components/home/Services"));
const ProcessStrip = lazy(() => import("../components/home/ProcessStrip"));
const About = lazy(() => import("../components/home/About"));
const Testimonials = lazy(() => import("../components/home/Testimonials"));
const OurTeam = lazy(() => import("../components/home/OurTeam"));
const HomeSeoContent = lazy(() => import("../components/home/HomeSeoContent"));
const HomeFaq = lazy(() => import("../components/home/HomeFaq"));
const Contact = lazy(() => import("../components/home/Contact"));
const AIChatbot = lazy(() => import("../components/home/AIChatbot"));

const SectionLoader = ({ children, minH = "min-h-[420px]" }) => (
  <Suspense fallback={<div className={minH} aria-hidden="true" />}>
    {children}
  </Suspense>
);

function Home() {
  const { config } = useSiteConfig();
  const vis = config.visibility || {};

  return (
    <main className="overflow-x-hidden bg-[#FAFAFA] text-slate-900">
      <FestivalSaleBanner />
      <Hero />
      <ClientLogosStrip />

      {vis.flagshipProducts !== false && <FlagshipProducts />}

      {vis.services !== false && (
        <SectionLoader minH="min-h-[640px]">
          <Services />
        </SectionLoader>
      )}

      {vis.process !== false && (
        <SectionLoader minH="min-h-[340px]">
          <ProcessStrip />
        </SectionLoader>
      )}

      {vis.about !== false && (
        <SectionLoader minH="min-h-[560px]">
          <About />
        </SectionLoader>
      )}

      {vis.testimonials !== false && (
        <SectionLoader minH="min-h-[680px]">
          <Testimonials />
        </SectionLoader>
      )}

      {vis.team !== false && (
        <SectionLoader minH="min-h-[480px]">
          <OurTeam />
        </SectionLoader>
      )}

      <SectionLoader minH="min-h-[720px]">
        <HomeSeoContent />
      </SectionLoader>

      {vis.faq !== false && (
        <SectionLoader minH="min-h-[760px]">
          <HomeFaq />
        </SectionLoader>
      )}

      {vis.contact !== false && (
        <SectionLoader minH="min-h-[620px]">
          <Contact />
        </SectionLoader>
      )}

      <Suspense fallback={null}>
        <AIChatbot />
      </Suspense>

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
