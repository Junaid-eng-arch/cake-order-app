const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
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
    req.admin = decoded;
    next();
  } catch (_err) {
    return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
  }
};

module.exports = { protect };
