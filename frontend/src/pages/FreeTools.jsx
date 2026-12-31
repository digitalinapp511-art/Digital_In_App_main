import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  CheckCircle2,
  FileSpreadsheet,
  Globe,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import API from "../api/api";

function inr(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function GstInvoiceTool() {
  const [seller, setSeller] = useState({ name: "", gstin: "", address: "", phone: "" });
  const [client, setClient] = useState({ name: "", gstin: "", address: "" });
  const [invNo, setInvNo] = useState(`INV-${new Date().getFullYear()}-001`);
  const [invDate, setInvDate] = useState(new Date().toISOString().slice(0, 10));
  const [taxType, setTaxType] = useState("cgst_sgst"); // or igst
  const [items, setItems] = useState([
    { desc: "Website Development Service", hsn: "998314", qty: 1, rate: 18000, gst: 18 },
  ]);

  const subtotal = items.reduce((s, it) => s + Number(it.qty || 0) * Number(it.rate || 0), 0);
  const totalTax = items.reduce(
    (s, it) => s + (Number(it.qty || 0) * Number(it.rate || 0) * Number(it.gst || 0)) / 100,
    0
  );
  const grandTotal = subtotal + totalTax;

  const updateItem = (i, key, val) =>
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [key]: val } : it)));

  const printInvoice = () => {
    const rows = items
      .map((it) => {
        const base = Number(it.qty || 0) * Number(it.rate || 0);
        const tax = (base * Number(it.gst || 0)) / 100;
        return `<tr>
          <td>${it.desc || "-"}</td>
          <td>${it.hsn || "-"}</td>
          <td style="text-align:right">${it.qty}</td>
          <td style="text-align:right">${inr(it.rate)}</td>
          <td style="text-align:right">${it.gst}%</td>
          <td style="text-align:right"><strong>${inr(base + tax)}</strong></td>
        </tr>`;
      })
      .join("");
    const w = window.open("", "_blank");
    if (!w) return alert("Allow popups to print PDF invoice.");
    w.document.write(`<!doctype html><html><head><title>Tax Invoice ${invNo}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:32px;color:#0f172a;max-width:820px;margin:0 auto;}
        h1{margin:0;font-size:24px;} .row{display:flex;justify-content:space-between;margin:18px 0;gap:24px;}
        table{width:100%;border-collapse:collapse;margin-top:20px;font-size:13px;}
        th,td{border:1px solid #cbd5e1;padding:8px 10px;} th{background:#f1f5f9;text-align:left;}
        .tot{margin-top:16px;margin-left:auto;width:280px;font-size:14px;} .tot div{display:flex;justify-content:space-between;padding:4px 0;}
        .grand{font-size:17px;font-weight:bold;border-top:2px solid #0f172a;padding-top:8px;margin-top:6px;}
        .foot{margin-top:32px;font-size:11px;color:#64748b;text-align:center;}
      </style></head><body>
      <div class="row">
        <div><h1>TAX INVOICE</h1><p style="margin:4px 0;color:#475569">Invoice #: <strong>${invNo}</strong> | Date: ${invDate}</p></div>
        <div style="text-align:right"><strong>${seller.name || "Your Business Name"}</strong><br/>${seller.address || ""}<br/>${seller.gstin ? `GSTIN: ${seller.gstin}<br/>` : ""}${seller.phone || ""}</div>
      </div>
      <div style="background:#f8fafc;padding:12px 16px;border-radius:8px;font-size:13px;">
        <strong>Bill To:</strong> ${client.name || "Client Name"}<br/>${client.address || ""}${client.gstin ? ` | GSTIN: ${client.gstin}` : ""}
      </div>
      <table><thead><tr><th>Description</th><th>HSN/SAC</th><th style="text-align:right">Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">GST</th><th style="text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="tot">
        <div><span>Taxable Subtotal</span><span>${inr(subtotal)}</span></div>
        ${taxType === "cgst_sgst"
          ? `<div><span>CGST</span><span>${inr(totalTax / 2)}</span></div><div><span>SGST</span><span>${inr(totalTax / 2)}</span></div>`
          : `<div><span>IGST</span><span>${inr(totalTax)}</span></div>`}
        <div class="grand"><span>Grand Total</span><span>${inr(grandTotal)}</span></div>
      </div>
      <p class="foot">Generated free via Digital In App Tools (https://digitalinapp.in/tools) — Upgrade to DineX POS or Custom Billing ERP!</p>
      <script>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-sm font-bold text-slate-950">Your Business (Seller)</h3>
          <input placeholder="Business Name" value={seller.name} onChange={(e) => setSeller({ ...seller, name: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
          <input placeholder="GSTIN (optional)" value={seller.gstin} onChange={(e) => setSeller({ ...seller, gstin: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
          <input placeholder="Address" value={seller.address} onChange={(e) => setSeller({ ...seller, address: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
          <input placeholder="Phone / Email" value={seller.phone} onChange={(e) => setSeller({ ...seller, phone: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
        </div>
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-sm font-bold text-slate-950">Client (Bill To)</h3>
          <input placeholder="Client / Company Name" value={client.name} onChange={(e) => setClient({ ...client, name: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
          <input placeholder="Client GSTIN (optional)" value={client.gstin} onChange={(e) => setClient({ ...client, gstin: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
          <input placeholder="Client Address" value={client.address} onChange={(e) => setClient({ ...client, address: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input value={invNo} onChange={(e) => setInvNo(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold" />
            <input type="date" value={invDate} onChange={(e) => setInvDate(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3 text-xs" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-slate-950">Line Items</h3>
          <div className="flex items-center gap-2 text-xs">
            <select value={taxType} onChange={(e) => setTaxType(e.target.value)} className="h-8 rounded-lg border border-slate-200 px-2 font-semibold">
              <option value="cgst_sgst">Intra-State (CGST + SGST)</option>
              <option value="igst">Inter-State (IGST)</option>
            </select>
            <button
              type="button"
              onClick={() => setItems([...items, { desc: "", hsn: "", qty: 1, rate: 0, gst: 18 }])}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-950 px-3 font-semibold text-white"
            >
              <Plus size={13} /> Add Item
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {items.map((it, idx) => (
            <div key={idx} className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 md:grid-cols-12">
              <input placeholder="Item / Service" value={it.desc} onChange={(e) => updateItem(idx, "desc", e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs md:col-span-4" />
              <input placeholder="HSN/SAC" value={it.hsn} onChange={(e) => updateItem(idx, "hsn", e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs md:col-span-2" />
              <input type="number" min="1" value={it.qty} onChange={(e) => updateItem(idx, "qty", e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs md:col-span-1" />
              <input type="number" min="0" value={it.rate} onChange={(e) => updateItem(idx, "rate", e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs md:col-span-2" />
              <select value={it.gst} onChange={(e) => updateItem(idx, "gst", Number(e.target.value))} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs md:col-span-2">
                {[0, 5, 12, 18, 28].map((r) => (
                  <option key={r} value={r}>GST {r}%</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => items.length > 1 && setItems(items.filter((_, i) => i !== idx))}
                className="flex h-9 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50 md:col-span-1"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col items-end justify-between gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
          <div className="space-y-0.5 text-xs text-slate-600">
            <p>Subtotal: <strong>{inr(subtotal)}</strong></p>
            <p>{taxType === "cgst_sgst" ? `CGST ${inr(totalTax / 2)} + SGST ${inr(totalTax / 2)}` : `IGST ${inr(totalTax)}`}</p>
            <p className="font-display text-xl font-extrabold text-slate-950">Grand Total: {inr(grandTotal)}</p>
          </div>
          <button
            type="button"
            onClick={printInvoice}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg hover:bg-indigo-500"
          >
            <Printer size={16} /> Print / Download PDF Invoice
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-4 text-sm text-indigo-950">
        <span><strong>Restaurant ya Business Billing automation chahiye?</strong> Auto-GST, Inventory, WhatsApp bills &amp; KOT with <strong>DineX POS</strong>!</span>
        <Link to="/dinex-pos" className="rounded-lg bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600">
          Explore DineX POS →
        </Link>
      </div>
    </div>
  );
}

function SeoCheckerTool() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [lead, setLead] = useState({ name: "", phone: "", email: "" });
  const [leadSent, setLeadSent] = useState(false);

  const runCheck = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setBusy(true);
    setError("");
    setReport(null);
    setLeadSent(false);
    try {
      const res = await axios.post(`${API}/tools/seo-check`, { url: url.trim() });
      setReport(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not scan this website.");
    } finally {
      setBusy(false);
    }
  };

  const submitFixLead = async (e) => {
    e.preventDefault();
    if (!lead.name.trim() || lead.phone.replace(/\D/g, "").length < 10) return;
    try {
      await axios.post(`${API}/send-mail`, {
        name: lead.name.trim(),
        phone: lead.phone.trim(),
        email: lead.email.trim() || "seo-tool-lead@digitalinapp.in",
        service: "SEO & AI-GEO Audit Fix Plan",
        source: "Free SEO Checker Tool",
        message: `Website Scanned: ${report.url}\nSEO Score: ${report.score}/100\nFailed checks: ${report.checks.filter((c) => !c.ok).map((c) => c.label).join(", ")}`,
      });
      setLeadSent(true);
    } catch {
      alert("Please WhatsApp us at +91 74190 64919.");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={runCheck} className="rounded-2xl border border-slate-200 bg-white p-6">
        <label className="block font-display text-sm font-bold text-slate-950">Enter Website URL to Scan</label>
        <p className="mt-1 text-xs text-slate-500">Real-time check for Technical SEO, Mobile UX, Speed, Open Graph &amp; AI Search (JSON-LD Schema) readiness.</p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
            <Globe size={16} className="text-slate-400" />
            <input
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. digitalinapp.in"
              className="h-12 w-full bg-transparent text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Search size={16} /> {busy ? "Scanning..." : "Check SEO Score"}
          </button>
        </div>
        {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
      </form>

      {report && (
        <div className="space-y-5">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white sm:flex-row sm:items-center">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-indigo-300">Live Audit Result</p>
              <h3 className="mt-1 font-display text-lg font-extrabold">{report.url}</h3>
              <p className="mt-1 text-xs text-slate-400">
                HTTP {report.httpStatus} · {report.responseMs} ms · ~{report.wordCount} words
              </p>
            </div>
            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-indigo-500 bg-indigo-500/15">
              <span className="font-display text-3xl font-extrabold">{report.score}</span>
              <span className="font-mono-tech text-[10px] text-indigo-300">/ 100</span>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {report.checks.map((c) => (
              <div key={c.label} className={`flex items-start gap-3 rounded-xl border p-4 ${c.ok ? "border-emerald-200 bg-emerald-50/50" : "border-rose-200 bg-rose-50/50"}`}>
                {c.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-sm font-bold text-slate-950">{c.label}</p>
                    <span className="font-mono-tech text-[10px] text-slate-500">+{c.points}pt</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
            {leadSent ? (
              <p className="font-display text-sm font-bold text-emerald-800">
                Thank you! Hamari SEO team aapse 24 hours me free fix plan ke saath connect karegi.
              </p>
            ) : (
              <form onSubmit={submitFixLead} className="space-y-3">
                <h3 className="font-display text-base font-bold text-slate-950">
                  Want Digital In App to fix these issues &amp; rank on Google + AI Search?
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <input required placeholder="Your Name *" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs" />
                  <input required type="tel" placeholder="Phone / WhatsApp *" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs" />
                  <button type="submit" className="h-10 rounded-lg bg-slate-950 px-4 text-xs font-bold text-white hover:bg-indigo-600">
                    Get Free Fix Plan →
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FreeTools() {
  const [tab, setTab] = useState("seo");

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-20 pt-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 font-mono-tech text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
            <Sparkles size={12} /> 100% Free Business Tools
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
            Free GST Invoice &amp; SEO Audit Tools
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Instant browser-based tools by Digital In App — audit any website&apos;s Google + AI SEO score or print GST-ready tax invoices free.
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setTab("seo")}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              tab === "seo" ? "bg-slate-950 text-white shadow" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Search size={15} /> Free SEO &amp; AI-GEO Checker
          </button>
          <button
            type="button"
            onClick={() => setTab("gst")}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              tab === "gst" ? "bg-slate-950 text-white shadow" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <FileSpreadsheet size={15} /> Free GST Invoice Generator
          </button>
        </div>

        <div className="mt-8">{tab === "seo" ? <SeoCheckerTool /> : <GstInvoiceTool />}</div>
      </div>
    </main>
  );
}
