const express = require("express");
const Branch = require("../models/Branch");
const { protect, requireSuperAdmin } = require("../middleware/auth");

const router = express.Router();

const normalizeSlug = (raw = "") =>
  String(raw)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizePhone = (raw = "") => String(raw).replace(/\D/g, "");

// GET /api/branches (Public; supports ?activeOnly=true)
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.activeOnly === "true") {
      filter.isActive = true;
    }
    const branches = await Branch.find(filter).sort({ slug: 1 });
    res.json(branches);
  } catch (err) {
    next(err);
  }
});

// GET /api/branches/:slug (Public)
router.get("/:slug", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const branch = await Branch.findOne({ slug, isActive: true });
    if (!branch) {
      return res.status(404).json({ message: `Branch "${slug}" not found or inactive.` });
    }
    res.json(branch);
  } catch (err) {
    next(err);
  }
});

// POST /api/branches (Super Admin only)
router.post("/", protect, requireSuperAdmin, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const slug = normalizeSlug(req.body.slug || name);
    const whatsappNumber = normalizePhone(req.body.whatsappNumber);
    const address = String(req.body.address || "").trim();
    const isActive =
      typeof req.body.isActive === "boolean" ? req.body.isActive : true;

    if (!name || !slug) {
      return res.status(400).json({ message: "Branch name and slug are required." });
    }
    if (!/^\d{10,15}$/.test(whatsappNumber)) {
      return res.status(400).json({
        message: "WhatsApp number must have 10 to 15 digits including country code.",
      });
    }

    const existing = await Branch.findOne({ slug });
    if (existing) {
      return res.status(409).json({ message: `A branch with slug "${slug}" already exists.` });
    }

    const branch = await Branch.create({
      name,
      slug,
      whatsappNumber,
      address,
      isActive,
    });

    res.status(201).json(branch);
  } catch (err) {
    next(err);
  }
});

// PUT /api/branches/:id (Super Admin only)
router.put("/:id", protect, requireSuperAdmin, async (req, res, next) => {
  try {
    const branch = await Branch.findById(req.params.id);
    if (!branch) {
      return res.status(404).json({ message: "Branch not found." });
    }

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) {
        return res.status(400).json({ message: "Branch name cannot be empty." });
      }
      branch.name = name;
    }

    if (req.body.slug !== undefined) {
      const slug = normalizeSlug(req.body.slug);
      if (!slug) {
        return res.status(400).json({ message: "Branch slug cannot be empty." });
      }
      const conflict = await Branch.findOne({ slug, _id: { $ne: branch._id } });
      if (conflict) {
        return res.status(409).json({ message: `Slug "${slug}" is already used by another branch.` });
      }
      branch.slug = slug;
    }

    if (req.body.whatsappNumber !== undefined) {
      const whatsappNumber = normalizePhone(req.body.whatsappNumber);
      if (!/^\d{10,15}$/.test(whatsappNumber)) {
        return res.status(400).json({
          message: "WhatsApp number must have 10 to 15 digits including country code.",
        });
      }
      branch.whatsappNumber = whatsappNumber;
    }

    if (req.body.address !== undefined) {
      branch.address = String(req.body.address).trim();
    }

    if (req.body.isActive !== undefined) {
      branch.isActive = Boolean(req.body.isActive);
    }

    await branch.save();
    res.json(branch);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/branches/:id (Super Admin only)
router.delete("/:id", protect, requireSuperAdmin, async (req, res, next) => {
  try {
    const branch = await Branch.findByIdAndDelete(req.params.id);
    if (!branch) {
      return res.status(404).json({ message: "Branch not found." });
    }
    res.json({ message: "Branch deleted successfully.", id: branch._id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
