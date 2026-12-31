const express = require("express");
const router = express.Router();
const {
  getSiteConfig,
  updateSiteConfig,
  resetSiteConfig,
} = require("../controller/siteConfigController");
const { requireAdmin } = require("../middleware/authMiddleware");

// Public read for rendering the live website
router.get("/site-config", getSiteConfig);

// Protected write endpoints — approved admin JWT required
router.put("/site-config", requireAdmin, updateSiteConfig);
router.post("/site-config/reset", requireAdmin, resetSiteConfig);

module.exports = router;
