const mongoose = require("mongoose");

const pricingSchema = new mongoose.Schema(
  {
    unit: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const cakeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    image: { type: String, required: true },
    imagePublicId: { type: String, default: "" },
    flavours: {
      type: [{ type: String, required: true, trim: true }],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one flavour is required.",
      },
    },
    pricing: {
      type: [pricingSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one unit/price option is required.",
      },
    },
    inStock: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

cakeSchema.index({ name: "text", category: "text", description: "text", flavours: "text" });
cakeSchema.index({ category: 1, inStock: -1, createdAt: -1 });

module.exports = mongoose.model("Cake", cakeSchema);
