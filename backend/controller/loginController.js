const bcrypt = require("bcrypt");
const signupModel = require("../model_and_schema/signupModel");
const {
  signAdminToken,
  sanitizeUser,
  isStrongPassword,
  recordFailedLogin,
  clearLoginAttempts,
} = require("../middleware/authMiddleware");

const BCRYPT_ROUNDS = 12;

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

module.exports = {
  login,
  verifySession,
  register,
  changePassword,
  getAdmin,
  adminUpdate,
  adminDelete,
};
