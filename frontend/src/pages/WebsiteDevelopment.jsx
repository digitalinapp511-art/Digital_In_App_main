import { Globe } from "lucide-react";
import ServicePageLayout from "../components/ServicePageLayout";

function WebsiteDevelopment() {
  return (
    <ServicePageLayout
      eyebrow="Web Development"
      title="Fast, scalable websites & SaaS"
      highlight="web applications."
      subtitle="We design and engineer modern business websites, customer portals, and full-stack SaaS platforms built for speed, SEO, and conversions."
      ctaLabel="Start Web Project"
      icon={Globe}
      modules={[
        { title: "Business & Marketing Sites", desc: "Responsive, SEO-ready corporate websites engineered with crisp typography and fast load times." },
        { title: "Custom SaaS Web Apps", desc: "Multi-tenant dashboards, role-based access, subscriptions, and real-time workflows using React and Node.js." },
        { title: "Landing Pages & Funnels", desc: "High-converting campaign pages crafted for paid acquisition and lead generation." },
        { title: "API & Database Integration", desc: "Clean REST and WebSocket APIs backed by MongoDB, PostgreSQL, or MySQL." },
        { title: "CMS & Admin Dashboards", desc: "Easy-to-manage internal panels for content, leads, products, and reporting." },
        { title: "Performance & SEO Audit", desc: "Core Web Vitals tuning, semantic HTML, schema markup, and mobile responsiveness." },
      ]}
      deliverables={[
        "Mobile-first responsive design",
        "Technical SEO & meta setup",
        "Clean Git-versioned codebase",
        "SSL, hosting & launch support",
        "Analytics & conversion tracking",
        "Post-launch maintenance options",
      ]}
      relatedProduct={{
        title: "DineX POS Admin SaaS",
        desc: "Our multi-branch restaurant management web console built with React, Node.js, Socket.IO, and plan-based feature gating.",
        link: "/dinex-pos",
        cta: "Explore DineX POS",
      }}
    />
  );
}

export default WebsiteDevelopment;
