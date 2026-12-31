const mongoose = require("mongoose");

const analyticsEventSchema = new mongoose.Schema(
  {
    event: {
      type: String,
      enum: ["page_view", "whatsapp_click", "book_call_click", "phone_click", "demo_click", "contact_submit"],
      required: true,
      index: true,
    },
    path: {
      type: String,
      default: "/",
      index: true,
    },
    meta: {
      type: String,
      default: "",
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: { expires: 60 * 60 * 24 * 180 }, // Auto-expire after 180 days
    },
  },
  { versionKey: false }
);

module.exports = mongoose.model("AnalyticsEvent", analyticsEventSchema);
