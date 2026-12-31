const SiteConfig = require("../model_and_schema/siteConfigModel");
const { logAudit } = require("../utils/logAudit");

const getSiteConfig = async (req, res) => {
  try {
    const doc = await SiteConfig.findOne({ key: "main_site" }).lean();
    return res.status(200).json({
      success: true,
      config: doc ? doc.data : null,
      updatedAt: doc ? doc.updatedAt : null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load site configuration",
      error: error.message,
    });
  }
};

const updateSiteConfig = async (req, res) => {
  try {
    const payload = req.body?.config || req.body;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return res.status(400).json({
        success: false,
        message: "Valid site configuration object is required",
      });
    }

    const updated = await SiteConfig.findOneAndUpdate(
      { key: "main_site" },
      {
        key: "main_site",
        data: payload,
        updatedBy: req.admin?.email || "admin",
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    logAudit({
      actor: req.admin?.email || "admin",
      action: "SITE_CONFIG_UPDATED",
      details: "Updated live website configuration",
      req,
    });

    return res.status(200).json({
      success: true,
      message: "Website configuration saved successfully",
      config: updated.data,
      updatedAt: updated.updatedAt,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to save site configuration",
      error: error.message,
    });
  }
};

const resetSiteConfig = async (req, res) => {
  try {
    await SiteConfig.deleteOne({ key: "main_site" });
    return res.status(200).json({
      success: true,
      message: "Site configuration reset to defaults",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reset site configuration",
      error: error.message,
    });
  }
};

module.exports = { getSiteConfig, updateSiteConfig, resetSiteConfig };
