const mongoose = require("mongoose");

const callMsgSchema = new mongoose.Schema(
  {
    sender: { type: String, enum: ["client", "expert", "ai"], required: true },
    name: { type: String, default: "", trim: true },
    text: { type: String, required: true, trim: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const divaCallSchema = new mongoose.Schema(
  {
    refCode: { type: String, required: true, index: true },
    callerToken: { type: String, required: true, select: false },
    callerName: { type: String, required: true, trim: true },
    callerPhone: { type: String, required: true, trim: true },
    topic: { type: String, default: "General Inquiry", trim: true },
    status: {
      type: String,
      enum: ["Waiting", "Active", "Completed", "Missed"],
      default: "Waiting",
      index: true,
    },
    handledBy: { type: String, default: "", trim: true },
    handledByEmail: { type: String, default: "", trim: true },
    roomUrl: { type: String, default: "", trim: true },
    transcript: { type: [callMsgSchema], default: [] },
    rtc: {
      offer: { type: mongoose.Schema.Types.Mixed, default: null },
      answer: { type: mongoose.Schema.Types.Mixed, default: null },
      callerCandidates: { type: [mongoose.Schema.Types.Mixed], default: [] },
      expertCandidates: { type: [mongoose.Schema.Types.Mixed], default: [] },
    },
    notes: { type: String, default: "", trim: true },
    answeredAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DivaCall", divaCallSchema);
