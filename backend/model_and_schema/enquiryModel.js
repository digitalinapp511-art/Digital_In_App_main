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
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    followUpDate: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Enquiry", enquirySchema);
