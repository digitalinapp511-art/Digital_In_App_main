import { Megaphone } from "lucide-react";
import ServicePageLayout from "../components/ServicePageLayout";

function DigitalMarketing() {
  return (
    <ServicePageLayout
      eyebrow="Digital Growth"
      title="Performance marketing,"
      highlight="SEO & brand growth."
      subtitle="Turn your website and apps into predictable revenue engines with technical SEO, Google & Meta ads, local GMB growth, and conversion tracking."
      ctaLabel="Grow Your Business"
      icon={Megaphone}
      modules={[
        { title: "Technical & Local SEO", desc: "On-page optimization, keyword architecture, site speed, and organic ranking strategy." },
        { title: "Google Ads & Search", desc: "High-intent search and display campaigns managed for measurable cost per lead." },
        { title: "Meta Ads (FB & Instagram)", desc: "Creative testing, audience segmentation, and retargeting funnels." },
        { title: "Google Business Profile", desc: "Complete GMB setup, local map optimization, and review growth workflows." },
        { title: "Social & Reel Content", desc: "Consistent product reels, brand creatives, and scheduling for steady visibility." },
        { title: "Analytics & Attribution", desc: "Clear monthly reporting on traffic, leads, ROAS, and conversion bottlenecks." },
      ]}
      deliverables={[
        "Baseline audit & growth plan",
        "Conversion pixel & GA4 setup",
        "Transparent spend reporting",
        "Landing page recommendations",
        "Dedicated account coordinator",
        "Monthly review calls",
      ]}
    />
  );
}

export default DigitalMarketing;
