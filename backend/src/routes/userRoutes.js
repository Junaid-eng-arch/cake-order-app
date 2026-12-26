const express = require("express");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Branch = require("../models/Branch");
const { protect, requireSuperAdmin } = require("../middleware/auth");

const router = express.Router();

// All routes in this file require Super Admin
router.use(protect, requireSuperAdmin);

const sanitizeUser = (doc) => ({
  _id: doc._id,
  id: doc._id,
  name: doc.name,
  email: doc.email,
  role: doc.role || "super_admin",
  branch: doc.branch
    ? {
        _id: doc.branch._id,
        name: doc.branch.name,
        slug: doc.branch.slug,
        whatsappNumber: doc.branch.whatsappNumber,
        isActive: doc.branch.isActive,
      }
    : null,
  branchId: doc.branch?._id || null,
  branchSlug: doc.branch?.slug || null,
  createdAt: doc.createdAt,
});

// GET /api/admin/users — list all shop_admin accounts (pass ?includeSuper=true to include super admins)
router.get("/", async (req, res, next) => {
  try {
    const filter = req.query.includeSuper === "true" ? {} : { role: "shop_admin" };
    const users = await Admin.find(filter)
      .select("-password")
      .populate("branch", "name slug whatsappNumber isActive")
      .sort({ createdAt: -1 });
    res.json(users.map(sanitizeUser));
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/users — create a shop_admin login linked to a branch
router.post("/", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim() || "Shop Manager";
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const branchId = req.body.branchId || req.body.branch;

    if (!email || !password || !branchId) {
      return res.status(400).json({
        message: "Email, password, and branch are required.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const branch = await Branch.findById(branchId);
    if (!branch) {
      return res.status(404).json({ message: "Selected branch was not found." });
    }

    const existing = await Admin.findOne({ email });
    if (existing) {
      return res.status(409).json({
        message: `An account with email "${email}" already exists.`,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await Admin.create({
      name,
      email,
      password: hashedPassword,
      role: "shop_admin",
      branch: branch._id,
    });

    const populated = await Admin.findById(created._id)
      .select("-password")
      .populate("branch", "name slug whatsappNumber isActive");

    res.status(201).json(sanitizeUser(populated));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/users/:id/password — reset password for a shop_admin
router.patch("/:id/password", async (req, res, next) => {
  try {
    const password = String(req.body.password || "");
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const user = await Admin.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User account not found." });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/users/:id — update name, branch, or password of a shop_admin
router.put("/:id", async (req, res, next) => {
  try {
    const user = await Admin.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User account not found." });
    }

    if (user.role === "super_admin" && req.body.branch !== undefined) {
      return res.status(400).json({ message: "Cannot assign a branch to a super_admin." });
    }

    if (req.body.name !== undefined) {
      user.name = String(req.body.name).trim() || user.name;
    }

    if (req.body.email !== undefined) {
      const email = String(req.body.email).trim().toLowerCase();
      if (!email) return res.status(400).json({ message: "Email cannot be empty." });
      const conflict = await Admin.findOne({ email, _id: { $ne: user._id } });
      if (conflict) {
        return res.status(409).json({ message: `Email "${email}" is already in use.` });
      }
      user.email = email;
    }

    const nextBranchId = req.body.branchId ?? req.body.branch;
    if (nextBranchId !== undefined && user.role === "shop_admin") {
      const branch = await Branch.findById(nextBranchId);
      if (!branch) {
        return res.status(404).json({ message: "Selected branch was not found." });
      }
      user.branch = branch._id;
    }

    if (req.body.password) {
      const password = String(req.body.password);
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long." });
      }
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    const populated = await Admin.findById(user._id)
      .select("-password")
      .populate("branch", "name slug whatsappNumber isActive");

    res.json(sanitizeUser(populated));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/users/:id — delete a shop_admin account
router.delete("/:id", async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot delete your own account." });
    }

    const user = await Admin.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User account not found." });
    }
    if (user.role === "super_admin") {
      return res.status(403).json({ message: "Cannot delete a super_admin account here." });
    }

    await Admin.findByIdAndDelete(req.params.id);
    res.json({ message: "Shop admin account deleted.", id: user._id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
