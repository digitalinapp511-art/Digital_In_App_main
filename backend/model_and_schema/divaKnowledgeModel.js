const mongoose = require("mongoose");

const qaPairSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: { type: String, default: "General", trim: true },
  },
  { _id: false }
);

const docSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const divaKnowledgeSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    autoSyncSiteData: { type: Boolean, default: true },
    companySummary: {
      type: String,
      default:
        "Digital In App Pvt. Ltd. is a full-stack IT, SaaS & AI engineering company based in Patel Nagar, Dehradun, Uttarakhand 248001, India. GSTIN: 05AAZFD3563E1Z8. Phone/WhatsApp: +91 74190 64919. Email: digitalinapp511@gmail.com. Website: https://digitalinapp.in. Flagship products: DineX POS (from ₹999/mo), Divine Bhakti AI App, and DIVA AI.",
    },
    behaviorRules: {
      type: String,
      default:
        "- Match the user's language naturally (English, Hindi, or Hinglish).\n- Be polite, clear, structured, and concise.\n- When someone asks for pricing or a custom quote, share starting estimates and mention https://digitalinapp.in/calculator or WhatsApp (+91 74190 64919).\n- Never invent fake discounts, fake client names, or unverified promises.",
    },
    qaPairs: {
      type: [qaPairSchema],
      default: [
        {
          category: "Pricing",
          question: "Website banane ka kitna charge hai?",
          answer:
            "Digital In App par business websites ₹18,000 se start hoti hain (10–14 days delivery, mobile-responsive + SEO-ready). E-commerce aur custom web apps ₹45,000 se start hote hain. Exact budget ke liye hamara Cost Estimator try karein: https://digitalinapp.in/calculator",
        },
        {
          category: "Products",
          question: "DineX POS kya hai aur price kya hai?",
          answer:
            "DineX POS hamara multi-restaurant billing & operations SaaS hai jisme table-wise billing, live KOT kitchen display, offline auto-sync, Bluetooth thermal printing, inventory aur GST reports milte hain. Plans ₹999/month se start hote hain: https://digitalinapp.in/dinex-pos",
        },
        {
          category: "Contact",
          question: "Office address aur support timing kya hai?",
          answer:
            "Main Office: 3rd Floor, Ashoka Apartment, THDC Colony, Dehrakhas, Patel Nagar, Dehradun, Uttarakhand 248001. Support hours: 9:00 AM – 9:00 PM IST. Call/WhatsApp: +91 74190 64919 | Email: digitalinapp511@gmail.com | Support Desk: https://digitalinapp.in/support",
        },
      ],
    },
    documents: {
      type: [docSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DivaKnowledge", divaKnowledgeSchema);
