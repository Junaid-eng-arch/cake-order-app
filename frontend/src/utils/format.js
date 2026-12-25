export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN")}`;
};

export const getStartingPrice = (pricing = []) => {
  if (!Array.isArray(pricing) || pricing.length === 0) return 0;
  return Math.min(...pricing.map((p) => Number(p.price) || 0));
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const formatShortDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const getDefaultDeliveryDateTime = () => {
  const d = new Date();
  d.setHours(d.getHours() + 4);
  d.setMinutes(0, 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export const getMinDeliveryDateTime = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export const buildCustomerReplyWhatsAppUrl = (order, shopName = "Crumb & Bloom") => {
  const digits = String(order.phone || "").replace(/\D/g, "");
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hi ${order.customerName}! Regarding your ${shopName} order *${order.orderId}* (${order.cakeName} - ${order.flavour}, ${order.unit}): Status is currently *${order.orderStatus}*. Thank you for ordering with us!`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};

export const isTodayDate = (value) => {
  if (!value) return false;
  const now = new Date();
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

export const getOptimizedImageUrl = (url, width = 600) => {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  const marker = "/upload/";
  const idx = url.indexOf(marker);
  const after = url.slice(idx + marker.length);
  if (/^(?:[a-z_]+_[^/,]+,?)+[\/]/i.test(after) && after.includes("f_auto")) {
    return url;
  }
  return `${url.slice(0, idx + marker.length)}f_auto,q_auto,c_limit,w_${width}/${after}`;
};

export const getResponsiveImageSrcSet = (url, widths = [320, 480, 640]) => {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return undefined;
  }
  const marker = "/upload/";
  const idx = url.indexOf(marker);
  const after = url.slice(idx + marker.length);
  if (/^(?:[a-z_]+_[^/,]+,?)+[\/]/i.test(after) && after.includes("f_auto")) {
    return undefined;
  }
  return widths
    .map((w) => `${getOptimizedImageUrl(url, w)} ${w}w`)
    .join(", ");
};
