const Counter = require("../models/Counter");

const generateOrderId = async () => {
  const counter = await Counter.findByIdAndUpdate(
    "orderId",
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  // Guaranteed unique and atomic: first order gets 1000 + 1 = CK-1001
  return `CK-${1000 + counter.seq}`;
};

module.exports = { generateOrderId };
