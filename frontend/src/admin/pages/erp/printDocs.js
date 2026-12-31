import { formatInr } from "./printInvoice";

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function openPrintable(html, title) {
  const w = window.open("", "_blank", "width=900,height=720");
  if (!w) {
    alert(`Allow pop-ups to print the ${title}.`);
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

export function printSalarySlip(row, month) {
  if (!row) return;
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Payslip ${esc(row.name)} — ${esc(month)}</title>
  <style>
    body { font-family: Inter, -apple-system, Arial, sans-serif; color: #0f172a; padding: 32px; margin: 0; }
    .box { max-width: 760px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    .hdr { background: #09090b; color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; }
    .body { padding: 28px; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 13px; }
    td, th { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #475569; }
    .right { text-align: right; }
    .net { font-size: 18px; font-weight: 800; color: #047857; background: #ecfdf5; padding: 14px 18px; border-radius: 10px; display: flex; justify-content: space-between; margin-top: 20px; }
    @media print { body { padding: 0; } .box { border: none; } }
  </style>
</head>
<body>
  <div class="box">
    <div class="hdr">
      <div>
        <div style="font-size:20px;font-weight:800;">Digital<span style="color:#818cf8;">In</span>App Pvt. Ltd.</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">Patel Nagar, Dehradun, Uttarakhand 248001</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#a5b4fc;">Salary Slip</div>
        <div style="font-size:18px;font-weight:800;margin-top:4px;">${esc(month)}</div>
      </div>
    </div>
    <div class="body">
      <table style="margin-top:0;">
        <tr><td><strong>Employee Name:</strong> ${esc(row.name)}</td><td><strong>Code:</strong> ${esc(row.empCode || "—")}</td></tr>
        <tr><td><strong>Designation:</strong> ${esc(row.role || "—")}</td><td><strong>Attendance:</strong> P:${row.present} · H:${row.halfDays} · L:${row.leaves} · A:${row.absent}</td></tr>
      </table>

      <table>
        <thead><tr><th>Component</th><th class="right">Amount (₹)</th></tr></thead>
        <tbody>
          <tr><td>Base Monthly Salary</td><td class="right">${formatInr(row.baseSalary)}</td></tr>
          <tr><td>Attendance Deductions (26 working days basis)</td><td class="right" style="color:#b91c1c;">−${formatInr(row.deduction)}</td></tr>
        </tbody>
      </table>

      <div class="net"><span>Net Payable Salary</span><span>${formatInr(row.netPay)}</span></div>
      <p style="margin-top:30px;font-size:11px;color:#64748b;">This is a computer-generated payslip and does not require a physical signature.</p>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;
  openPrintable(html, "Salary Slip PDF");
}

export function printQuotation(quote) {
  if (!quote) return;
  const items = quote.items || [];
  const subtotal = items.reduce((s, it) => s + (Number(it.qty) || 1) * (Number(it.rate) || 0), 0);
  const gstPct = Number(quote.gstPercent ?? 18);
  const gstAmt = (subtotal * gstPct) / 100;
  const grandTotal = subtotal + gstAmt;

  const rows = items
    .map(
      (it, idx) => `<tr>
        <td>${idx + 1}</td>
        <td><strong>${esc(it.description)}</strong></td>
        <td class="right">${Number(it.qty || 1)}</td>
        <td class="right">${formatInr(it.rate)}</td>
        <td class="right"><strong>${formatInr((Number(it.qty) || 1) * (Number(it.rate) || 0))}</strong></td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Quotation — ${esc(quote.clientName)}</title>
  <style>
    body { font-family: Inter, -apple-system, Arial, sans-serif; color: #0f172a; padding: 32px; margin: 0; }
    .box { max-width: 800px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    .hdr { background: #09090b; color: #fff; padding: 26px 30px; display: flex; justify-content: space-between; }
    .body { padding: 28px 30px; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 13px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #475569; }
    .right { text-align: right; }
    .totals { margin-left: auto; width: 280px; margin-top: 18px; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
    .grand { font-size: 17px; font-weight: 800; border-top: 2px solid #09090b !important; border-bottom: none !important; padding-top: 10px !important; }
    @media print { body { padding: 0; } .box { border: none; } }
  </style>
</head>
<body>
  <div class="box">
    <div class="hdr">
      <div>
        <div style="font-size:21px;font-weight:800;">Digital<span style="color:#818cf8;">In</span>App Pvt. Ltd.</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:5px;">
          Patel Nagar, Dehradun, Uttarakhand 248001<br/>
          GSTIN: 05AAZFD3563E1Z8 · +91 74190 64919 · digitalinapp511@gmail.com
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#a5b4fc;">Project Quotation</div>
        <div style="font-size:16px;font-weight:700;margin-top:4px;">Date: ${new Date().toISOString().slice(0, 10)}</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">Valid Till: ${esc(quote.validTill || "15 Days")}</div>
      </div>
    </div>
    <div class="body">
      <div style="font-size:13px;">
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:#64748b;font-weight:700;">Prepared For</div>
        <div style="font-size:16px;font-weight:800;margin-top:4px;">${esc(quote.clientName)}</div>
        ${quote.projectTitle ? `<div style="margin-top:2px;color:#475569;">Scope: <strong>${esc(quote.projectTitle)}</strong></div>` : ""}
      </div>
      <table>
        <thead><tr><th style="width:36px;">#</th><th>Deliverable / Service</th><th class="right">Qty</th><th class="right">Rate</th><th class="right">Total</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="totals">
        <div><span>Subtotal</span><strong>${formatInr(subtotal)}</strong></div>
        <div><span>GST (${gstPct}%)</span><span>${formatInr(gstAmt)}</span></div>
        <div class="grand"><span>Estimated Total</span><span>${formatInr(grandTotal)}</span></div>
      </div>
      ${quote.notes ? `<div style="margin-top:22px;padding:12px 16px;background:#f8fafc;border-radius:8px;font-size:12px;color:#475569;"><strong>Terms &amp; Timeline:</strong> ${esc(quote.notes)}</div>` : ""}
      <div style="margin-top:34px;padding-top:14px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:11px;color:#64748b;">
        <span>Prices valid for stated period. 50% advance to kick off.</span>
        <span>Digital In App Pvt. Ltd.</span>
      </div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;
  openPrintable(html, "Quotation PDF");
}
