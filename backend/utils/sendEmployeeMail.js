const transporter = require("../config/nodemailerConfig");

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatInr = (n = 0) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/**
 * Sends a branded Joining / Offer Letter & Team ERP Login email
 * from digitalinapp511@gmail.com to the employee.
 * Never logs or persists tempPassword anywhere.
 */
async function sendEmployeeWelcomeEmail(emp, { tempPassword = "", kind = "joining" } = {}) {
  if (!emp || !emp.email) return false;
  const email = String(emp.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;

  const isAccessOnly = kind === "access";
  const subject = isAccessOnly
    ? `Your Team ERP Login Credentials — Digital In App`
    : `Welcome & Offer Summary — Digital In App Pvt. Ltd. (${emp.empCode || "Joining"})`;

  const loginBlock = tempPassword
    ? `<div style="margin:18px 0;padding:16px;background:#09090b;color:#ffffff;border-radius:10px;font-size:13px;line-height:1.8;">
        <div style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#a5b4fc;margin-bottom:6px;">Team ERP Portal Login</div>
        <div><strong>Portal URL:</strong> <a href="https://digitalinapp.in/erp-login" style="color:#818cf8;">https://digitalinapp.in/erp-login</a></div>
        <div><strong>Login ID (Email):</strong> ${esc(email)}</div>
        <div><strong>Password:</strong> <code style="background:#1e1b4b;padding:2px 8px;border-radius:4px;color:#e0e7ff;">${esc(tempPassword)}</code></div>
        <div style="font-size:11px;color:#94a3b8;margin-top:6px;">Role: ${esc(emp.erpRole || "Employee")} · Dept: ${esc(emp.department || "Development")}</div>
      </div>`
    : `<div style="margin:18px 0;padding:14px 16px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;font-size:13px;color:#1e1b4b;">
        <strong>Team ERP Portal:</strong> <a href="https://digitalinapp.in/erp-login" style="color:#4f46e5;">https://digitalinapp.in/erp-login</a><br/>
        <strong>Login ID:</strong> ${esc(email)}<br/>
        <span style="font-size:12px;color:#475569;">HR will send your password separately once portal access is enabled.</span>
      </div>`;

  const offerSummary = isAccessOnly
    ? ""
    : `<div style="margin:16px 0;padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:13px;line-height:1.85;color:#334155;">
        <div style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#64748b;font-weight:700;margin-bottom:6px;">Offer &amp; Joining Details</div>
        <div><strong>Employee ID:</strong> ${esc(emp.empCode || "—")}</div>
        <div><strong>Designation:</strong> ${esc(emp.role || "Team Member")}</div>
        <div><strong>Department:</strong> ${esc(emp.department || "Development")}</div>
        <div><strong>ERP Access Role:</strong> ${esc(emp.erpRole || "Employee")}</div>
        <div><strong>Joining Date:</strong> ${esc(emp.joinDate || new Date().toISOString().slice(0, 10))}</div>
        ${emp.salaryMonthly ? `<div><strong>Monthly Compensation:</strong> ${formatInr(emp.salaryMonthly)}</div>` : ""}
      </div>
      <p style="font-size:13px;color:#475569;line-height:1.6;">
        Please reply to <strong>digitalinapp511@gmail.com</strong> to confirm your acceptance and share your KYC documents (Aadhaar/PAN, education certificates, and bank/UPI details) for HR records.
      </p>`;

  const html = `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;background:#ffffff;">
    <div style="background:#09090b;padding:24px 28px;color:#ffffff;">
      <div style="font-size:20px;font-weight:800;letter-spacing:-.02em;">Digital<span style="color:#818cf8;">In</span>App Pvt. Ltd.</div>
      <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Patel Nagar, Dehradun · HR &amp; Talent Operations</div>
    </div>
    <div style="padding:26px 28px;">
      <h2 style="margin:0 0 8px;color:#09090b;font-size:20px;">
        ${isAccessOnly ? `Hello ${esc(emp.name)},` : `Welcome Aboard, ${esc(emp.name)}! 🎉`}
      </h2>
      <p style="font-size:14px;color:#475569;line-height:1.6;margin:0 0 12px;">
        ${
          isAccessOnly
            ? "Your Digital In App Team ERP Portal login access has been activated / updated. Use the credentials below to sign in."
            : `We are excited to welcome you to <strong>Digital In App Pvt. Ltd.</strong> as <strong>${esc(emp.role || "Team Member")}</strong>. Here is your official joining summary and Team ERP login information.`
        }
      </p>
      ${offerSummary}
      ${loginBlock}
      <p style="margin:20px 0 0;">
        <a href="https://digitalinapp.in/erp-login" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:8px;font-size:13px;font-weight:600;">
          Open Team ERP Portal →
        </a>
      </p>
      <p style="margin-top:24px;font-size:11px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:12px;">
        Sent officially from digitalinapp511@gmail.com · For any help, reply directly to this email.
      </p>
    </div>
  </div>`;

  try {
    await transporter.sendMail({
      from: transporter.getFrom("Digital In App HR"),
      to: email,
      cc: isAccessOnly ? undefined : transporter.COMPANY_EMAIL,
      replyTo: transporter.COMPANY_EMAIL,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.warn("Employee welcome email skipped:", err.message);
    return false;
  }
}

module.exports = { sendEmployeeWelcomeEmail };
