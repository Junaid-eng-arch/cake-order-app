const express = require("express");
const Order = require("../models/Order");
const Cake = require("../models/Cake");
const Branch = require("../models/Branch");
const { protect } = require("../middleware/auth");

const router = express.Router();

const getStartOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const getStartOfWeek = () => {
  const d = new Date();
  const day = d.getDay(); // 0 = Sunday
  const diff = day === 0 ? 6 : day - 1; // Monday start
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const isTodayDelivery = (dateStr) => {
  if (!dateStr) return false;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  if (dateStr.startsWith(`${y}-${m}-${d}`)) return true;

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;
  return (
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate()
  );
};

// GET /api/dashboard/stats?range=today|week|all&branch=slug
router.get("/stats", protect, async (req, res, next) => {
  try {
    const startToday = getStartOfToday();
    const startWeek = getStartOfWeek();
    const branchParam = String(req.query.branch || "").trim().toLowerCase();
    const isShopAdmin = req.user.role === "shop_admin";
    const orderFilter = isShopAdmin
      ? { branch: req.user.branch }
      : branchParam && branchParam !== "all"
      ? { branchSlug: branchParam }
      : {};

    const [allOrders, totalCakes, inStockCakes, totalBranches, activeBranches] =
      await Promise.all([
        Order.find(orderFilter).sort({ createdAt: -1 }).lean(),
        Cake.countDocuments(),
        Cake.countDocuments({ inStock: true }),
        Branch.countDocuments(),
        Branch.countDocuments({ isActive: true }),
      ]);

    const todayOrdersCount = allOrders.filter((o) => new Date(o.createdAt) >= startToday).length;
    const weekOrdersCount = allOrders.filter((o) => new Date(o.createdAt) >= startWeek).length;

    const pendingOrders = allOrders.filter((o) => o.orderStatus === "Pending").length;
    const confirmedOrders = allOrders.filter((o) => o.orderStatus === "Confirmed").length;
    const deliveredOrders = allOrders.filter((o) => o.orderStatus === "Delivered").length;
    const cancelledOrders = allOrders.filter((o) => o.orderStatus === "Cancelled").length;

    const paidOrders = allOrders.filter((o) => o.paymentStatus === "Received");
    const advancePaidOrders = allOrders.filter((o) => o.paymentStatus === "Advance Paid");
    const totalRevenue = paidOrders.reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);

    const todayDeliveries = allOrders.filter(
      (o) => isTodayDelivery(o.deliveryDate) && o.orderStatus !== "Cancelled"
    );

    const range = req.query.range || "all";
    let rangeOrders = allOrders;
    if (range === "today") {
      rangeOrders = allOrders.filter((o) => new Date(o.createdAt) >= startToday);
    } else if (range === "week") {
      rangeOrders = allOrders.filter((o) => new Date(o.createdAt) >= startWeek);
    }

    res.json({
      range,
      totalOrders: allOrders.length,
      rangeOrdersCount: rangeOrders.length,
      breakdown: {
        today: todayOrdersCount,
        week: weekOrdersCount,
        all: allOrders.length,
      },
      pendingOrders,
      confirmedOrders,
      deliveredOrders,
      cancelledOrders,
      paymentReceivedCount: paidOrders.length,
      advancePaidCount: advancePaidOrders.length,
      totalRevenue,
      totalCakes,
      inStockCakes,
      totalBranches: isShopAdmin ? 1 : totalBranches,
      activeBranches: isShopAdmin ? 1 : activeBranches,
      scopedBranch: isShopAdmin ? req.user.branchInfo : null,
      todayDeliveriesCount: todayDeliveries.length,
      todayDeliveries: todayDeliveries.slice(0, 8),
      recentOrders: allOrders.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
