const mongoose = require("mongoose");

const divaFeedbackSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true, trim: true },
    reply: { type: String, required: true, trim: true },
    mode: { type: String, default: "general", trim: true },
    model: { type: String, default: "DIVA-1 Pro", trim: true },
    rating: { type: String, enum: ["up", "down"], required: true },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DivaFeedback", divaFeedbackSchema);
