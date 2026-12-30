import { Smartphone } from "lucide-react";
import ServicePageLayout from "../components/ServicePageLayout";

function MobileAppDevelopment() {
  return (
    <ServicePageLayout
      eyebrow="Mobile Apps"
      title="Production mobile apps for"
      highlight="Android & iOS."
      subtitle="From consumer AI super-apps to offline-first enterprise POS tools, we build smooth, reliable mobile apps powered by Flutter, React Native, and Kotlin."
      ctaLabel="Start App Project"
      icon={Smartphone}
      modules={[
        { title: "Cross-Platform Flutter Apps", desc: "Single clean codebase shipping to Android, iOS, Web, and desktop with native-grade performance." },
        { title: "Offline-First Architecture", desc: "Local persistence, sync queues, and resilient API layers for uninterrupted field and retail use." },
        { title: "Payments & Subscriptions", desc: "Secure PayU, Razorpay, coupon validation, and server-verified subscription workflows." },
        { title: "AI & Voice Integrations", desc: "Chat assistants, speech-to-text, TTS audio briefings, OCR scanners, and RAG knowledge tools." },
        { title: "Admin Panel & Push (FCM)", desc: "Connected web CMS, Firebase push notifications, analytics, and remote feature flags." },
        { title: "Play Store & App Store Launch", desc: "Release signing, store assets, compliance checklists, and ongoing version updates." },
      ]}
      deliverables={[
        "Modern dark/light UI systems",
        "JWT auth & secure API client",
        "Push notifications & analytics",
        "Hardware/printer SDK integrations",
        "QA testing on real devices",
        "Deployment & release support",
      ]}
      relatedProduct={{
        title: "Divine Bhakti AI Super-App",
        desc: "60+ Flutter screens, 13+ AI devotional tools, live temple darshan, daily panchang, and dual payment gateways.",
        link: "/divine-bhakti",
        cta: "Explore Divine Bhakti",
      }}
    />
  );
}

export default MobileAppDevelopment;
