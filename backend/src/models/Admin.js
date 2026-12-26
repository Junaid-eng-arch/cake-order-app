const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, default: "Owner", trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["super_admin", "shop_admin"],
      default: "super_admin",
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
      validate: {
        validator: function (value) {
          if (this.role === "shop_admin") {
            return Boolean(value);
          }
          return true;
        },
        message: "A branch is required for shop_admin accounts.",
      },
    },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

adminSchema.index({ role: 1, branch: 1 });

module.exports = mongoose.model("Admin", adminSchema);
