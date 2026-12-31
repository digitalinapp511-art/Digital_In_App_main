const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    company: {
      type: String,
      default: "",
      trim: true,
    },
    preferredDate: {
      type: Date,
      default: null,
    },
    preferredTime: {
      type: String,
      default: "",
    },
    serviceInterest: {
      type: String,
      default: "General Inquiry",
    },
    indicativeBudget: {
      type: String,
      default: "Not specified",
    },
    message: {
      type: String,
      default: "",
      trim: true,
    },
    source: {
      type: String,
      default: "Website Contact Form",
    },
    status: {
      type: String,
      enum: ["New", "Contacted", "Proposal", "Won", "Lost"],
      default: "New",
    },
    salesStage: {
      type: String,
      enum: [
        "New Lead",
        "CRM Entry",
        "Assigned",
        "Follow Up",
        "Future Follow Up",
        "Meeting",
        "Quotation",
        "Revision",
        "Agreement",
        "Advance Payment",
        "Project Created",
      ],
      default: "New Lead",
    },
    assignedTo: {
      type: String,
      default: "",
      trim: true,
    },
    advanceAmount: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    followUpDate: {
      type: String,
      default: "",
    },
    hasAiWebsite: {
      type: Boolean,
      default: false,
    },
    aiWebsiteTitle: {
      type: String,
      default: "",
      trim: true,
    },
    aiWebsiteHtml: {
      type: String,
      default: "",
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Enquiry", enquirySchema);
