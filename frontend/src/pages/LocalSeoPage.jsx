import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MapPin, Phone, Sparkles } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

export const LOCAL_SEO_PAGES = {
  "website-development-dehradun": {
    eyebrow: "Local SEO · Dehradun, Uttarakhand",
    h1: "Website Development Company in Dehradun",
    subtitle:
      "Fast, mobile-first React, Next.js, and custom business websites engineered for high Google rankings, AI search citations, and lead conversion.",
    highlights: [
      "Custom UI/UX built with modern React, Tailwind & Core Web Vitals speed",
      "Technical SEO, XML Sitemap, Schema Markup & AI Search (ChatGPT / Gemini) ready",
      "Integrated Admin CMS, Leads CRM, WhatsApp & Google Calendar booking",
      "Transparent INR pricing, GST invoicing & dedicated post-launch support",
    ],
    deliverables: [
      ["Corporate & Business Websites", "Starting ₹18,000 · 10–14 days"],
      ["SaaS & Custom Web Apps", "Starting ₹45,000 · 3–5 weeks"],
      ["E-Commerce Platforms", "Starting ₹45,000 · 4 weeks"],
      ["Website Redesign & Speed Boost", "Starting ₹12,000 · 7 days"],
    ],
    faqs: [
      {
        q: "How much does website development cost in Dehradun?",
        a: "Business websites at Digital In App start at ₹18,000 (excl. GST) and custom web apps or e-commerce platforms start at ₹45,000 depending on scope, CMS, and integrations.",
      },
      {
        q: "Do you include SEO and mobile responsiveness?",
        a: "Yes — every website ships mobile-responsive with metadata, structured JSON-LD schema, XML sitemap, robots.txt configured for Googlebot & OAI-SearchBot, and fast asset optimization.",
      },
      {
        q: "Where is Digital In App located?",
        a: "3rd Floor, Ashoka Apartment, THDC Colony, Dehrakhas, Patel Nagar, Dehradun, Uttarakhand 248001. We also serve clients across India remotely.",
      },
    ],
  },
  "flutter-app-development-india": {
    eyebrow: "Cross-Platform Mobile Engineering · India",
    h1: "Flutter App Development Company in India",
    subtitle:
      "Single-codebase Android & iOS apps built by senior Flutter engineers — proven in production with Divine Bhakti AI (60+ screens) and DineX POS companion apps.",
    highlights: [
      "Native-grade 60fps performance across Android & iOS from one Flutter codebase",
      "Firebase Auth, Cloud Firestore, push notifications & offline-first SQLite sync",
      "Payment gateways (Razorpay / UPI), live audio/video & AI Gemini integrations",
      "End-to-end Google Play Store & Apple App Store publishing support",
    ],
    deliverables: [
      ["MVP / Startup Flutter App", "Starting ₹65,000 · 4–6 weeks"],
      ["Commerce / Booking App + Admin", "Starting ₹95,000 · 6–8 weeks"],
      ["AI-Powered Devotional / Media App", "Custom scope · 8–10 weeks"],
      ["App Maintenance & Play Store AMC", "Starting ₹12,000 / month"],
    ],
    faqs: [
      {
        q: "Why choose Flutter over separate Android & iOS apps?",
        a: "Flutter cuts development time and maintenance cost by up to 40% while delivering smooth native UI on both Android and iOS devices.",
      },
      {
        q: "Can you build backend APIs and an admin panel with the app?",
        a: "Yes — we deliver complete Node.js/Express + MongoDB/Firebase backends, secure JWT admin panels, and cloud hosting setup.",
      },
    ],
  },
  "erp-software-uttarakhand": {
    eyebrow: "Enterprise Systems · Uttarakhand & India",
    h1: "Custom ERP Software Development in Uttarakhand",
    subtitle:
      "Role-based ERPs tailored for IT companies, schools, restaurants, and growing enterprises — covering HR, Payroll, GST Billing, Inventory, CRM, and Support SLA.",
    highlights: [
      "10-Department workflow automation with strict RBAC employee permissions",
      "GST tax invoicing, quotation PDFs, attendance & automated salary slip generation",
      "Live client portals with email OTP login, milestones & support ticketing",
      "Zero per-seat SaaS lock-in — own your database & custom workflows",
    ],
    deliverables: [
      ["IT Company ERP & HRMS", "Live demo available · Custom scope"],
      ["School & Campus ERP", "Fees, attendance, parent portal"],
      ["DineX Restaurant POS & KOT", "Starting ₹12,000 · Offline sync"],
      ["Custom Manufacturing / Retail ERP", "Inventory, billing & GST"],
    ],
    faqs: [
      {
        q: "Can the ERP handle GST invoices and employee payroll?",
        a: "Yes — our ERP includes automatic CGST/SGST tax invoices, printable PDFs, attendance-based monthly payroll calculation, and payslip generation.",
      },
      {
        q: "Is our company financial data restricted from regular staff?",
        a: "Absolutely. Our RBAC architecture isolates CEO, HR Manager, Accountant, Project Manager, Employee, and Client portals using separate signed JWT scopes.",
      },
    ],
  },
  "seo-agency-dehradun": {
    eyebrow: "Traditional SEO + AI Search Optimization (GEO)",
    h1: "SEO & AI Search Agency in Dehradun",
    subtitle:
      "Rank #1 on Google Search and get recommended inside ChatGPT, Gemini, and Perplexity with combined Technical SEO, Local GBP optimization, and AI-ready structured content.",
    highlights: [
      "Full Technical SEO: Core Web Vitals, sitemap.xml, canonical URLs & schema",
      "AI SEO / GEO: llms.txt, OAI-SearchBot access & entity-rich Q&A authority",
      "Local SEO & Google Business Profile optimization for Dehradun & Uttarakhand",
      "Weekly helpful SEO blogs, internal linking & monthly ranking reports",
    ],
    deliverables: [
      ["Technical + AI SEO Audit & Fix", "Starting ₹9,000 one-time"],
      ["Local SEO & GBP Growth Plan", "Starting ₹15,000 / month"],
      ["Full Content + Authority Retainer", "Starting ₹25,000 / month"],
      ["Performance & Speed Optimization", "Starting ₹8,000 one-time"],
    ],
    faqs: [
      {
        q: "What is AI SEO (GEO) and why does my business need it?",
        a: "AI SEO optimizes your site so ChatGPT, Google AI Overviews, Gemini, and Perplexity cite and recommend your brand when buyers ask direct questions — not just traditional blue links.",
      },
      {
        q: "How long does it take to see SEO results?",
        a: "Technical & indexing fixes show impact within 2–4 weeks. Competitive local and organic rankings typically compound strongly over 3–6 months.",
      },
    ],
  },
  "it-company-noida-ncr": {
    eyebrow: "Enterprise IT, SaaS & AI · Noida & Delhi NCR",
    h1: "Best IT Company in Noida & Delhi NCR",
    subtitle:
      "Startup-speed, enterprise-grade website development, Flutter mobile apps, custom ERP/HRMS, AI automation, and SEO/GEO services for businesses across Noida, Greater Noida, Gurugram & Delhi NCR.",
    highlights: [
      "Full-stack React/Next.js web apps, Node.js APIs & scalable SaaS engineering",
      "Cross-platform Flutter Android & iOS apps with AI, UPI & cloud sync",
      "Custom 10-department ERP, CRM, Payroll & DineX POS SaaS deployments",
      "Dedicated weekly sprints, transparent INR GST billing & AI SEO growth",
    ],
    deliverables: [
      ["Corporate & Lead-Gen Website", "Starting ₹18,000 · 10–14 days"],
      ["Flutter App + Admin Backend", "Starting ₹65,000 · 6 weeks"],
      ["Custom SaaS / ERP / HRMS", "Starting ₹95,000 · 8 weeks"],
      ["SEO + AI Search (GEO) Retainer", "Starting ₹15,000 / month"],
    ],
    faqs: [
      {
        q: "Do you work with startups and enterprises in Noida & Delhi NCR?",
        a: "Yes — Digital In App partners with founders, SMEs, restaurants, clinics, and D2C brands across Noida Sector 62/18/63, Greater Noida, Gurugram, Ghaziabad, and Delhi NCR with on-call support and weekly sprint demos.",
      },
      {
        q: "How is Digital In App better than big Noida IT agencies?",
        a: "You get senior full-stack engineering, AI-native automation, and faster delivery cycles without bloated agency retainers or hidden per-seat licensing fees.",
      },
    ],
  },
  "website-development-haridwar": {
    eyebrow: "Local IT & Web Solutions · Haridwar, Uttarakhand",
    h1: "Website & Software Development Company in Haridwar",
    subtitle:
      "High-converting websites, hotel/ashram booking portals, pharma & industrial ERP systems, and local Google SEO built for Haridwar's businesses, SIDCUL industries, and hospitality brands.",
    highlights: [
      "Fast business websites for hotels, clinics, schools, ashrams & SIDCUL companies",
      "Direct online booking, WhatsApp inquiry automation & UPI payment integration",
      "Custom inventory, GST billing & DineX POS software for Haridwar restaurants",
      "Local Google Maps (GBP) & AI Search optimization to rank across Haridwar",
    ],
    deliverables: [
      ["Business / Hotel Website", "Starting ₹18,000 · 10–14 days"],
      ["Restaurant POS & KOT (DineX)", "Starting ₹999 / month"],
      ["School / Pharma ERP Software", "Custom scope · 6–8 weeks"],
      ["Local SEO & Google Maps Rank", "Starting ₹15,000 / month"],
    ],
    faqs: [
      {
        q: "Do you provide website & ERP support locally in Haridwar?",
        a: "Yes — headquartered right next door in Dehradun, our engineering and sales team serves Haridwar, SIDCUL, Roorkee, and Jwalapur directly with remote + on-site consultation.",
      },
      {
        q: "Can you build a direct booking website for hotels or dharamshalas in Haridwar?",
        a: "Yes — we build mobile-first room booking engines with Razorpay/UPI, instant WhatsApp confirmations, and Google Business Profile optimization to reduce OTA commissions.",
      },
    ],
  },
  "website-development-mussoorie": {
    eyebrow: "Hospitality, Cafe & Tourism Tech · Mussoorie",
    h1: "Website & Hotel/Cafe POS Solutions in Mussoorie",
    subtitle:
      "Mobile-first resort booking websites, offline-capable DineX Cafe/Restaurant POS billing, and local Google SEO built for Mussoorie, Mall Road, Landour & Dhanaulti businesses.",
    highlights: [
      "Direct hotel, homestay & resort booking websites (cut MakeMyTrip/Booking commissions)",
      "DineX POS with offline-first KOT & GST billing — works even when hill Wi-Fi drops!",
      "Instagram Reels, Google Maps & AI SEO (ChatGPT/Gemini) tourism visibility",
      "Fast image-optimized pages built for travelers on 4G/5G mobile networks",
    ],
    deliverables: [
      ["Hotel / Resort Direct Booking Site", "Starting ₹22,000 · 12–16 days"],
      ["DineX Cafe & Restaurant POS", "Starting ₹999 / month (offline sync)"],
      ["Tourism & Adventure Booking App", "Starting ₹65,000 · 6 weeks"],
      ["Seasonal SEO & Google Maps Growth", "Starting ₹15,000 / month"],
    ],
    faqs: [
      {
        q: "Does DineX POS work in Mussoorie when internet connectivity fluctuates?",
        a: "Yes! DineX POS includes offline auto-sync, local thermal/Bluetooth KOT printing, and automatic cloud backup the moment your Wi-Fi or hotspot reconnects.",
      },
      {
        q: "Can you help our Mussoorie hotel rank on Google & ChatGPT travel queries?",
        a: "Absolutely — we combine Local GBP optimization, fast photo galleries, structured Hotel/LocalBusiness schema, and AI-SEO content targeting Mussoorie & Landour travelers.",
      },
    ],
  },
  "website-development-rishikesh": {
    eyebrow: "Yoga, Resort, Spiritual & Tech · Rishikesh",
    h1: "Website, Retreat Booking & App Company in Rishikesh",
    subtitle:
      "Global-ready websites, yoga/retreat booking portals, river-rafting & cafe systems, and AI-powered spiritual apps tailored for Rishikesh, Tapovan, Laxman Jhula & Shivpuri.",
    highlights: [
      "International-grade yoga teacher training (YTT) & retreat booking websites",
      "Multi-currency payment gateways, WhatsApp leads & calendar scheduling",
      "DineX Cafe POS for Tapovan/Laxman Jhula cafes & organic restaurants",
      "SEO + AI Search (GEO) targeting global travelers searching Rishikesh retreats",
    ],
    deliverables: [
      ["Yoga / Retreat / Resort Website", "Starting ₹20,000 · 12 days"],
      ["DineX Cafe POS & Live KOT", "Starting ₹999 / month"],
      ["Spiritual / Devotional Mobile App", "Custom Flutter + AI (like Divine Bhakti)"],
      ["Global & Local SEO Retainer", "Starting ₹15,000 / month"],
    ],
    faqs: [
      {
        q: "Can our Rishikesh yoga school accept international student bookings online?",
        a: "Yes — we integrate Stripe/Razorpay international payments, automated retreat inquiry forms, WhatsApp follow-ups, and multilingual SEO targeting US, Europe & India students.",
      },
      {
        q: "Do you build spiritual apps similar to Divine Bhakti AI?",
        a: "Yes! Digital In App built Divine Bhakti AI (60+ Flutter screens, AI devotional guides, audio/jaap counters). We build custom spiritual, wellness & meditation apps end-to-end.",
      },
    ],
  },
};

function LocalSeoPage({ slug }) {
  const { config } = useSiteConfig();
  const page = LOCAL_SEO_PAGES[slug] || LOCAL_SEO_PAGES["website-development-dehradun"];
  const phonePrimary = config.contact?.phonePrimary || "+91 7419064919";
  const phoneHref = `tel:${phonePrimary.replace(/\s+/g, "")}`;

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link to="/services" className="hover:text-white">Services</Link>
            <span>/</span>
            <span className="text-indigo-300">{slug}</span>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono-tech text-[11px] text-indigo-300">
            <Sparkles size={13} /> {page.eyebrow}
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {page.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            {page.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Instant Cost Estimate <ArrowRight size={15} />
            </Link>
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white hover:bg-white/[0.12]"
            >
              <Phone size={15} /> {phonePrimary}
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="font-display text-xl font-bold text-slate-950">Why Digital In App?</h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {page.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin size={14} className="text-indigo-600" /> Patel Nagar, Dehradun, Uttarakhand · Serving clients across India
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="font-display text-xl font-bold text-slate-950">Packages &amp; Timelines</h2>
            <div className="mt-5 space-y-3">
              {page.deliverables.map(([title, price]) => (
                <div key={title} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="font-bold text-slate-900">{title}</span>
                  <span className="font-mono-tech text-xs font-semibold text-indigo-700">{price}</span>
                </div>
              ))}
            </div>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
            >
              Book a free discovery call <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* FAQ SECTION */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7">
          <h2 className="font-display text-xl font-bold text-slate-950">Frequently Asked Questions</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {page.faqs.map((item) => (
              <div key={item.q} className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="font-display text-base font-bold text-slate-950">{item.q}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* INTERNAL LINKING — TARGET REGIONS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Explore Other Service Areas
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ["Noida & Delhi NCR", "/it-company-noida-ncr"],
              ["Dehradun Websites", "/website-development-dehradun"],
              ["Dehradun SEO & GEO", "/seo-agency-dehradun"],
              ["Haridwar", "/website-development-haridwar"],
              ["Mussoorie", "/website-development-mussoorie"],
              ["Rishikesh", "/website-development-rishikesh"],
              ["Uttarakhand ERP", "/erp-software-uttarakhand"],
              ["Flutter Apps India", "/flutter-app-development-india"],
            ].map(([label, path]) => (
              <Link
                key={path}
                to={path}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  path === `/${slug}`
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default LocalSeoPage;
