const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    cakeId: { type: mongoose.Schema.Types.ObjectId, ref: "Cake" },
    branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", default: null },
    branchSlug: { type: String, default: "", trim: true, lowercase: true },
    branchName: { type: String, default: "", trim: true },
    cakeName: { type: String, required: true, trim: true },
    flavour: { type: String, required: true, trim: true },
    unit: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, default: 1, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    cakeMessage: { type: String, default: "", trim: true },
    deliveryDate: { type: String, required: true, trim: true },
    notes: { type: String, default: "", trim: true },
    orderStatus: {
      type: String,
      enum: ["Pending", "Confirmed", "Delivered", "Cancelled"],
      default: "Pending",
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Advance Paid", "Received"],
      default: "Pending",
    },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ branchSlug: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, paymentStatus: 1 });
orderSchema.index({ deliveryDate: 1 });

module.exports = mongoose.model("Order", orderSchema);
