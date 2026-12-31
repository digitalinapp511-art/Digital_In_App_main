import { formatInr } from "./printInvoice";

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function openPrintDoc(title, bodyHtml) {
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(title)} — Digital In App Pvt. Ltd.</title>
  <style>
    body { font-family: Inter, -apple-system, Arial, sans-serif; color: #0f172a; margin: 0; padding: 36px; line-height: 1.7; font-size: 14px; }
    .box { max-width: 780px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    .hdr { background: #09090b; color: #fff; padding: 24px 32px; display: flex; justify-content: space-between; align-items: flex-start; }
    .body { padding: 32px; }
    h1 { font-size: 20px; margin: 0 0 16px; color: #09090b; text-transform: uppercase; letter-spacing: .04em; }
    .sig { margin-top: 48px; display: flex; justify-content: space-between; font-size: 13px; color: #334155; }
    @media print { body { padding: 0; } .box { border: none; } }
  </style>
</head>
<body>
  <div class="box">
    <div class="hdr">
      <div>
        <div style="font-size:21px;font-weight:800;">Digital<span style="color:#818cf8;">In</span>App Pvt. Ltd.</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">3rd Floor, Ashoka Apartment, Patel Nagar, Dehradun 248001<br/>digitalinapp511@gmail.com · +91 74190 64919</div>
      </div>
      <div style="text-align:right;font-size:12px;color:#cbd5e1;">Date: ${new Date().toISOString().slice(0, 10)}</div>
    </div>
    <div class="body">${bodyHtml}</div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;
  const w = window.open("", "_blank", "width=880,height=720");
  if (!w) {
    alert(`Allow pop-ups to print ${title}.`);
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

export function printOfferLetter(candidate) {
  const ctc = Number(candidate.offeredSalary || candidate.expectedSalary || 0);
  openPrintDoc(
    `Offer Letter — ${candidate.name}`,
    `<h1>Offer of Employment</h1>
    <p>Dear <strong>${esc(candidate.name)}</strong>,</p>
    <p>We are delighted to offer you the position of <strong>${esc(candidate.vacancyTitle || "Team Member")}</strong> at <strong>Digital In App Pvt. Ltd.</strong></p>
    <p>Your proposed monthly compensation will be <strong>${formatInr(ctc)}</strong> (subject to standard company policies and statutory deductions).</p>
    <p>Please reply to <strong>digitalinapp511@gmail.com</strong> with your acceptance and KYC documents (Aadhaar/PAN, education certificates, and bank details) to confirm your joining date.</p>
    <div class="sig">
      <div><strong>For Digital In App Pvt. Ltd.</strong><br/>HR &amp; Talent Management</div>
      <div>Candidate Acceptance<br/>_______________________</div>
    </div>`
  );
}

export function printExperienceLetter(exitRec) {
  openPrintDoc(
    `Experience Letter — ${exitRec.employeeName}`,
    `<h1>Experience &amp; Relieving Certificate</h1>
    <p>To Whom It May Concern,</p>
    <p>This is to certify that <strong>${esc(exitRec.employeeName)}</strong> served with <strong>Digital In App Pvt. Ltd.</strong> in the <strong>${esc(exitRec.department || "Operations")}</strong> department.</p>
    <p>Last Working Date: <strong>${esc(exitRec.lastWorkingDate || new Date().toISOString().slice(0, 10))}</strong>.</p>
    <p>During their tenure, they completed their assigned responsibilities sincerely and maintained professional conduct. We wish them great success in future endeavors.</p>
    <div class="sig">
      <div><strong>Authorized Signatory</strong><br/>Digital In App Pvt. Ltd.</div>
      <div>HR Department</div>
    </div>`
  );
}

export function printWarningNotice(disc) {
  openPrintDoc(
    `Warning Notice — ${disc.employeeName}`,
    `<h1>${esc(disc.type || "Warning Notice")}</h1>
    <p>To: <strong>${esc(disc.employeeName)}</strong><br/>Date: <strong>${esc(disc.date || new Date().toISOString().slice(0, 10))}</strong></p>
    <p>This formal notice is issued regarding the following matter:</p>
    <p style="background:#f8fafc;border-left:3px solid #dc2626;padding:12px 16px;border-radius:6px;">${esc(disc.reason)}</p>
    ${disc.evidence ? `<p><strong>Documented Evidence:</strong> ${esc(disc.evidence)}</p>` : ""}
    <p>Please submit your written explanation to the HR Department within 48 hours and ensure full adherence to company policies going forward.</p>
    <div class="sig">
      <div><strong>HR &amp; Admin Department</strong><br/>Digital In App Pvt. Ltd.</div>
      <div>Employee Acknowledgement<br/>_______________________</div>
    </div>`
  );
}
