const mongoose = require("mongoose");

const divaPreviewSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, default: "DIVA AI Website Preview", trim: true },
    prompt: { type: String, default: "", trim: true },
    html: { type: String, required: true },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DivaPreview", divaPreviewSchema);
