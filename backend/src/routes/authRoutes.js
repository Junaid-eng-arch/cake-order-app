const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const { protect } = require("../middleware/auth");

const router = express.Router();

const serializeUser = (adminDoc) => {
  const role = adminDoc.role || "super_admin";
  const branch = adminDoc.branch
    ? {
        _id: adminDoc.branch._id,
        id: adminDoc.branch._id,
        name: adminDoc.branch.name,
        slug: adminDoc.branch.slug,
        whatsappNumber: adminDoc.branch.whatsappNumber,
        address: adminDoc.branch.address,
        isActive: adminDoc.branch.isActive,
      }
    : null;

  return {
    id: adminDoc._id,
    name: adminDoc.name,
    email: adminDoc.email,
    role,
    branchId: branch?._id || null,
    branchSlug: branch?.slug || null,
    branch,
  };
};

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const admin = await Admin.findOne({ email }).populate(
      "branch",
      "name slug whatsappNumber address isActive"
    );
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT_SECRET is not configured on server." });
    }

    const user = serializeUser(admin);

    if (user.role === "shop_admin" && !user.branchId) {
      return res.status(403).json({
        message: "This shop login is not linked to an active branch.",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        branchId: user.branchId,
        branchSlug: user.branchSlug,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({
      token,
      user,
      admin: user, // kept for backward compatibility
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get("/me", protect, async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.user.id)
      .select("-password")
      .populate("branch", "name slug whatsappNumber address isActive");
    if (!admin) {
      return res.status(404).json({ message: "Admin account not found." });
    }
    const user = serializeUser(admin);
    res.json({ user, admin: user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
