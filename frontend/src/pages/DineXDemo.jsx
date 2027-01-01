import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  UtensilsCrossed,
} from "lucide-react";

const MENU = [
  { id: "m1", name: "Cold Coffee", cat: "Beverages", price: 140 },
  { id: "m2", name: "Masala Chai", cat: "Beverages", price: 50 },
  { id: "m3", name: "Veg Momos (8 pcs)", cat: "Starters", price: 130 },
  { id: "m4", name: "Paneer Tikka", cat: "Starters", price: 240 },
  { id: "m5", name: "Masala Dosa", cat: "Mains", price: 180 },
  { id: "m6", name: "Dal Makhani", cat: "Mains", price: 220 },
  { id: "m7", name: "Butter Naan", cat: "Breads", price: 55 },
  { id: "m8", name: "Veg Biryani", cat: "Mains", price: 260 },
];

const TABLES = ["T1", "T2", "T3", "T4", "T5", "T6"];

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DineXDemo() {
  const [table, setTable] = useState("T1");
  const [orders, setOrders] = useState({
    T1: [
      { id: "m1", name: "Cold Coffee", price: 140, qty: 2 },
      { id: "m3", name: "Veg Momos (8 pcs)", price: 130, qty: 1 },
    ],
  });
  const [kots, setKots] = useState([]);
  const [toast, setToast] = useState("");

  const items = orders[table] || [];
  const subtotal = useMemo(() => items.reduce((s, it) => s + it.price * it.qty, 0), [items]);
  const gst = subtotal * 0.05; // 5% Restaurant GST (2.5% CGST + 2.5% SGST)
  const total = subtotal + gst;

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const addItem = (m) => {
    setOrders((prev) => {
      const cur = prev[table] || [];
      const found = cur.find((x) => x.id === m.id);
      const next = found
        ? cur.map((x) => (x.id === m.id ? { ...x, qty: x.qty + 1 } : x))
        : [...cur, { id: m.id, name: m.name, price: m.price, qty: 1 }];
      return { ...prev, [table]: next };
    });
  };

  const changeQty = (id, delta) => {
    setOrders((prev) => {
      const cur = prev[table] || [];
      const next = cur
        .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0);
      return { ...prev, [table]: next };
    });
  };

  const fireKot = () => {
    if (!items.length) return;
    const kot = {
      id: `KOT-${String(101 + kots.length)}`,
      table,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      items: items.map((x) => ({ ...x })),
    };
    setKots((prev) => [kot, ...prev.slice(0, 5)]);
    flash(`${kot.id} sent to Live Kitchen Display (${table})!`);
  };

  const printBill = () => {
    if (!items.length) return;
    const rows = items
      .map(
        (x) =>
          `<tr><td>${x.name}</td><td style="text-align:center">${x.qty}</td><td style="text-align:right">₹${x.price * x.qty}</td></tr>`
      )
      .join("");
    const w = window.open("", "_blank", "width=420,height=600");
    if (!w) return alert("Please allow popups to preview the thermal receipt.");
    w.document.write(`<!doctype html><html><head><title>DineX POS Bill ${table}</title>
      <style>body{font-family:monospace;max-width:300px;margin:16px auto;padding:12px;font-size:12px;color:#000;}
      h2{text-align:center;margin:0;} p.c{text-align:center;margin:2px 0;font-size:11px;}
      table{width:100%;border-top:1px dashed #000;border-bottom:1px dashed #000;margin:10px 0;padding:6px 0;}
      td{padding:3px 0;} .row{display:flex;justify-content:space-between;padding:2px 0;}
      .big{font-size:15px;font-weight:bold;border-top:1px dashed #000;margin-top:6px;padding-top:6px;}</style></head>
      <body><h2>DINEX DEMO CAFE</h2><p class="c">Patel Nagar, Dehradun · GSTIN Demo</p>
      <p class="c">Table: <strong>${table}</strong> | ${new Date().toLocaleString("en-IN")}</p>
      <table><tbody>${rows}</tbody></table>
      <div class="row"><span>Subtotal</span><span>${inr(subtotal)}</span></div>
      <div class="row"><span>CGST (2.5%)</span><span>${inr(gst / 2)}</span></div>
      <div class="row"><span>SGST (2.5%)</span><span>${inr(gst / 2)}</span></div>
      <div class="row big"><span>GRAND TOTAL</span><span>${inr(total)}</span></div>
      <p class="c" style="margin-top:12px;">Powered by DineX POS · digitalinapp.in</p>
      <script>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-amber-300">
              <UtensilsCrossed size={13} /> Interactive Sandbox · No Login Needed
            </span>
            <h1 className="type-h2 mt-3 text-white">Try DineX POS Live</h1>
            <p className="mt-1 text-sm text-slate-300">
              Tap a table, add menu items, fire a <strong>Live KOT</strong>, and preview a 58mm thermal <strong>GST receipt</strong> — right in your browser!
            </p>
          </div>
          <Link to="/dinex-pos" className="btn-micro inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs font-extrabold text-slate-950 hover:bg-amber-300">
            Launch for Your Restaurant (₹999/mo) <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {toast && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 size={16} /> {toast}
          </div>
        )}

        {/* TABLE SELECTOR */}
        <div className="flex flex-wrap items-center gap-2">
          {TABLES.map((t) => {
            const count = (orders[t] || []).reduce((s, x) => s + x.qty, 0);
            const active = table === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTable(t)}
                className={`rounded-xl border px-4 py-2.5 text-xs font-extrabold transition ${
                  active
                    ? "border-slate-950 bg-slate-950 text-white"
                    : count > 0
                    ? "border-amber-300 bg-amber-50 text-amber-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {t} {count > 0 ? `(${count})` : ""}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => { setOrders((prev) => ({ ...prev, [table]: [] })); flash(`Table ${table} cleared.`); }}
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={12} /> Clear {table}
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* MENU */}
          <div className="lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              {MENU.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => addItem(m)}
                  className="card-micro flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left"
                >
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase text-slate-400">{m.cat}</p>
                    <p className="font-display text-sm font-bold text-slate-950">{m.name}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-1.5 text-xs font-bold text-white">
                    ₹{m.price} <Plus size={12} />
                  </span>
                </button>
              ))}
            </div>

            {/* LIVE KOT DISPLAY */}
            <div className="mt-6 rounded-2xl border border-slate-800 bg-[#09090B] p-5 text-white">
              <div className="flex items-center gap-2">
                <ChefHat size={18} className="text-amber-400" />
                <h2 className="font-display text-base font-bold">Live Kitchen Display (KOT Queue)</h2>
              </div>
              {kots.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  No active KOTs yet — add items on the left and click <strong>Fire KOT → Kitchen</strong>.
                </p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {kots.map((k) => (
                    <div key={k.id} className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs">
                      <div className="flex justify-between font-mono-tech text-[11px] font-bold text-amber-300">
                        <span>{k.id} · {k.table}</span>
                        <span>{k.time}</span>
                      </div>
                      <ul className="mt-2 space-y-0.5 text-slate-100">
                        {k.items.map((it) => (
                          <li key={it.id}>{it.qty}× {it.name}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ACTIVE BILL */}
          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="font-display text-lg font-extrabold text-slate-950">Table {table} Bill</h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-700">
                  OFFLINE SYNC READY
                </span>
              </div>

              {items.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">Tap menu items to build an order.</p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <span className="min-w-0 flex-1 font-semibold text-slate-900">{it.name}</span>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => changeQty(it.id, -1)} className="flex h-6 w-6 items-center justify-center rounded bg-white ring-1 ring-slate-200"><Minus size={11} /></button>
                        <span className="w-5 text-center font-bold">{it.qty}</span>
                        <button type="button" onClick={() => changeQty(it.id, 1)} className="flex h-6 w-6 items-center justify-center rounded bg-white ring-1 ring-slate-200"><Plus size={11} /></button>
                      </div>
                      <span className="w-16 text-right font-mono-tech font-bold">₹{it.price * it.qty}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 space-y-1.5 border-t border-slate-200 pt-4 text-xs text-slate-600">
                <div className="flex justify-between"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
                <div className="flex justify-between"><span>CGST (2.5%)</span><span>{inr(gst / 2)}</span></div>
                <div className="flex justify-between"><span>SGST (2.5%)</span><span>{inr(gst / 2)}</span></div>
                <div className="flex justify-between border-t border-slate-200 pt-2 font-display text-lg font-extrabold text-slate-950">
                  <span>Grand Total</span><span>{inr(total)}</span>
                </div>
              </div>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!items.length}
                  onClick={fireKot}
                  className="btn-micro inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
                >
                  <ChefHat size={15} /> Fire KOT → Kitchen
                </button>
                <button
                  type="button"
                  disabled={!items.length}
                  onClick={printBill}
                  className="btn-micro inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-950 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-40"
                >
                  <Printer size={15} /> Thermal GST Bill
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
