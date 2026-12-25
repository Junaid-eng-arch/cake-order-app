const formatDeliveryDisplay = (value) => {
  if (!value) return "Not specified";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const normalizePhone = (phone = "") => String(phone).replace(/\D/g, "");

const buildOrderWhatsAppUrl = (order, branch = null) => {
  const shopNumber = normalizePhone(
    branch?.whatsappNumber ||
      process.env.SHOP_WHATSAPP_NUMBER ||
      process.env.WHATSAPP_NUMBER ||
      "919656586984"
  );
  const shopName = process.env.SHOP_NAME || "Crumb & Bloom Bakery";
  const branchName = branch?.name || order.branchName || "";

  const lines = [
    `*New Cake Order — ${shopName}*`,
    branchName ? `*Branch:* ${branchName}` : null,
    `Order ID: *${order.orderId}*`,
    "",
    `*Cake:* ${order.cakeName}`,
    `*Flavour:* ${order.flavour}`,
    `*Unit / Weight:* ${order.unit}`,
    `*Quantity:* ${order.quantity}`,
    `*Total Price:* ₹${order.totalPrice.toLocaleString("en-IN")}`,
    "",
    order.cakeMessage ? `*Message on Cake:* "${order.cakeMessage}"` : null,
    `*Delivery / Pickup:* ${formatDeliveryDisplay(order.deliveryDate)}`,
    order.notes ? `*Notes:* ${order.notes}` : null,
    "",
    `*Customer:* ${order.customerName}`,
    `*Phone:* ${order.phone}`,
  ].filter((line) => line !== null);

  return `https://wa.me/${shopNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
};

module.exports = { buildOrderWhatsAppUrl, formatDeliveryDisplay, normalizePhone };
