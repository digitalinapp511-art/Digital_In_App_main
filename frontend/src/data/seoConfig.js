import { faqs } from "./siteData";
import { LOCAL_SEO_PAGES } from "./localSeoPages";

export const SITE_URL = (import.meta.env?.VITE_SITE_URL || "https://digitalinapp.in").replace(/\/+$/, "");
export const SITE_NAME = "Digital In App";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-default.png`;

const FOUNDER_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/team/vikrant-bhawani#person`,
  name: "Vikrant Bhawani",
  jobTitle: "Founder & CEO",
  url: `${SITE_URL}/team/vikrant-bhawani`,
  worksFor: { "@id": `${SITE_URL}/#organization` },
  sameAs: ["https://www.linkedin.com/in/vikrant-bhawani-saini-415980175/"],
  knowsAbout: [
    "Software Engineering",
    "SaaS Architecture",
    "Flutter App Development",
    "ERP Systems",
    "AI Automation",
  ],
};

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Digital In App Pvt. Ltd.",
  alternateName: ["Digital In App", "DigitalInApp", "DigitalInApp Dehradun"],
  disambiguatingDescription:
    "Digital In App Pvt. Ltd. is an MSME-registered IT, SaaS, mobile app development, ERP, and AI software engineering company headquartered in Dehradun, Uttarakhand, India — not an app store in-app purchase fee or billing term.",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description:
    "Best IT company in Dehradun & Noida NCR building custom websites, Flutter mobile apps, ERP software, AI automation platforms, DineX POS SaaS, DIVA AI Studio, and Divine Bhakti AI super-app.",
  taxID: "05AAZFD3563E1Z8",
  founder: { "@id": `${SITE_URL}/team/vikrant-bhawani#person` },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-7419064919",
    email: "digitalinapp511@gmail.com",
    contactType: "sales",
    areaServed: ["IN", "Global"],
    availableLanguage: ["English", "Hindi"],
  },
  knowsAbout: [
    "Website Development (React, Next.js, Node.js)",
    "Flutter Android & iOS Mobile App Development",
    "Apple App Store & Google Play In-App Purchases (IAP) & Subscriptions",
    "Payment Gateway Integration (Razorpay, PayU, Paytm, Stripe, UPI)",
    "Custom ERP, CRM & HRMS Software Development",
    "Offline-First Restaurant POS SaaS (DineX POS)",
    "AI Automation, RAG & Virtual Assistants (DIVA AI)",
    "Technical SEO, Local SEO & AI Search Optimization (GEO)",
  ],
  sameAs: [
    "https://www.facebook.com/profile.php?id=61581697514716",
    "https://www.instagram.com/digitalinappdevelopment/",
  ],
};

const LOCAL_BUSINESS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#localbusiness`,
  name: "Digital In App Pvt. Ltd.",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/logo.png`,
  telephone: "+91-7419064919",
  email: "digitalinapp511@gmail.com",
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: "3rd Floor, Ashoka Apartment, THDC Colony, Dehrakhas, Patel Nagar",
    addressLocality: "Dehradun",
    addressRegion: "Uttarakhand",
    postalCode: "248001",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 30.2896,
    longitude: 78.0098,
  },
  areaServed: [
    { "@type": "City", name: "Dehradun" },
    { "@type": "State", name: "Uttarakhand" },
    { "@type": "Country", name: "India" },
  ],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "21:00",
    },
  ],
  parentOrganization: { "@id": `${SITE_URL}/#organization` },
  sameAs: [
    "https://www.facebook.com/profile.php?id=61581697514716",
    "https://www.instagram.com/digitalinappdevelopment/",
  ],
};

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#organization` },
};

const buildBreadcrumb = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
});

export const DEFAULT_SEO = {
  title: "Digital In App — Best IT Company in Dehradun | SaaS, Apps & AI",
  description:
    "Digital In App is a top website development, Flutter app development, ERP software, AI automation, and SEO agency in Dehradun, India — creators of DineX POS and Divine Bhakti AI.",
  keywords:
    "Best IT Company in Dehradun, Website Development Company in Dehradun, Flutter App Development Company, ERP Software Development, AI Automation Company India, SEO Agency in Dehradun, DineX POS, Divine Bhakti App",
  image: DEFAULT_OG_IMAGE,
  type: "website",
  robots: "index, follow",
  schemas: [ORGANIZATION_SCHEMA, LOCAL_BUSINESS_SCHEMA, WEBSITE_SCHEMA],
};

export const ROUTE_SEO = {
  "/": {
    ...DEFAULT_SEO,
    canonicalPath: "/",
    schemas: [ORGANIZATION_SCHEMA, LOCAL_BUSINESS_SCHEMA, WEBSITE_SCHEMA, FAQ_SCHEMA],
  },
  "/dinex-pos": {
    title: "DineX POS — Restaurant POS, KOT & GST Billing SaaS | Digital In App",
    description:
      "Multi-restaurant POS & billing SaaS with table-wise & counter billing, live Kitchen Display (KOT), offline sync, 58/80mm Bluetooth thermal printing, inventory & GST reports. Plans from ₹999/month.",
    keywords:
      "DineX POS, restaurant POS software India, restaurant billing app, KOT kitchen display, Bluetooth thermal printer POS, offline restaurant POS, multi-branch restaurant SaaS, GST restaurant invoice",
    canonicalPath: "/dinex-pos",
    image: `${SITE_URL}/images/dinex-pos-og.png`,
    type: "product",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "DineX POS",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Android, Web, Windows",
        description:
          "Multi-restaurant POS & billing SaaS with table-wise and counter billing, live KOT display, offline sync, 58mm/80mm Bluetooth thermal printing, inventory, staff attendance, and GST reports.",
        image: `${SITE_URL}/images/dinex-pos-og.png`,
        url: `${SITE_URL}/dinex-pos`,
        author: { "@id": `${SITE_URL}/#organization` },
        offers: [
          {
            "@type": "Offer",
            name: "Starter Plan",
            price: "999",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
          },
          {
            "@type": "Offer",
            name: "Pro SaaS Plan",
            price: "2499",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
          },
          {
            "@type": "Offer",
            name: "Enterprise Plan",
            price: "4999",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
          },
        ],
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "DineX POS", path: "/dinex-pos" },
      ]),
    ],
  },
  "/restaurant-pos": {
    title: "DineX POS — Restaurant POS, KOT & GST Billing SaaS | Digital In App",
    description:
      "Multi-restaurant POS & billing SaaS with table-wise & counter billing, live KOT, offline sync, thermal printing & GST reports.",
    canonicalPath: "/dinex-pos",
    image: `${SITE_URL}/images/dinex-pos-og.png`,
    type: "product",
  },
  "/divine-bhakti": {
    title: "Divine Bhakti — AI Devotional App, Jaap, Bhajans & Live Darshan | Digital In App",
    description:
      "AI-powered devotional Flutter super-app with 60+ screens and 13+ AI tools: AI Gita Guru, AI Pandit Ji, Voice Naam Jaap, Shloka Scanner, HD wallpapers, bhajans, live temple darshan & daily panchang.",
    keywords:
      "Divine Bhakti app, AI bhakti app, Ram Naam Jaap counter, voice naam jaap, AI Gita Guru, AI Pandit Ji, Hindu panchang app, live temple darshan, HD God wallpapers, devotional ringtones, digital rudraksha mala",
    canonicalPath: "/divine-bhakti",
    image: `${SITE_URL}/images/divine-bhakti-og.png`,
    type: "product",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "MobileApplication",
        name: "Divine Bhakti",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Android, iOS",
        description:
          "AI-powered devotional super-app featuring AI Gita Guru, AI Pandit Ji, Voice Naam Jaap, Shloka Scanner, HD deity wallpapers, bhajans, live temple darshan, daily panchang, and scripture library.",
        image: `${SITE_URL}/images/divine-bhakti-og.png`,
        url: `${SITE_URL}/divine-bhakti`,
        author: { "@id": `${SITE_URL}/#organization` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Divine Bhakti", path: "/divine-bhakti" },
      ]),
    ],
  },
  "/services": {
    title: "Software Engineering, App & ERP Services | Digital In App",
    description:
      "Explore web development, Flutter mobile apps, custom ERP panels, school ERP, e-commerce, cloud DevOps, and digital marketing services.",
    canonicalPath: "/services",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ]),
    ],
  },
  "/website-development": {
    title: "Website Development Company in Dehradun | Digital In App",
    description:
      "Leading website development company in Dehradun building fast, SEO-ready corporate sites, landing pages, CMS portals, and React + Node.js SaaS web applications.",
    keywords: "Website Development Company in Dehradun, web design Dehradun, React SaaS development India",
    canonicalPath: "/website-development",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Website & SaaS Development",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: "IN",
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Website Development", path: "/website-development" },
      ]),
    ],
  },
  "/mobile-app-development": {
    title: "Flutter App Development Company in India | Digital In App",
    description:
      "Top Flutter app development company building production Android, iOS, and cross-platform apps with offline sync, PayU/Razorpay, AI tools, and admin panels.",
    keywords: "Flutter App Development Company, mobile app development Dehradun, Android iOS app development India",
    canonicalPath: "/mobile-app-development",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Mobile App Development",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: "IN",
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Mobile App Development", path: "/mobile-app-development" },
      ]),
    ],
  },
  "/erp-panel": {
    title: "ERP Software Development Company in India | Digital In App",
    description:
      "Custom ERP software development for billing, GST invoicing, inventory, staff attendance, payouts, and multi-branch operations.",
    keywords: "ERP Software Development, custom ERP Dehradun, business automation dashboard India",
    canonicalPath: "/erp-panel",
  },
  "/school-erp": {
    title: "School ERP Software & Parent Mobile App | Digital In App",
    description:
      "Complete school & institute ERP for admissions, online fees, attendance, exams, report cards, certificates, and parent communication.",
    canonicalPath: "/school-erp",
  },
  "/ecommerce": {
    title: "E-Commerce Website & App Development | Digital In App",
    description:
      "High-converting e-commerce storefronts and mobile apps with Razorpay/PayU payments, inventory sync, GST invoices, and order tracking.",
    canonicalPath: "/ecommerce",
  },
  "/cloud-devops": {
    title: "Cloud Deployment, CI/CD & DevOps Services | Digital In App",
    description:
      "Production cloud hosting, GitHub Actions CI/CD, Linux/Nginx hardening, automated backups, monitoring, and performance optimization.",
    canonicalPath: "/cloud-devops",
  },
  "/digital-marketing": {
    title: "SEO Agency in Dehradun & Digital Marketing | Digital In App",
    description:
      "Results-driven SEO agency in Dehradun offering Technical SEO, Local Google Business Profile SEO, AI Search Optimization (GEO), Google Ads, and Meta Ads.",
    keywords: "SEO Agency in Dehradun, AI SEO India, Local SEO Dehradun, digital marketing Dehradun",
    canonicalPath: "/digital-marketing",
  },
  "/solutions": {
    title: "Industry Software Solutions & Flagship Products | Digital In App",
    description:
      "Proven software platforms for restaurants, devotional media, schools, clinics, retail inventory, and SaaS startups.",
    canonicalPath: "/solutions",
  },
  "/pricing": {
    title: "Pricing — Websites, Mobile Apps, ERP & DineX POS | Digital In App",
    description:
      "Transparent starting plans for websites, Flutter mobile apps, custom web applications, digital marketing, and DineX POS SaaS.",
    canonicalPath: "/pricing",
  },
  "/process": {
    title: "Our Software Delivery Process | Digital In App",
    description:
      "Four-stage engineering workflow: Discovery & Scope, UI/UX & Architecture, Sprint Engineering, and Launch & Scale.",
    canonicalPath: "/process",
  },
  "/about": {
    title: "About Digital In App — Dehradun Software Engineering Studio",
    description:
      "Learn about Digital In App Pvt. Ltd., our mission, engineering standards, 150+ delivered projects, and flagship SaaS & AI products.",
    canonicalPath: "/about",
  },
  "/team": {
    title: "Leadership & Engineering Team | Digital In App",
    description:
      "Meet the founders, engineers, designers, and operations specialists behind Digital In App.",
    canonicalPath: "/team",
  },
  "/team/vikrant-bhawani": {
    title: "Vikrant Bhawani — Founder & CEO | Digital In App",
    description:
      "Profile of Vikrant Bhawani, Founder & CEO at Digital In App Pvt. Ltd. — leading SaaS, Flutter, ERP, and AI product delivery.",
    canonicalPath: "/team/vikrant-bhawani",
    schemas: [
      FOUNDER_SCHEMA,
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Team", path: "/team" },
        { name: "Vikrant Bhawani", path: "/team/vikrant-bhawani" },
      ]),
    ],
  },
  "/gallery": {
    title: "Company Gallery & Culture | Digital In App",
    description: "Moments from our Dehradun office, team events, and grand opening.",
    canonicalPath: "/gallery",
  },
  "/blog": {
    title: "Engineering Blog — AI, SaaS, ERP & App Insights | Digital In App",
    description:
      "Practical insights on AI automation, ERP software, SaaS architecture, Flutter apps, and digital growth.",
    canonicalPath: "/blog",
  },
  "/faq": {
    title: "Frequently Asked Questions | Digital In App",
    description:
      "Answers about our IT company in Dehradun, website & Flutter app development, ERP software, AI automation, SEO services, DineX POS pricing, and support.",
    canonicalPath: "/faq",
    schemas: [FAQ_SCHEMA],
  },
  "/contact": {
    title: "Contact Digital In App — Book a Call or Request Demo",
    description:
      "Contact Digital In App for custom software projects, DineX POS demos, or Divine Bhakti App inquiries. Call +91 74190 64919.",
    canonicalPath: "/contact",
  },
  "/trust-center": {
    title: "Trust Center — Security, Privacy & Compliance | Digital In App",
    description:
      "Corporate registration, GSTIN, security overview, privacy policy, terms, and support hours at Digital In App.",
    canonicalPath: "/trust-center",
  },
  "/security": {
    title: "Security Overview | Digital In App",
    description: "Baseline access control, data protection, and application security practices.",
    canonicalPath: "/security",
  },
  "/privacy": {
    title: "Privacy Policy | Digital In App",
    description: "How Digital In App collects, uses, and protects user and client data.",
    canonicalPath: "/privacy",
  },
  "/terms": {
    title: "Terms & Conditions | Digital In App",
    description: "Website terms of use and service guidelines for Digital In App.",
    canonicalPath: "/terms",
  },
  "/support": {
    title: "Support Desk — Raise & Track Tickets | Digital In App",
    description:
      "Raise a technical support ticket with screenshot/PDF attachments, track live SLA status, browse self-help guides for DineX POS & Divine Bhakti, and rate our engineering support.",
    keywords:
      "Digital In App support desk, DineX POS support, raise support ticket, track ticket SLA, website maintenance support Dehradun",
    canonicalPath: "/support",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Support Desk", path: "/support" },
      ]),
    ],
  },
  "/careers": {
    title: "Careers at Digital In App — IT Jobs in Dehradun & Hybrid",
    description:
      "Join Digital In App Pvt. Ltd. in Dehradun. Explore live openings for React, Node.js, Flutter developers, UI/UX designers, SEO experts, and sales roles — apply online.",
    keywords:
      "IT jobs in Dehradun, software developer jobs Dehradun, Flutter developer job Uttarakhand, SEO jobs Dehradun, Digital In App careers",
    canonicalPath: "/careers",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Careers", path: "/careers" },
      ]),
    ],
  },
  "/calculator": {
    title: "Project Cost Calculator — Website, App & ERP Estimate | Digital In App",
    description:
      "Instant software cost & timeline estimator for business websites, e-commerce, Flutter mobile apps, custom ERP, DineX POS, and SEO retainers in India.",
    keywords:
      "website cost calculator India, Flutter app development cost India, ERP software cost calculator, IT project budget estimator Dehradun",
    canonicalPath: "/calculator",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Cost Estimator", path: "/calculator" },
      ]),
    ],
  },
  "/dinex-demo": {
    title: "Live DineX POS Interactive Demo — Try Restaurant Billing & KOT Free | Digital In App",
    description:
      "Test DineX POS right in your browser without signup — pick tables, add items, fire live KOTs, and print a 58mm thermal GST receipt demo.",
    keywords:
      "DineX POS demo, free restaurant POS trial India, live KOT demo, cafe billing software demo",
    canonicalPath: "/dinex-demo",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "DineX POS", path: "/dinex-pos" },
        { name: "Live Demo", path: "/dinex-demo" },
      ]),
    ],
  },
  "/dinex-vs-petpooja": {
    title: "DineX POS vs Traditional Cloud POS — 2027 Comparison | Digital In App",
    description:
      "Compare DineX POS vs traditional restaurant billing software on pricing (₹999/mo), offline sync for hill stations, Bluetooth printing, and direct support.",
    keywords:
      "DineX POS vs Petpooja, best restaurant POS alternative India, offline cafe billing software comparison",
    canonicalPath: "/dinex-vs-petpooja",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "DineX POS", path: "/dinex-pos" },
        { name: "Comparison", path: "/dinex-vs-petpooja" },
      ]),
    ],
  },
  "/custom-erp-vs-saas": {
    title: "Custom ERP vs Per-Seat SaaS — ROI & Cost Comparison | Digital In App",
    description:
      "Should your business rent per-user SaaS subscriptions or own a custom ERP? Compare 3-year costs, data ownership, and AI automation ROI.",
    keywords:
      "custom ERP vs SaaS India, ERP software ROI, per-seat SaaS alternative, custom company ERP Noida Dehradun",
    canonicalPath: "/custom-erp-vs-saas",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "ERP", path: "/erp-panel" },
        { name: "Custom ERP vs SaaS", path: "/custom-erp-vs-saas" },
      ]),
    ],
  },
  "/flutter-vs-react-native": {
    title: "Flutter vs React Native (2027 Guide + Quiz) | Digital In App",
    description:
      "Compare Flutter (Impeller) vs React Native (Fabric) for cross-platform mobile apps, startup MVP budgets in INR, offline hardware, and e-commerce readiness.",
    keywords:
      "Flutter vs React Native 2027, Flutter vs React Native India, cross-platform mobile app comparison, Flutter startup MVP cost",
    canonicalPath: "/flutter-vs-react-native",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Mobile Apps", path: "/mobile-app-development" },
        { name: "Flutter vs React Native", path: "/flutter-vs-react-native" },
      ]),
    ],
  },
  "/best-restaurant-pos-india": {
    title: "Best Restaurant POS Software in India (2027 Comparison) | Digital In App",
    description:
      "Compare DineX POS vs Petpooja, Restroworks, SlickPOS & Zoho POS on built-in inventory, offline billing, Razorpay/Paytm/UPI gateways, dine-in + delivery & pricing.",
    keywords:
      "best restaurant POS software India, restaurant POS with built-in inventory, POS Indian payment gateway Razorpay Paytm UPI, DineX POS comparison",
    canonicalPath: "/best-restaurant-pos-india",
    image: `${SITE_URL}/images/dinex-pos-og.png`,
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "DineX POS", path: "/dinex-pos" },
        { name: "Best Restaurant POS India", path: "/best-restaurant-pos-india" },
      ]),
    ],
  },
  "/company-facts": {
    title: "Verified Company Facts & Press Sheet | Digital In App Pvt. Ltd.",
    description:
      "Official fact sheet for Digital In App Pvt. Ltd. — GSTIN, leadership, offices, flagship products, INR starting prices, code ownership & verified contact.",
    keywords:
      "Digital In App Pvt Ltd facts, Digital In App GSTIN, Vikrant Bhawani Digital In App, Digital In App official email",
    canonicalPath: "/company-facts",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Company Facts", path: "/company-facts" },
      ]),
    ],
  },
  "/brochure": {
    title: "Company Profile & Brochure (PDF) | Digital In App Pvt. Ltd.",
    description:
      "Download or print Digital In App Pvt. Ltd.'s official A4 company brochure — services, INR starting pricing, DineX POS, Divine Bhakti AI, DIVA AI & guarantees.",
    keywords:
      "Digital In App brochure PDF, Digital In App company profile, IT company pitch deck Dehradun",
    canonicalPath: "/brochure",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Brochure", path: "/brochure" },
      ]),
    ],
  },
  "/status": {
    title: "System Status & Live Uptime | Digital In App",
    description:
      "Real-time operational status and latency checks for digitalinapp.in, Backend API, DIVA-1 Pro AI, Live Call Desk, DineX POS & Client Portal.",
    keywords: "Digital In App status, API uptime, DIVA AI status",
    canonicalPath: "/status",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Status", path: "/status" },
      ]),
    ],
  },
  "/partners": {
    title: "Partner & Reseller Program — Earn up to 20% | Digital In App",
    description:
      "Partner with Digital In App to resell DineX POS, websites, Flutter apps & custom ERPs across Noida NCR & Uttarakhand. Includes AI ROI calculator.",
    keywords:
      "IT reseller program India, DineX POS dealer, software affiliate program Uttarakhand Noida",
    canonicalPath: "/partners",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Partners", path: "/partners" },
      ]),
    ],
  },
  "/case-studies": {
    title: "Case Studies — DineX POS, Divine Bhakti AI & Enterprise ERP | Digital In App",
    description:
      "Explore real software products shipped by Digital In App — offline-first DineX Restaurant POS, 60+ screen Divine Bhakti AI app & 10-dept ERP + DIVA AI OS.",
    keywords:
      "IT company case studies India, restaurant POS case study, Flutter app portfolio Dehradun, enterprise ERP case study Noida",
    canonicalPath: "/case-studies",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Case Studies", path: "/case-studies" },
      ]),
    ],
  },
  "/tools": {
    title: "Free SEO & AI-GEO Checker + GST Invoice Generator | Digital In App",
    description:
      "Use free online business tools by Digital In App — scan any website's Technical SEO & AI Search (JSON-LD) score live or generate printable GST invoices.",
    keywords:
      "free SEO checker India, AI SEO audit tool, free GST invoice generator, printable GST bill online, Digital In App tools",
    canonicalPath: "/tools",
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Free Tools", path: "/tools" },
      ]),
    ],
  },
  "/ai": {
    title: "DIVA AI Studio — Digital Intelligent Virtual Assistant | Digital In App",
    description:
      "Try DIVA AI by Digital In App — all-in-one AI assistant for live web research with citations, live webpage building, coding, copywriting, SEO strategy, and document analysis.",
    keywords:
      "DIVA AI, DIVA-1 Pro, Digital Intelligent Virtual Assistant, AI assistant India, AI webpage builder, AI coding assistant, Digital In App AI studio Dehradun",
    canonicalPath: "/ai",
    image: `${SITE_URL}/images/diva-ai-og.png`,
    schemas: [
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "DIVA AI", path: "/diva-ai" },
        { name: "Studio", path: "/ai" },
      ]),
    ],
  },
  "/diva-ai": {
    title: "DIVA AI — Digital Intelligent Virtual Assistant | Digital In App",
    description:
      "Meet DIVA AI by Digital In App Pvt. Ltd. — 13 specialized AI modes including Deep Web Research, Live Webpage Builder, Coding, Writer, SEO/GEO, Data Analysis & Voice.",
    keywords:
      "DIVA AI, Digital Intelligent Virtual Assistant, Digital In App AI product, AI workspace India, voice AI assistant Dehradun",
    canonicalPath: "/diva-ai",
    image: `${SITE_URL}/images/diva-ai-og.png`,
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "DIVA AI",
        alternateName: "Digital Intelligent Virtual Assistant",
        applicationCategory: "ProductivityApplication",
        operatingSystem: "Web",
        description:
          "All-in-one AI assistant by Digital In App Pvt. Ltd. for deep research, live HTML webpage building, coding, copywriting, SEO strategy, document analysis & voice assistance.",
        image: `${SITE_URL}/images/diva-ai-og.png`,
        url: `${SITE_URL}/diva-ai`,
        author: { "@id": `${SITE_URL}/#organization` },
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "DIVA AI", path: "/diva-ai" },
      ]),
    ],
  },
  "/website-development-dehradun": {
    title: "Best Website Development Company in Dehradun | Digital In App",
    description:
      "Top website development company in Dehradun building fast React, Next.js & SEO-ready business websites, e-commerce & SaaS apps with GST billing. Plans from ₹18,000.",
    keywords:
      "Website Development Company in Dehradun, Best Web Design Dehradun, React developer Dehradun, business website cost Dehradun",
    canonicalPath: "/website-development-dehradun",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Website Development in Dehradun",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [{ "@type": "City", name: "Dehradun" }, { "@type": "State", name: "Uttarakhand" }],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["website-development-dehradun"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Website Development Dehradun", path: "/website-development-dehradun" },
      ]),
    ],
  },
  "/flutter-app-development-india": {
    title: "Flutter App Development Company India — Android & iOS | Digital In App",
    description:
      "Senior Flutter app development company in India building fast, offline-first Android & iOS apps with Firebase, Razorpay/UPI, and Gemini AI. Creators of Divine Bhakti AI.",
    keywords:
      "Flutter App Development Company India, Android iOS app development Dehradun, hire Flutter developer India, cross-platform mobile app",
    canonicalPath: "/flutter-app-development-india",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Flutter App Development India",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "Country", name: "India" },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["flutter-app-development-india"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Flutter App Development India", path: "/flutter-app-development-india" },
      ]),
    ],
  },
  "/erp-software-uttarakhand": {
    title: "Custom ERP Software Development in Uttarakhand | Digital In App",
    description:
      "Custom RBAC ERP software for IT companies, schools, restaurants & retail in Uttarakhand — HR, payroll, GST invoicing, inventory, CRM & client portals.",
    keywords:
      "ERP Software Development Uttarakhand, custom ERP Dehradun, HR payroll software India, GST billing ERP software",
    canonicalPath: "/erp-software-uttarakhand",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Custom ERP Software Development",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [{ "@type": "State", name: "Uttarakhand" }, { "@type": "Country", name: "India" }],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["erp-software-uttarakhand"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "ERP Software Uttarakhand", path: "/erp-software-uttarakhand" },
      ]),
    ],
  },
  "/seo-agency-dehradun": {
    title: "SEO & AI Search (GEO) Agency in Dehradun | Digital In App",
    description:
      "Top SEO agency in Dehradun for Technical SEO, Local Google Business Profile rankings, Core Web Vitals & AI Search Optimization (ChatGPT, Gemini & Perplexity).",
    keywords:
      "SEO Agency in Dehradun, AI SEO India, GEO optimization, Local SEO Dehradun, Google Business Profile optimization Uttarakhand",
    canonicalPath: "/seo-agency-dehradun",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "SEO & AI Search Optimization in Dehradun",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [{ "@type": "City", name: "Dehradun" }, { "@type": "Country", name: "India" }],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["seo-agency-dehradun"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "SEO Agency Dehradun", path: "/seo-agency-dehradun" },
      ]),
    ],
  },
  "/it-company-noida-ncr": {
    title: "Best IT Company in Noida & Delhi NCR | Digital In App",
    description:
      "Top IT company serving Noida, Greater Noida, Gurugram & Delhi NCR for website development, Flutter apps, custom ERP/HRMS, AI automation, and SEO/GEO growth.",
    keywords:
      "Best IT Company in Noida, Website Development Noida NCR, Flutter App Development Delhi NCR, ERP Software Noida, AI Automation Company Noida, SEO Agency Noida",
    canonicalPath: "/it-company-noida-ncr",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "IT, SaaS, App & AI Services in Noida & Delhi NCR",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [
          { "@type": "City", name: "Noida" },
          { "@type": "City", name: "Greater Noida" },
          { "@type": "City", name: "Gurugram" },
          { "@type": "City", name: "New Delhi" },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["it-company-noida-ncr"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "IT Company Noida NCR", path: "/it-company-noida-ncr" },
      ]),
    ],
  },
  "/website-development-haridwar": {
    title: "Website & Software Development Company in Haridwar | Digital In App",
    description:
      "Custom websites, hotel booking portals, SIDCUL industrial ERP, DineX POS & local Google SEO services for Haridwar & Roorkee businesses.",
    keywords:
      "Website Development Haridwar, IT Company Haridwar, ERP Software SIDCUL Haridwar, Hotel Website Haridwar, SEO Company Haridwar",
    canonicalPath: "/website-development-haridwar",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Website & Software Development in Haridwar",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [{ "@type": "City", name: "Haridwar" }, { "@type": "State", name: "Uttarakhand" }],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["website-development-haridwar"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Haridwar", path: "/website-development-haridwar" },
      ]),
    ],
  },
  "/website-development-mussoorie": {
    title: "Website, Hotel Booking & Cafe POS in Mussoorie | Digital In App",
    description:
      "Direct hotel/resort booking websites, offline-sync DineX Cafe POS & local SEO/AI search services for Mussoorie, Landour & Dhanaulti businesses.",
    keywords:
      "Website Development Mussoorie, Hotel Booking Website Mussoorie, Cafe POS Software Mussoorie, DineX POS Uttarakhand, SEO Mussoorie",
    canonicalPath: "/website-development-mussoorie",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Hotel Websites & Cafe POS in Mussoorie",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [{ "@type": "City", name: "Mussoorie" }, { "@type": "State", name: "Uttarakhand" }],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["website-development-mussoorie"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Mussoorie", path: "/website-development-mussoorie" },
      ]),
    ],
  },
  "/website-development-rishikesh": {
    title: "Website, Yoga Retreat Booking & App Company in Rishikesh | Digital In App",
    description:
      "Global yoga/retreat booking sites, Tapovan cafe DineX POS, Flutter spiritual apps & AI SEO for Rishikesh, Laxman Jhula & Shivpuri businesses.",
    keywords:
      "Website Development Rishikesh, Yoga Retreat Website Rishikesh, Cafe POS Tapovan Rishikesh, App Development Rishikesh, SEO Agency Rishikesh",
    canonicalPath: "/website-development-rishikesh",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Website, Retreat & App Development in Rishikesh",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [{ "@type": "City", name: "Rishikesh" }, { "@type": "State", name: "Uttarakhand" }],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (LOCAL_SEO_PAGES["website-development-rishikesh"]?.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      buildBreadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Rishikesh", path: "/website-development-rishikesh" },
      ]),
    ],
  },
  "/portal": {
    title: "Client Portal — Projects, Invoices & Support | Digital In App",
    description: "Private passwordless client portal for active projects, GST tax invoices, UPI payments, and support tickets.",
    robots: "noindex, nofollow",
    canonicalPath: "/portal",
    schemas: [],
  },
  "/erp-login": {
    title: "Team ERP Login — Digital In App Staff Portal",
    description: "Private role-based employee ERP workspace for Digital In App team members.",
    robots: "noindex, nofollow",
    canonicalPath: "/erp-login",
    schemas: [],
  },
  "/track": {
    title: "Project Tracking | Digital In App",
    description: "Private project milestone tracking portal for clients.",
    robots: "noindex, nofollow",
    canonicalPath: "/track",
  },
  "/admin-login": {
    title: "Admin Login | Digital In App",
    robots: "noindex, nofollow",
    canonicalPath: "/admin-login",
  },
};

export function getSeoForPath(pathname = "/") {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";

  if (normalized.startsWith("/admin") || normalized.startsWith("/preview/")) {
    return {
      ...DEFAULT_SEO,
      title: normalized.startsWith("/preview/") ? "DIVA AI Live Preview | Digital In App" : "Admin Dashboard | Digital In App",
      robots: "noindex, nofollow",
      canonicalPath: normalized,
      schemas: [],
    };
  }

  if (normalized.startsWith("/lp/")) {
    return {
      ...DEFAULT_SEO,
      title: "Special Offer & Free Demo | Digital In App",
      robots: "noindex, follow",
      canonicalPath: normalized,
      schemas: [],
    };
  }

  if (ROUTE_SEO[normalized]) {
    return {
      ...DEFAULT_SEO,
      ...ROUTE_SEO[normalized],
    };
  }

  if (normalized.startsWith("/blog/")) {
    return {
      ...DEFAULT_SEO,
      title: "Article | Digital In App Blog",
      canonicalPath: normalized,
      type: "article",
    };
  }

  // Unknown route -> 404
  return {
    ...DEFAULT_SEO,
    title: "Page Not Found | Digital In App",
    description: "The requested page could not be found.",
    robots: "noindex, nofollow",
    canonicalPath: normalized,
    schemas: [],
  };
}
