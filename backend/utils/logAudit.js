const AuditLog = require("../model_and_schema/auditLogModel");

async function logAudit({ actor = "system", action, details = "", req = null }) {
  try {
    const ip = req
      ? String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim()
      : "";
    await AuditLog.create({ actor, action, details, ip });
  } catch (err) {
    console.warn("Audit log write skipped:", err.message);
  }
}

module.exports = { logAudit };
