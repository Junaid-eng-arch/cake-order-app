const express = require("express");
const Cake = require("../models/Cake");
const Order = require("../models/Order");
const Branch = require("../models/Branch");
const { protect } = require("../middleware/auth");
const { generateOrderId } = require("../utils/orderId");
const { buildOrderWhatsAppUrl } = require("../utils/whatsapp");

const router = express.Router();

const ORDER_STATUSES = ["Pending", "Confirmed", "Delivered", "Cancelled"];
const PAYMENT_STATUSES = ["Pending", "Advance Paid", "Received"];

const isTodayDateString = (dateStr) => {
  if (!dateStr) return false;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const todayPrefix = `${y}-${m}-${d}`;
  if (dateStr.startsWith(todayPrefix)) return true;

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;
  return (
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate()
  );
};

// POST /api/orders (Public)
router.post("/", async (req, res, next) => {
  try {
    const {
      cakeId,
      flavour,
      unit,
      quantity,
      customerName,
      phone,
      cakeMessage = "",
      deliveryDate,
      notes = "",
      branchSlug = "",
    } = req.body;

    if (!cakeId || !flavour || !unit || !customerName || !phone || !deliveryDate) {
      return res.status(400).json({
        message: "Cake, flavour, unit, customer name, phone, and delivery date are required.",
      });
    }

    const cleanPhone = String(phone).replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return res.status(400).json({ message: "Please enter a valid 10-digit phone number." });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
      return res.status(400).json({ message: "Quantity must be a whole number between 1 and 100." });
    }

    // Security: Always fetch cake and calculate totalPrice server-side
    const cake = await Cake.findById(cakeId);
    if (!cake) {
      return res.status(404).json({ message: "Selected cake was not found." });
    }
    if (!cake.inStock) {
      return res.status(400).json({ message: "Sorry, this cake is currently out of stock." });
    }

    const selectedPricing = cake.pricing.find(
      (p) => p.unit.toLowerCase() === String(unit).trim().toLowerCase()
    );
    if (!selectedPricing) {
      return res.status(400).json({ message: "Selected unit/weight is not available for this cake." });
    }

    const selectedFlavour = cake.flavours.find(
      (f) => f.toLowerCase() === String(flavour).trim().toLowerCase()
    );
    if (!selectedFlavour) {
      return res.status(400).json({ message: "Selected flavour is not available for this cake." });
    }

    // Optional branch lookup by slug
    let branchDoc = null;
    const normalizedBranchSlug = String(branchSlug || "").trim().toLowerCase();
    if (normalizedBranchSlug) {
      branchDoc = await Branch.findOne({ slug: normalizedBranchSlug, isActive: true });
      if (!branchDoc) {
        return res.status(404).json({
          message: `Branch "${normalizedBranchSlug}" was not found or is currently inactive.`,
        });
      }
    }

    const totalPrice = selectedPricing.price * qty;
    const orderId = await generateOrderId();

    const order = await Order.create({
      orderId,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      cakeId: cake._id,
      branch: branchDoc?._id || null,
      branchSlug: branchDoc?.slug || "",
      branchName: branchDoc?.name || "",
      cakeName: cake.name,
      flavour: selectedFlavour,
      unit: selectedPricing.unit,
      quantity: qty,
      totalPrice,
      cakeMessage: String(cakeMessage || "").trim().slice(0, 120),
      deliveryDate: String(deliveryDate).trim(),
      notes: String(notes || "").trim().slice(0, 400),
    });

    const whatsappUrl = buildOrderWhatsAppUrl(order, branchDoc);

    res.status(201).json({
      order,
      whatsappUrl,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (Protected — strictly scoped for shop_admin)
router.get("/", protect, async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, date, search, branch } = req.query;
    const filter = {};

    if (req.user.role === "shop_admin") {
      // Strictly ignore any ?branch= query param and force tenant isolation
      filter.branch = req.user.branch;
    } else if (branch && String(branch).trim() && branch !== "All") {
      filter.branchSlug = String(branch).trim().toLowerCase();
    }

    if (orderStatus && ORDER_STATUSES.includes(orderStatus)) {
      filter.orderStatus = orderStatus;
    }

    if (paymentStatus && PAYMENT_STATUSES.includes(paymentStatus)) {
      filter.paymentStatus = paymentStatus;
    }

    if (search && String(search).trim()) {
      const safe = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safe, "i");
      filter.$or = [
        { orderId: regex },
        { customerName: regex },
        { phone: regex },
        { cakeName: regex },
        { flavour: regex },
      ];
    }

    let orders = await Order.find(filter)
      .populate("branch", "name slug whatsappNumber")
      .sort({ createdAt: -1 });

    if (date === "today") {
      orders = orders.filter((order) => isTodayDateString(order.deliveryDate));
    }

    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id (Protected — strictly scoped for shop_admin)
router.get("/:id", protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "branch",
      "name slug whatsappNumber"
    );
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    if (req.user.role === "shop_admin") {
      const orderBranchId = order.branch?._id?.toString() || order.branch?.toString() || "";
      if (!orderBranchId || orderBranchId !== req.user.branch.toString()) {
        return res.status(403).json({
          message: "Forbidden: You can only view orders for your own shop.",
        });
      }
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status (Protected — strictly scoped for shop_admin)
router.patch("/:id/status", protect, async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const updates = {};

    if (orderStatus !== undefined) {
      if (!ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({ message: `Invalid orderStatus: ${orderStatus}` });
      }
      updates.orderStatus = orderStatus;
    }

    if (paymentStatus !== undefined) {
      if (!PAYMENT_STATUSES.includes(paymentStatus)) {
        return res.status(400).json({ message: `Invalid paymentStatus: ${paymentStatus}` });
      }
      updates.paymentStatus = paymentStatus;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide orderStatus and/or paymentStatus to update." });
    }

    const existingOrder = await Order.findById(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({ message: "Order not found." });
    }

    if (req.user.role === "shop_admin") {
      if (
        !existingOrder.branch ||
        existingOrder.branch.toString() !== req.user.branch.toString()
      ) {
        return res.status(403).json({
          message: "Forbidden: You can only update orders belonging to your own shop.",
        });
      }
    }

    Object.assign(existingOrder, updates);
    await existingOrder.save();

    const populated = await Order.findById(existingOrder._id).populate(
      "branch",
      "name slug whatsappNumber"
    );

    res.json(populated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
