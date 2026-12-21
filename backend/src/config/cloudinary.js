const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dmftoofrk",
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, file) => {
    const cleanName = (file.originalname || "cake")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .toLowerCase()
      .slice(0, 40);

    return {
      folder: "qr-cake-shop/cakes",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      public_id: `${cleanName}-${Date.now()}`,
      transformation: [
        { width: 1000, height: 1000, crop: "limit" },
        { quality: "auto:good", fetch_format: "auto" },
      ],
    };
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error("Only JPG, PNG, and WebP images are allowed.");
    err.statusCode = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});

const ensureCloudinaryConfig = (_req, res, next) => {
  if (!isCloudinaryConfigured()) {
    return res.status(500).json({
      message:
        "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.",
    });
  }
  next();
};

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn(`Failed to delete Cloudinary asset (${publicId}):`, err.message);
  }
};

module.exports = {
  cloudinary,
  upload,
  isCloudinaryConfigured,
  ensureCloudinaryConfig,
  deleteCloudinaryImage,
};
