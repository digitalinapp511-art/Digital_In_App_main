import { useState } from "react";
import axios from "axios";
import { ArrowRight, Mail, MapPin, Phone, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../api/api";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  budget: "",
  service: "",
  details: "",
};

function Contact() {
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (!formData.name.trim() || !formData.email.trim()) {
      setStatus({ type: "error", message: "Please enter your name and email address." });
      return;
    }

    if (!API) {
      setStatus({
        type: "info",
        message: "Email API is not configured locally. Please reach us directly on WhatsApp or call +91 74190 64919.",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API}/send-mail`, formData);
      setStatus({
        type: "success",
        message: res.data?.message || "Inquiry sent successfully. We will reply within one business day.",
      });
      setFormData(initialForm);
    } catch (error) {
      setStatus({
        type: "error",
        message: error?.response?.data?.message || "Unable to send inquiry right now. Please contact us via WhatsApp or phone.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Contact Us
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
            Let’s discuss your product, app, or demo.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-7 text-slate-400">
            Reach out for custom software engineering, DineX POS demos, or
            Divine Bhakti App inquiries. We reply within one business day.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          {/* LEFT INFO */}
          <div className="space-y-4">
            <a
              href="tel:+917419064919"
              className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
                <Phone size={16} />
              </span>
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                  Phone &amp; Landline
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950">
                  +91 74190 64919 · +91 74568 04919
                </p>
                <p className="text-xs text-slate-500">Landline: +91 135 317 3355</p>
              </div>
            </a>

            <a
              href="mailto:digitalinapp511@gmail.com"
              className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
                <Mail size={16} />
              </span>
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                  Email
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950">
                  digitalinapp511@gmail.com
                </p>
                <p className="text-xs text-slate-500">Support: 9:00 AM – 9:00 PM IST</p>
              </div>
            </a>

            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
                <MapPin size={16} />
              </span>
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                  Offices (Dehradun, Uttarakhand)
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  <strong>Main:</strong> 3rd Floor, Ashoka Apartment, THDC Colony,
                  Dehrakhas, Patel Nagar, Dehradun 248001
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  <strong>Branch:</strong> Shimla By-Pass, Devlok Colony,
                  Dehradun 248001
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://wa.me/917419064919"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                <FaWhatsapp size={17} />
                Chat on WhatsApp
              </a>

              <a
                href="https://calendar.app.google/d926y4ic96RjNsGT7"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                <Calendar size={15} />
                Book a Call
              </a>
            </div>
          </div>

          {/* RIGHT FORM */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 md:p-9">
            <h2 className="font-display text-2xl font-bold text-slate-950">
              Send an inquiry
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Share your requirements and our team will get back shortly.
            </p>

            {status.message && (
              <div
                className={`mt-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                  status.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : status.type === "info"
                    ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Your name"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email *
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="you@company.com"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 ..."
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Company / Organization
                  </label>
                  <input
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Company name"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Product / Service
                  </label>
                  <select
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                  >
                    <option value="">Select an option</option>
                    <option value="DineX Restaurant POS Demo">DineX Restaurant POS Demo</option>
                    <option value="Divine Bhakti App Inquiry">Divine Bhakti App Inquiry</option>
                    <option value="Website Development">Website Development</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="School / Custom ERP">School / Custom ERP</option>
                    <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Budget Range
                  </label>
                  <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                  >
                    <option value="">Select range</option>
                    <option value="₹10k - ₹50k">₹10k – ₹50k</option>
                    <option value="₹50k - ₹1L">₹50k – ₹1L</option>
                    <option value="₹1L - ₹5L">₹1L – ₹5L</option>
                    <option value="₹5L+">₹5L+</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Project Details
                </label>
                <textarea
                  name="details"
                  rows="4"
                  value={formData.details}
                  onChange={handleChange}
                  placeholder="Tell us about your project, goals, and timeline."
                  className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-fit items-center gap-2 rounded-lg bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send Inquiry"}
                <ArrowRight size={15} />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;
