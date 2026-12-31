export function formatInr(amount = 0) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function printGstInvoice(invoice) {
  if (!invoice) return;
  const cgst = (Number(invoice.gstAmount || 0) / 2).toFixed(2);
  const sgst = (Number(invoice.gstAmount || 0) / 2).toFixed(2);
  const balance = Math.max(0, Number(invoice.grandTotal || 0) - Number(invoice.paidAmount || 0));

  const rows = (invoice.items || [])
    .map(
      (it, idx) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;">${idx + 1}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">${esc(it.description)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">${Number(it.qty || 1)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">${formatInr(it.rate)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatInr((Number(it.qty) || 1) * (Number(it.rate) || 0))}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(invoice.invoiceNumber)} — Digital In App GST Invoice</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, Arial, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #fff; }
    .box { max-width: 820px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    .hdr { background: #09090b; color: #fff; padding: 28px 32px; display: flex; justify-content: space-between; align-items: flex-start; }
    .body { padding: 28px 32px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
    th { background: #f8fafc; color: #475569; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; padding: 10px 12px; text-align: left; border-bottom: 1px solid #cbd5e1; }
    .totals { margin-left: auto; width: 290px; margin-top: 20px; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
    .grand { font-size: 17px; font-weight: 800; color: #09090b; border-top: 2px solid #09090b !important; border-bottom: none !important; padding-top: 10px !important; }
    @media print { body { padding: 0; } .box { border: none; } }
  </style>
</head>
<body>
  <div class="box">
    <div class="hdr">
      <div>
        <div style="font-size:22px;font-weight:800;letter-spacing:-.02em;">Digital<span style="color:#818cf8;">In</span>App Pvt. Ltd.</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:6px;line-height:1.5;">
          3rd Floor, Ashoka Apartment, THDC Colony, Dehrakhas<br/>
          Patel Nagar, Dehradun, Uttarakhand 248001<br/>
          GSTIN: <strong>05AAZFD3563E1Z8</strong> · PAN: AAZFD3563E<br/>
          digitalinapp511@gmail.com · +91 74190 64919
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#a5b4fc;">Tax Invoice</div>
        <div style="font-size:20px;font-weight:800;margin-top:4px;">${esc(invoice.invoiceNumber)}</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:6px;">
          Issue: ${esc(invoice.issueDate || "—")}<br/>
          Due: ${esc(invoice.dueDate || "On Receipt")}<br/>
          Status: <strong>${esc(invoice.status || "Sent")}</strong>
        </div>
      </div>
    </div>

    <div class="body">
      <div style="display:flex;justify-content:space-between;gap:24px;font-size:13px;">
        <div>
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:#64748b;font-weight:700;">Bill To</div>
          <div style="font-size:16px;font-weight:800;margin-top:4px;">${esc(invoice.clientName)}</div>
          ${invoice.clientGstin ? `<div style="margin-top:2px;">GSTIN: <strong>${esc(invoice.clientGstin)}</strong></div>` : ""}
          ${invoice.clientEmail ? `<div style="color:#475569;margin-top:2px;">${esc(invoice.clientEmail)}</div>` : ""}
          ${invoice.clientAddress ? `<div style="color:#475569;margin-top:2px;">${esc(invoice.clientAddress)}</div>` : ""}
        </div>
        ${invoice.projectTitle ? `<div style="text-align:right;"><div style="font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:#64748b;font-weight:700;">Project</div><div style="font-weight:700;margin-top:4px;">${esc(invoice.projectTitle)}</div></div>` : ""}
      </div>

      <table>
        <thead>
          <tr>
            <th style="width:40px;">#</th>
            <th>Description</th>
            <th style="text-align:right;width:70px;">Qty</th>
            <th style="text-align:right;width:110px;">Rate</th>
            <th style="text-align:right;width:120px;">Amount</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="totals">
        <div><span>Subtotal</span><strong>${formatInr(invoice.subtotal)}</strong></div>
        <div><span>CGST (${(Number(invoice.gstPercent || 0) / 2).toFixed(1)}%)</span><span>${formatInr(cgst)}</span></div>
        <div><span>SGST (${(Number(invoice.gstPercent || 0) / 2).toFixed(1)}%)</span><span>${formatInr(sgst)}</span></div>
        <div class="grand"><span>Grand Total</span><span>${formatInr(invoice.grandTotal)}</span></div>
        <div style="color:#15803d;"><span>Paid</span><strong>${formatInr(invoice.paidAmount)}</strong></div>
        <div style="color:${balance > 0 ? "#b91c1c" : "#15803d"};"><span>Balance Due</span><strong>${formatInr(balance)}</strong></div>
      </div>

      ${invoice.notes ? `<div style="margin-top:24px;padding:12px 16px;background:#f8fafc;border-radius:8px;font-size:12px;color:#475569;"><strong>Notes:</strong> ${esc(invoice.notes)}</div>` : ""}

      <div style="margin-top:36px;padding-top:16px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:11px;color:#64748b;">
        <span>This is a computer-generated GST tax invoice.</span>
        <span>Authorized Signatory — Digital In App Pvt. Ltd.</span>
      </div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;

  const w = window.open("", "_blank", "width=900,height=720");
  if (!w) {
    alert("Allow pop-ups to print the GST invoice PDF.");
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}
