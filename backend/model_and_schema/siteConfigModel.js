const mongoose = require("mongoose");

const siteConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main_site",
      unique: true,
      required: true,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    updatedBy: {
      type: String,
      default: "admin",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SiteConfig", siteConfigSchema);
