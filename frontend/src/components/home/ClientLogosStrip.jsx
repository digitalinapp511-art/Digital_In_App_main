import { memo } from "react";
import { ShieldCheck } from "lucide-react";

const CLIENTS = [
  { name: "RS Traders", sector: "Retail & Distribution" },
  { name: "Jrhotel Guest Place", sector: "Hospitality & SEO" },
  { name: "Tattoo Galaxy", sector: "Brand & Web Platform" },
  { name: "NIGOOT", sector: "Digital Product" },
  { name: "Hi-Tech Parks", sector: "Enterprise Web" },
];

const ClientLogosStrip = memo(() => {
  return (
    <section
      aria-label="Trusted client businesses"
      className="border-b border-slate-200/80 bg-white py-8"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:px-8">
        <div className="flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
          <ShieldCheck size={15} className="text-indigo-600" />
          <span>Trusted by 120+ Businesses</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 lg:justify-end">
          {CLIENTS.map((c) => (
            <div key={c.name} className="text-center lg:text-left">
              <p className="font-display text-sm font-extrabold tracking-tight text-slate-900">
                {c.name}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                {c.sector}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default ClientLogosStrip;
