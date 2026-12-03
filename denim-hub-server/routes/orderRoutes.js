const express = require("express");
const { isObjectIdOrHexString } = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Products");
const { protect, admin } = require("../middleware/authMiddleware");
const { calculateCartTotals, getPromoPercentage } = require("../utils/orderPricing.mjs");
const { orderStatuses, paymentMethod } = require("../utils/orderRules.mjs");

const router = express.Router();
const latestFirst = { createdAt: -1, _id: -1 };
const shippingFields = {
  customerName: ["a customer name", 120],
  phone: ["a phone number", 40],
  shippingAddress: ["a shipping address", 500],
  city: ["a city", 120],
};

function requireJson(req, res, next) {
  if (!req.is("application/json")) {
    return res.status(415).json({ message: "Send order changes as JSON." });
  }
  next();
}

function hasSize(product, size) {
  if (product.waistSizes?.length && product.lengths?.length) {
    const [waist, length, extra] = size.split("/");
    return extra === undefined && product.waistSizes.includes(waist) && product.lengths.includes(length);
  }
  return product.sizes?.includes(size);
}

router.post("/", protect, requireJson, async (req, res) => {
  const { items, promoCode, expectedTotal, requestId } = req.body ?? {};
  const user = req.user._id;
  const shippingDetails = {};
  for (const [field, [label, limit]] of Object.entries(shippingFields)) {
    const value = req.body?.[field];
    if (typeof value !== "string" || !value.trim() || value.trim().length > limit) {
      return res.status(400).json({ message: `Enter ${label} of up to ${limit} characters.` });
    }
    shippingDetails[field] = value.trim();
  }

  if (requestId !== undefined && (typeof requestId !== "string" || !/^[\w-]{1,64}$/.test(requestId))) {
    return res.status(400).json({ message: "Invalid order request ID." });
  }
  if (req.body.paymentMethod !== undefined && req.body.paymentMethod !== paymentMethod) {
    return res.status(400).json({ message: "Orders use Cash on Delivery." });
  }
  const requestFilter = requestId ? { user, requestId } : null;
  if (requestFilter) {
    const existing = await Order.findOne(requestFilter);
    if (existing) return res.status(200).json(existing);
  }

  if (!Array.isArray(items) || !items.length || items.length > 100) {
    return res.status(400).json({ message: "An order must contain between 1 and 100 items." });
  }
  if (items.some((item) =>
    typeof item?.productId !== "string" || !isObjectIdOrHexString(item.productId) ||
    typeof item.size !== "string" || !item.size.trim() || item.size.length > 64 ||
    !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 999
  )) {
    return res.status(400).json({ message: "Each item needs a product, size, and a quantity from 1 to 999." });
  }

  const code = typeof promoCode === "string" ? promoCode.trim().toUpperCase() : "";
  if (promoCode != null && (typeof promoCode !== "string" || (code && !getPromoPercentage(code)))) {
    return res.status(400).json({ message: "The promo code is invalid." });
  }
  if (expectedTotal !== undefined && (!Number.isFinite(expectedTotal) || expectedTotal < 0)) {
    return res.status(400).json({ message: "Invalid checkout total." });
  }

  const products = await Product.find({ _id: { $in: items.map((item) => item.productId) } })
    .select("name price sizes waistSizes lengths").lean();
  const productsById = new Map(products.map((product) => [String(product._id), product]));
  const orderItems = [];
  for (const { productId, quantity, size: rawSize } of items) {
    const product = productsById.get(productId.toLowerCase());
    const size = rawSize.trim();
    if (!product || !Number.isFinite(product.price) || product.price < 0) {
      return res.status(409).json({ message: "A cart item is no longer available. Review your cart and try again." });
    }
    if (!hasSize(product, size)) {
      return res.status(409).json({ message: `Size ${size} is no longer listed for ${product.name}.` });
    }
    orderItems.push({ product: product._id, name: product.name, size, quantity, price: product.price });
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totals = calculateCartTotals(subtotal, code);
  if (expectedTotal !== undefined && expectedTotal.toFixed(2) !== totals.total.toFixed(2)) {
    return res.status(409).json({
      message: "Your cart total has changed. Remove and re-add the affected products to review the current prices.",
    });
  }

  try {
    const order = await Order.create({
      user, ...shippingDetails, items: orderItems, subtotal, ...totals,
      promoCode: code || undefined, requestId,
    });
    return res.status(201).json(order);
  } catch (error) {
    if (error.code === 11000 && requestFilter) {
      const existing = await Order.findOne(requestFilter);
      if (existing) return res.status(200).json(existing);
    }
    throw error;
  }
});

router.get("/myorders", protect, async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort(latestFirst));
});

router.get("/", protect, admin, async (req, res) => {
  res.json(await Order.find().sort(latestFirst));
});

router.patch("/:id/status", protect, admin, requireJson, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body ?? {};
  if (!isObjectIdOrHexString(id) || !orderStatuses.includes(status)) {
    return res.status(400).json({ message: "Provide a valid order ID and status." });
  }
  const order = await Order.findByIdAndUpdate(id, { $set: { status } }, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!order) return res.status(404).json({ message: "Order not found." });
  res.json(order);
});

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error("Order request failed:", error.message);
  res.status(500).json({ message: "The order request could not be completed. Please try again." });
});

module.exports = router;
