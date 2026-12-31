const crypto = require("crypto");

const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

// Ephemeral fallback ONLY if JWT_SECRET is not provided in env (logs loud warning)
let ephemeralSecret = null;
function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32) {
    return process.env.JWT_SECRET;
  }
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(48).toString("hex");
    console.warn(
      "[SECURITY WARNING] JWT_SECRET missing or < 32 chars. Using ephemeral secret; set a strong JWT_SECRET in backend .env for production."
    );
  }
  return ephemeralSecret;
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

function signAdminToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + SESSION_TTL_SECONDS;
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: String(user._id),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      iat: now,
      exp,
    })
  );
  const data = `${header}.${payload}`;
  const sig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return { token: `${data}.${sig}`, expiresAt: exp * 1000 };
}

function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const data = `${header}.${payload}`;
  const expectedSig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    if (decoded.role !== "admin" || decoded.status !== "approval") return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const decoded = verifyAdminToken(token);

  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please sign in as an approved admin.",
    });
  }

  req.admin = {
    id: decoded.sub,
    email: decoded.email,
    fullName: decoded.fullName,
    role: decoded.role,
    status: decoded.status,
  };
  next();
}

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.__v;
  return obj;
}

function isStrongPassword(password = "") {
  if (typeof password !== "string" || password.length < 10) return false;
  return (
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

// Brute-force login protection (in-memory per IP + email)
const loginAttempts = new Map();

function attemptKey(req) {
  const ip = req.ip || req.headers["x-forwarded-for"] || "unknown";
  const email = String(req.body?.email || "").trim().toLowerCase();
  return `${ip}::${email}`;
}

function loginRateLimiter(req, res, next) {
  const key = attemptKey(req);
  const now = Date.now();
  const entry = loginAttempts.get(key);

  if (entry?.lockedUntil && entry.lockedUntil > now) {
    const retryAfterSec = Math.ceil((entry.lockedUntil - now) / 1000);
    res.setHeader("Retry-After", String(retryAfterSec));
    return res.status(429).json({
      success: false,
      message: `Too many failed attempts. Try again in ${Math.ceil(retryAfterSec / 60)} minute(s).`,
      retryAfter: retryAfterSec,
    });
  }

  if (entry && now - entry.firstAt > WINDOW_MS) {
    loginAttempts.delete(key);
  }
  next();
}

function recordFailedLogin(req) {
  const key = attemptKey(req);
  const now = Date.now();
  const entry = loginAttempts.get(key) || { count: 0, firstAt: now, lockedUntil: 0 };
  if (now - entry.firstAt > WINDOW_MS) {
    entry.count = 0;
    entry.firstAt = now;
  }
  entry.count += 1;
  if (entry.count >= MAX_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_MS;
  }
  loginAttempts.set(key, entry);
  return Math.max(0, MAX_ATTEMPTS - entry.count);
}

function clearLoginAttempts(req) {
  loginAttempts.delete(attemptKey(req));
}

// ===================================================
// CLIENT PORTAL JWT (Strictly isolated from Admin JWT)
// ===================================================
const CLIENT_SESSION_TTL_SECONDS = 4 * 60 * 60; // 4 hours

function signClientToken(email, name = "") {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + CLIENT_SESSION_TTL_SECONDS;
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: email.toLowerCase(),
      email: email.toLowerCase(),
      name: String(name || "").trim(),
      role: "client",
      iat: now,
      exp,
    })
  );
  const data = `${header}.${payload}`;
  const sig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return { token: `${data}.${sig}`, expiresAt: exp * 1000 };
}

function verifyClientToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const data = `${header}.${payload}`;
  const expectedSig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    if (decoded.role !== "client" || !decoded.email) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireClient(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const decoded = verifyClientToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please sign in again with email OTP.",
    });
  }
  req.client = {
    email: decoded.email,
    name: decoded.name || decoded.email,
  };
  next();
}

// ===================================================
// STAFF / EMPLOYEE RBAC JWT (Isolated from Admin & Client)
// ===================================================
const STAFF_SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

function signStaffToken(emp) {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + STAFF_SESSION_TTL_SECONDS;
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: String(emp._id),
      email: emp.email,
      name: emp.name,
      department: emp.department,
      erpRole: emp.erpRole || "Employee",
      isDeptHead: Boolean(emp.isDeptHead),
      role: "staff",
      iat: now,
      exp,
    })
  );
  const data = `${header}.${payload}`;
  const sig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return { token: `${data}.${sig}`, expiresAt: exp * 1000 };
}

function verifyStaffToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const data = `${header}.${payload}`;
  const expectedSig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    if (decoded.role !== "staff" || !decoded.sub) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireStaff(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const decoded = verifyStaffToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please sign in again.",
    });
  }
  req.staff = {
    id: decoded.sub,
    email: decoded.email,
    name: decoded.name,
    department: decoded.department,
    erpRole: decoded.erpRole || "Employee",
    isDeptHead: Boolean(decoded.isDeptHead),
  };
  next();
}

module.exports = {
  signAdminToken,
  verifyAdminToken,
  requireAdmin,
  signClientToken,
  verifyClientToken,
  requireClient,
  signStaffToken,
  verifyStaffToken,
  requireStaff,
  sanitizeUser,
  isStrongPassword,
  loginRateLimiter,
  recordFailedLogin,
  clearLoginAttempts,
};
