const express = require("express");
const Cake = require("../models/Cake");
const { protect, requireSuperAdmin } = require("../middleware/auth");
const {
  upload,
  isCloudinaryConfigured,
  ensureCloudinaryConfig,
  deleteCloudinaryImage,
} = require("../config/cloudinary");

const router = express.Router();

const parseListField = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw !== "string") return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch (_e) {
      // fall through to comma split
    }
  }
  return trimmed
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const parsePricingField = (raw) => {
  let list = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch (_e) {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];

  return list
    .map((entry) => ({
      unit: String(entry?.unit || "").trim(),
      price: Number(entry?.price),
    }))
    .filter((entry) => entry.unit && Number.isFinite(entry.price) && entry.price > 0);
};

const parseBoolean = (value, fallback = true) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }
  return fallback;
};

const maybeUploadImage = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    if (!isCloudinaryConfigured()) {
      return res.status(500).json({
        message:
          "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.",
      });
    }
    return upload.single("image")(req, res, next);
  }
  next();
};

// GET /api/cakes?category=&search=&inStock=
router.get("/", async (req, res, next) => {
  try {
    const { category, search, inStock } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = new RegExp(`^${String(category).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }

    if (inStock === "true" || inStock === "false") {
      filter.inStock = inStock === "true";
    }

    if (search && String(search).trim()) {
      const safe = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safe, "i");
      filter.$or = [
        { name: regex },
        { category: regex },
        { description: regex },
        { flavours: regex },
      ];
    }

    const cakes = await Cake.find(filter)
      .sort({ inStock: -1, createdAt: -1 })
      .lean();
    res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    res.json(cakes);
  } catch (err) {
    next(err);
  }
});

// GET /api/cakes/:id
router.get("/:id", async (req, res, next) => {
  try {
    const cake = await Cake.findById(req.params.id);
    if (!cake) {
      return res.status(404).json({ message: "Cake not found." });
    }
    res.json(cake);
  } catch (err) {
    next(err);
  }
});

// POST /api/cakes (Super Admin only, multipart/form-data)
router.post("/", protect, requireSuperAdmin, ensureCloudinaryConfig, upload.single("image"), async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const category = String(req.body.category || "").trim();
    const description = String(req.body.description || "").trim();
    const flavours = parseListField(req.body.flavours);
    const pricing = parsePricingField(req.body.pricing);
    const inStock = parseBoolean(req.body.inStock, true);

    if (!req.file) {
      return res.status(400).json({ message: "Cake image is required." });
    }
    if (!name || !category) {
      await deleteCloudinaryImage(req.file.filename);
      return res.status(400).json({ message: "Cake name and category are required." });
    }
    if (flavours.length === 0) {
      await deleteCloudinaryImage(req.file.filename);
      return res.status(400).json({ message: "Please provide at least one flavour." });
    }
    if (pricing.length === 0) {
      await deleteCloudinaryImage(req.file.filename);
      return res.status(400).json({ message: "Please provide at least one valid unit-price pair." });
    }

    const cake = await Cake.create({
      name,
      category,
      description,
      image: req.file.path,
      imagePublicId: req.file.filename,
      flavours,
      pricing,
      inStock,
    });

    res.status(201).json(cake);
  } catch (err) {
    if (req.file?.filename) {
      await deleteCloudinaryImage(req.file.filename);
    }
    next(err);
  }
});

// PUT /api/cakes/:id (Super Admin only, multipart/form-data or JSON)
router.put("/:id", protect, requireSuperAdmin, maybeUploadImage, async (req, res, next) => {
  try {
    const cake = await Cake.findById(req.params.id);
    if (!cake) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }
      return res.status(404).json({ message: "Cake not found." });
    }

    const oldPublicId = cake.imagePublicId;

    if (req.body.name !== undefined) cake.name = String(req.body.name).trim();
    if (req.body.category !== undefined) cake.category = String(req.body.category).trim();
    if (req.body.description !== undefined) cake.description = String(req.body.description).trim();
    if (req.body.inStock !== undefined) cake.inStock = parseBoolean(req.body.inStock, cake.inStock);

    if (req.body.flavours !== undefined) {
      const flavours = parseListField(req.body.flavours);
      if (flavours.length === 0) {
        if (req.file?.filename) await deleteCloudinaryImage(req.file.filename);
        return res.status(400).json({ message: "At least one flavour is required." });
      }
      cake.flavours = flavours;
    }

    if (req.body.pricing !== undefined) {
      const pricing = parsePricingField(req.body.pricing);
      if (pricing.length === 0) {
        if (req.file?.filename) await deleteCloudinaryImage(req.file.filename);
        return res.status(400).json({ message: "At least one valid unit-price pair is required." });
      }
      cake.pricing = pricing;
    }

    if (req.file) {
      cake.image = req.file.path;
      cake.imagePublicId = req.file.filename;
    }

    await cake.save();

    if (req.file && oldPublicId && oldPublicId !== cake.imagePublicId) {
      await deleteCloudinaryImage(oldPublicId);
    }

    res.json(cake);
  } catch (err) {
    if (req.file?.filename) {
      await deleteCloudinaryImage(req.file.filename);
    }
    next(err);
  }
});

// DELETE /api/cakes/:id (Super Admin only)
router.delete("/:id", protect, requireSuperAdmin, async (req, res, next) => {
  try {
    const cake = await Cake.findByIdAndDelete(req.params.id);
    if (!cake) {
      return res.status(404).json({ message: "Cake not found." });
    }

    if (cake.imagePublicId) {
      await deleteCloudinaryImage(cake.imagePublicId);
    }

    res.json({ message: "Cake deleted successfully.", id: cake._id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
