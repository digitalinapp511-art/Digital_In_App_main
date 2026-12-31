const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "support-attachments",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "pdf"],
    resource_type: file.mimetype === "application/pdf" ? "raw" : "image",
    public_id: `tkt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  }),
});

const allowedMime = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const supportUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 3,
  },
  fileFilter: (req, file, cb) => {
    if (!allowedMime.has(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, WebP images and PDF files are allowed."));
    }
    cb(null, true);
  },
});

module.exports = supportUpload;
