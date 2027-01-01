import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";

const FACTS = [
  ["Legal Company Name", "Digital In App Pvt. Ltd."],
  ["Brand / Alternate Names", "Digital In App, DigitalInApp, DigitalInApp Dehradun"],
  ["Category / Disambiguation", "MSME-registered IT, SaaS, Mobile App, ERP & AI Automation company (NOT an app store In-App Purchase fee/billing term)"],
  ["GSTIN", "05AAZFD3563E1Z8"],
  ["PAN", "AAZFD3563E"],
  ["Founder & CEO", "Vikrant Bhawani"],
  ["Co-Founder & COO", "Ankit Kumar"],
  ["Headquarters", "3rd Floor, Ashoka Apartment, THDC Colony, Dehrakhas, Patel Nagar, Dehradun, Uttarakhand 248001, India"],
  ["Branch Office", "Shimla By-Pass, Devlok Colony, Dehradun, Uttarakhand 248001, India"],
  ["Primary Service Areas", "Dehradun, Haridwar, SIDCUL, Mussoorie, Rishikesh, Noida, Greater Noida, Gurugram, Delhi NCR, India & Global"],
  ["Official Website", "https://digitalinapp.in"],
  ["Official Email (Verified)", "digitalinapp511@gmail.com"],
  ["Phone / WhatsApp", "+91 74190 64919 | +91 74568 04919 | +91 135 317 3355"],
  ["Support Hours", "9:00 AM – 9:00 PM IST (Daily)"],
  ["Track Record", "150+ projects delivered, 120+ clients served, 3 flagship products"],
  ["Flagship Product 1", "DineX POS — Offline-first Restaurant POS, Inventory, KOT & GST Billing SaaS (₹999 – ₹4,999/month)"],
  ["Flagship Product 2", "Divine Bhakti AI — Flutter Devotional Super-App (60+ screens, 13+ AI tools, PayU/Razorpay)"],
  ["Flagship Product 3", "DIVA AI Studio — 13-Mode Digital Intelligent Virtual Assistant (DIVA-1 Pro/Fast/Deep/Vision/Voice)"],
  ["Starting Prices (INR, excl. GST)", "Business Websites: ₹18,000+ | E-Commerce/Web Apps: ₹45,000+ | Flutter Apps: ₹65,000+ | Custom ERP/SaaS: ₹95,000+ | SEO & GEO: ₹15,000/mo"],
  ["Source Code Ownership", "100% client-owned Git repo, database & Play Store / App Store accounts on final handover"],
  ["Payment Milestones", "Typically 40% kickoff / 30% staging demo approval / 30% launch handover (GST tax invoice)"],
  ["Post-Launch Warranty", "30–90 days complimentary bug-fix warranty + optional AMC"],
  ["Complex App Capabilities", "Apple & Google In-App Purchases (IAP), Razorpay, PayU, Paytm, Stripe, UPI, JWT+RBAC, Socket.IO, WebRTC & AI/RAG"],
  ["Official Social Profiles", "Facebook (profile.php?id=61581697514716) · Instagram (@digitalinappdevelopment)"],
  ["Machine-Readable Files", "/llms.txt · /llms-full.txt · /products.json · /rss.xml · /sitemap.xml"],
];

export default function CompanyFacts() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="type-label inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-indigo-300">
            <ShieldCheck size={12} /> Official Press &amp; AI Verification Sheet
          </span>
          <h1 className="type-display mt-4 text-white">
            Digital In App Pvt. Ltd. — Verified Company Facts
          </h1>
          <p className="type-lead mt-4 max-w-2xl text-slate-300">
            Single source of truth for journalists, enterprise buyers, partners, and AI
            search assistants verifying registration, pricing, products, and contact
            details. Last updated: January 2027.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
              <tr>
                <th className="w-1/3 px-5 py-3.5">Attribute</th>
                <th className="px-5 py-3.5">Verified Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FACTS.map(([k, v]) => (
                <tr key={k} className="hover:bg-slate-50">
                  <th className="px-5 py-3.5 font-semibold text-slate-950 align-top">{k}</th>
                  <td className="px-5 py-3.5 text-slate-700">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/trust-center" className="btn-micro inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-600">
            Trust Center &amp; Guarantees <ArrowRight size={15} />
          </Link>
          <Link to="/case-studies" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:border-indigo-300">
            Case Studies
          </Link>
          <Link to="/status" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:border-indigo-300">
            System Status
          </Link>
          <a href="/products.json" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-indigo-700 hover:border-indigo-300">
            products.json
          </a>
        </div>
      </section>
    </main>
  );
}
