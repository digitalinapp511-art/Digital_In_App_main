const crypto = require("crypto");
const bcrypt = require("bcrypt");
const signupModel = require("../model_and_schema/signupModel");
const PasswordReset = require("../model_and_schema/passwordResetModel");
const transporter = require("../config/nodemailerConfig");
const { logAudit } = require("../utils/logAudit");
const {
  signAdminToken,
  sanitizeUser,
  isStrongPassword,
  recordFailedLogin,
  clearLoginAttempts,
} = require("../middleware/authMiddleware");

const BCRYPT_ROUNDS = 12;
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 1 minute
const OTP_MAX_ATTEMPTS = 5;

function hashOtp(email, otp) {
  return crypto
    .createHash("sha256")
    .update(`${email}::${String(otp).trim()}`)
    .digest("hex");
}

const login = async (req, res) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await signupModel.findOne({ email });
    if (!user) {
      recordFailedLogin(req);
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      const remaining = recordFailedLogin(req);
      return res.status(401).json({
        success: false,
        message:
          remaining > 0
            ? `Invalid email or password. ${remaining} attempt(s) remaining.`
            : "Account temporarily locked for 15 minutes due to repeated failed attempts.",
      });
    }

    if (user.role !== "admin" || user.status !== "approval") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Approved admin account required.",
      });
    }

    clearLoginAttempts(req);
    const { token, expiresAt } = signAdminToken(user);
    const safeUser = sanitizeUser(user);
    logAudit({ actor: user.email, action: "ADMIN_LOGIN", details: "Signed in to Admin CMS", req });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      expiresAt,
      user: safeUser,
      findLoginUser: safeUser, // backwards-compatible field without password hash
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to process login request.",
    });
  }
};

const verifySession = async (req, res) => {
  try {
    const user = await signupModel.findById(req.admin.id).select("-password -__v").lean();
    if (!user || user.role !== "admin" || user.status !== "approval") {
      return res.status(401).json({
        success: false,
        message: "Session no longer valid.",
      });
    }
    return res.status(200).json({
      success: true,
      user,
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid session.",
    });
  }
};

const register = async (req, res) => {
  try {
    const fullName = typeof req.body?.fullName === "string" ? req.body.fullName.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email, and password are required.",
      });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 10 characters and include uppercase, lowercase, a number, and a special character.",
      });
    }

    const existing = await signupModel.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const created = await signupModel.create({
      fullName,
      email,
      password: hashPassword,
      role: req.body?.role === "user" ? "user" : "admin",
      status: req.body?.status === "approval" ? "approval" : "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Admin account created successfully.",
      saveAdmin: sanitizeUser(created),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create admin account.",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be at least 10 characters with uppercase, lowercase, a number, and a special character.",
      });
    }

    const user = await signupModel.findById(req.admin.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Account not found." });
    }

    const matches = await bcrypt.compare(currentPassword, user.password);
    if (!matches) {
      return res.status(401).json({ success: false, message: "Current password is incorrect." });
    }

    user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await user.save();
    logAudit({ actor: user.email, action: "PASSWORD_CHANGED", details: "Password updated via Security Center", req });

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to update password.",
    });
  }
};

const getAdmin = async (req, res) => {
  try {
    const allAdmin = await signupModel.find().select("-password -__v").sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      message: "Admins loaded.",
      allAdmin,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load admins.",
    });
  }
};

const adminUpdate = async (req, res) => {
  try {
    const { id } = req.params;
    const allowedStatus = ["approval", "pending"];
    if (!allowedStatus.includes(req.body?.status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const adminFind = await signupModel
      .findByIdAndUpdate(
        id,
        { status: req.body.status },
        { new: true }
      )
      .select("-password -__v");

    if (!adminFind) {
      return res.status(404).json({ success: false, message: "Admin not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Admin status updated.",
      adminFind,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update admin.",
    });
  }
};

const adminDelete = async (req, res) => {
  try {
    const { id } = req.params;
    if (String(req.admin.id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own active admin account.",
      });
    }

    const removed = await signupModel.findByIdAndDelete(id);
    if (!removed) {
      return res.status(404).json({ success: false, message: "Admin not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Admin deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete admin.",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email || !email.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid admin email address.",
      });
    }

    const ownerEmail = (process.env.ADMIN_OWNER_EMAIL || "digitalinapp511@gmail.com").trim().toLowerCase();
    const user = await signupModel.findOne({ email });
    const isEligibleAdmin = Boolean(user && user.role === "admin");
    const isOwnerBootstrap = Boolean(ownerEmail && email === ownerEmail);

    // Always respond neutrally to prevent email enumeration
    const neutralMsg =
      "If this is a registered admin email, a 6-digit verification code has been sent to your inbox.";

    if (!isEligibleAdmin && !isOwnerBootstrap) {
      return res.status(200).json({ success: true, message: neutralMsg });
    }

    const existing = await PasswordReset.findOne({ email });
    if (existing && Date.now() - new Date(existing.lastSentAt).getTime() < OTP_RESEND_COOLDOWN_MS) {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another code.",
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = hashOtp(email, otp);

    await PasswordReset.findOneAndUpdate(
      { email },
      {
        email,
        otpHash,
        attempts: 0,
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
        lastSentAt: new Date(),
      },
      { upsert: true, new: true }
    );

    await transporter.sendMail({
      from: transporter.getFrom("Digital In App Admin"),
      replyTo: transporter.COMPANY_EMAIL,
      to: email,
      subject: "Your Admin Password Reset Code — Digital In App",
      text: `Your 6-digit admin password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, please ignore this email.`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 8px;color:#09090b;">Digital In App — Admin Reset</h2>
          <p style="color:#475569;font-size:14px;line-height:1.6;">Use this 6-digit code to reset your Admin CMS password. It expires in <strong>10 minutes</strong>.</p>
          <div style="margin:20px 0;padding:16px;background:#09090b;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:8px;text-align:center;border-radius:10px;">
            ${otp}
          </div>
          <p style="color:#64748b;font-size:12px;">If you did not request this code, ignore this email safely.</p>
        </div>
      `,
    });

    return res.status(200).json({ success: true, message: neutralMsg });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to send reset code right now. Please try again shortly.",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, 6-digit code, and new password are required.",
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 10 characters with uppercase, lowercase, a number, and a special character.",
      });
    }

    const record = await PasswordReset.findOne({ email });
    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Verification code expired or invalid. Please request a new code.",
      });
    }

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      await PasswordReset.deleteOne({ email });
      return res.status(429).json({
        success: false,
        message: "Too many wrong codes. Please request a new verification code.",
      });
    }

    const providedHash = Buffer.from(hashOtp(email, otp));
    const storedHash = Buffer.from(record.otpHash);
    const validOtp =
      providedHash.length === storedHash.length &&
      crypto.timingSafeEqual(providedHash, storedHash);

    if (!validOtp) {
      record.attempts += 1;
      await record.save();
      const left = Math.max(0, OTP_MAX_ATTEMPTS - record.attempts);
      return res.status(401).json({
        success: false,
        message: left > 0 ? `Invalid code. ${left} attempt(s) left.` : "Too many wrong codes. Request a new one.",
      });
    }

    const ownerEmail = (process.env.ADMIN_OWNER_EMAIL || "digitalinapp511@gmail.com").trim().toLowerCase();
    const hashed = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    let user = await signupModel.findOne({ email });

    if (user) {
      user.password = hashed;
      if (ownerEmail && email === ownerEmail) {
        user.role = "admin";
        user.status = "approval";
      }
      await user.save();
    } else if (ownerEmail && email === ownerEmail) {
      user = await signupModel.create({
        fullName: "Digital In App Admin",
        email,
        password: hashed,
        role: "admin",
        status: "approval",
      });
    } else {
      await PasswordReset.deleteOne({ email });
      return res.status(403).json({
        success: false,
        message: "Account not eligible for admin reset.",
      });
    }

    await PasswordReset.deleteOne({ email });
    clearLoginAttempts(req);
    logAudit({ actor: email, action: "PASSWORD_RESET_OTP", details: "Password reset via Email OTP", req });

    return res.status(200).json({
      success: true,
      message: "Password reset successful. You can now sign in with your new strong password.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to reset password right now.",
    });
  }
};

module.exports = {
  login,
  verifySession,
  register,
  changePassword,
  forgotPassword,
  resetPassword,
  getAdmin,
  adminUpdate,
  adminDelete,
};
