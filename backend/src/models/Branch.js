const mongoose = require("mongoose");

const branchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."],
    },
    whatsappNumber: {
      type: String,
      required: true,
      trim: true,
      set: (v) => String(v || "").replace(/\D/g, ""),
      validate: {
        validator: (v) => /^\d{10,15}$/.test(v),
        message: "WhatsApp number must contain 10 to 15 digits including country code.",
      },
    },
    address: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

branchSchema.index({ isActive: 1, slug: 1 });

module.exports = mongoose.model("Branch", branchSchema);
