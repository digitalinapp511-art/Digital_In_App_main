const mongoose = require("mongoose");

const seoConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    siteUrl: { type: String, default: "https://digitalinapp.in", trim: true },
    reportEmail: { type: String, default: "digitalinapp511@gmail.com", trim: true },
    weeklyEnabled: { type: Boolean, default: true },
    autoPublishBlog: { type: Boolean, default: false },
    targetCities: {
      type: [String],
      default: ["Noida NCR", "Dehradun", "Haridwar", "Mussoorie", "Rishikesh"],
    },
    targetKeywords: {
      type: [String],
      default: [
        "Best IT Company in Dehradun",
        "Best IT Company in Noida NCR",
        "Website Development Company in Haridwar",
        "Hotel Website & Cafe POS Mussoorie",
        "Yoga Retreat Website & App Rishikesh",
        "Flutter App Development India",
        "ERP Software Development Uttarakhand",
        "SEO & AI Search Agency Dehradun Noida",
      ],
    },
    lastRunAt: { type: Date, default: null },
    nextRunAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const seoReportSchema = new mongoose.Schema(
  {
    trigger: { type: String, enum: ["manual", "weekly", "cron"], default: "manual" },
    score: { type: Number, default: 0 },
    targetCities: { type: [String], default: [] },
    siteAudit: { type: [mongoose.Schema.Types.Mixed], default: [] },
    pagesChecked: { type: [mongoose.Schema.Types.Mixed], default: [] },
    executiveSummary: { type: String, default: "" },
    competitors: { type: [mongoose.Schema.Types.Mixed], default: [] },
    keywordGaps: { type: [String], default: [] },
    actionPlan: { type: [String], default: [] },
    sources: { type: [mongoose.Schema.Types.Mixed], default: [] },
    autoPublishedBlogSlug: { type: String, default: "" },
    autoPublishedBlogTitle: { type: String, default: "" },
    emailedTo: { type: String, default: "" },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = {
  SeoAutomationConfig: mongoose.model("SeoAutomationConfig", seoConfigSchema),
  SeoReport: mongoose.model("SeoReport", seoReportSchema),
};
