const express = require("express");
const {
  login,
  verifySession,
  register,
  changePassword,
  forgotPassword,
  resetPassword,
  getAdmin,
  adminUpdate,
  adminDelete,
} = require("../controller/loginController");
const { requireAdmin, loginRateLimiter } = require("../middleware/authMiddleware");

const router = express.Router();

// Public login & OTP password reset endpoints (rate-limited: 5 attempts / 15 min)
router.post("/login", loginRateLimiter, login);
router.post("/admin/forgot-password", loginRateLimiter, forgotPassword);
router.post("/admin/reset-password", loginRateLimiter, resetPassword);

// Protected admin-only endpoints (require valid HS256 JWT Bearer token)
router.get("/admin/me", requireAdmin, verifySession);
router.put("/admin/password", requireAdmin, changePassword);
router.post("/admin/add", requireAdmin, register);
router.get("/admin/all", requireAdmin, getAdmin);
router.put("/admin/update/:id", requireAdmin, adminUpdate);
router.delete("/admin/delete/:id", requireAdmin, adminDelete);

module.exports = router;
