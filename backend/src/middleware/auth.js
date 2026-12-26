const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token missing." });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: "Authorization token missing." });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "JWT_SECRET is not configured on server." });
    }

    const decoded = jwt.verify(token, secret);
    const admin = await Admin.findById(decoded.id)
      .select("-password")
      .populate("branch", "name slug whatsappNumber address isActive");

    if (!admin) {
      return res.status(401).json({ message: "Account no longer exists. Please log in again." });
    }

    const role = admin.role || "super_admin";
    const branchId = admin.branch?._id || null;
    const branchSlug = admin.branch?.slug || null;

    if (role === "shop_admin" && !branchId) {
      return res.status(403).json({
        message: "Your shop account is not assigned to any branch. Contact the owner.",
      });
    }

    const userContext = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role,
      branch: branchId,
      branchId,
      branchSlug,
      branchInfo: admin.branch
        ? {
            _id: admin.branch._id,
            id: admin.branch._id,
            name: admin.branch.name,
            slug: admin.branch.slug,
            whatsappNumber: admin.branch.whatsappNumber,
            address: admin.branch.address,
            isActive: admin.branch.isActive,
          }
        : null,
    };

    req.user = userContext;
    req.admin = userContext;
    next();
  } catch (_err) {
    return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
  }
};

const requireSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required." });
  }
  if (req.user.role !== "super_admin") {
    return res.status(403).json({
      message: "Forbidden: Super Admin access is required for this action.",
    });
  }
  next();
};

module.exports = { protect, requireSuperAdmin };
