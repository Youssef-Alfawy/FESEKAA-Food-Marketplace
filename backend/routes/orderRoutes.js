const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Meal = require("../models/Meal");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { requireAuth } = require("../middleware/authMiddleware");
const {
  validatePersonName,
  validateEgyptianPhone,
  validateNumericAddressField,
} = require("../utils/validators");

const router = express.Router();
const FIXED_DELIVERY_FEE = 25;

const ORDER_STATUS_SEQUENCE = [
  { key: "Order Placed", label: "Order Placed", delayMs: 0, tone: "info", message: "Your order has been received and recorded." },
  { key: "Preparing", label: "Preparing", delayMs: 15000, tone: "warning", message: "The restaurant is preparing your order." },
  { key: "On the Way", label: "On the Way", delayMs: 75000, tone: "accent", message: "Your order has left the restaurant and is on its way." },
  { key: "Delivered", label: "Delivered", delayMs: 135000, tone: "success", message: "Your order has arrived. Enjoy your meal." },
];

async function syncElapsedOrdersForUser(userId) {
  const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
  if (!orders.length) return orders;

  const nowMs = Date.now();
  for (const order of orders) {
    const createdMs = new Date(order.createdAt).getTime();
    if (!Number.isFinite(createdMs)) continue;
    const elapsedMs = Math.max(0, nowMs - createdMs);

    let targetIdx = 0;
    for (let i = 0; i < ORDER_STATUS_SEQUENCE.length; i += 1) {
      if (elapsedMs >= ORDER_STATUS_SEQUENCE[i].delayMs) {
        targetIdx = i;
      }
    }

    const currentIdx = Math.max(
      0,
      ORDER_STATUS_SEQUENCE.findIndex((s) => s.key === order.status),
    );

    if (targetIdx > currentIdx) {
      // Create notifications for any intermediate/final stages reached
      for (let idx = currentIdx + 1; idx <= targetIdx; idx += 1) {
        const step = ORDER_STATUS_SEQUENCE[idx];
        const firstMeal = order.items?.[0]?.mealName || "";
        const eventKey = `order:${String(order._id)}:status:${step.key}`;
        await Notification.findOneAndUpdate(
          { user: userId, eventKey },
          {
            $setOnInsert: {
              user: userId,
              order: order._id,
              orderNumber: order.orderNumber,
              restaurant: order.restaurant,
              restaurantName: order.restaurantName,
              restaurantLogo: order.restaurantLogo,
              title: step.label,
              message: `${order.orderNumber} · ${order.restaurantName}${firstMeal ? ` (${firstMeal})` : ""} — ${step.message}`,
              tone: step.tone,
              statusKey: step.key,
              eventKey,
              read: false,
            },
          },
          { upsert: true, new: true },
        );
      }

      order.status = ORDER_STATUS_SEQUENCE[targetIdx].key;
      await order.save();
    }
  }

  return Order.find({ user: userId }).sort({ createdAt: -1 });
}

// GET /api/orders
router.get("/", requireAuth, async (req, res, next) => {
  try {
    let orders;
    if (req.user.role === "admin" && req.query.all === "true") {
      orders = await Order.find({}).sort({ createdAt: -1 });
    } else {
      orders = await syncElapsedOrdersForUser(req.user._id);
    }

    return res.status(200).json({
      ok: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/orders/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid order ID format." });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ ok: false, message: "Order not found." });
    }

    if (String(order.user) !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({
        ok: false,
        message: "Forbidden. You can only view your own orders.",
      });
    }

    return res.status(200).json({ ok: true, order });
  } catch (error) {
    return next(error);
  }
});

// POST /api/orders — creates independent restaurant orders from user's MongoDB Cart (or validated items)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const {
      fullName,
      phone,
      city,
      area,
      street,
      building,
      floor = "",
      apartment = "",
      notes = "",
    } = req.body || {};

    const nameCheck = validatePersonName(fullName);
    if (!nameCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "fullName",
        message: "Recipient full name is required (at least 3 letters, letters only).",
      });
    }

    const phoneCheck = validateEgyptianPhone(phone);
    if (!phoneCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "phone",
        message: "Enter a valid Egyptian mobile number.",
      });
    }

    const cleanCity = String(city ?? "").trim();
    const cleanArea = String(area ?? "").trim();
    const cleanStreet = String(street ?? "").trim();
    if (!cleanCity || !cleanArea || !cleanStreet) {
      return res.status(400).json({
        ok: false,
        message: "City, area, and street address are required.",
      });
    }

    const buildingCheck = validateNumericAddressField(building, { required: true, allowZero: false });
    if (!buildingCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "building",
        message: "Building number is required and must be digits only.",
      });
    }

    const floorCheck = validateNumericAddressField(floor, { required: false, allowZero: true });
    if (!floorCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "floor",
        message: "Floor number must contain digits only.",
      });
    }

    const aptCheck = validateNumericAddressField(apartment, { required: false, allowZero: false });
    if (!aptCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "apartment",
        message: "Apartment number must contain digits only.",
      });
    }

    // Checkout is driven only by the authenticated user's persistent MongoDB cart.
    // Client-provided items are intentionally ignored so a stale/different browser
    // state can never create an order that does not match the saved cart.
    const cart = await Cart.findOne({ user: req.user._id }).lean();
    const lineSource = Array.isArray(cart?.items)
      ? cart.items.map((item) => ({
          mealId: String(item.meal || ""),
          quantity: Number(item.quantity) || 1,
        })).filter((item) => item.mealId)
      : [];

    if (!lineSource.length) {
      return res.status(400).json({
        ok: false,
        message: "Your cart is empty. Add available meals before placing an order.",
      });
    }

    const groupMap = new Map();
    for (const line of lineSource) {
      if (!mongoose.Types.ObjectId.isValid(line.mealId)) {
        return res.status(400).json({ ok: false, message: "Invalid meal reference in cart." });
      }
      const meal = await Meal.findById(line.mealId).populate("restaurant");
      if (!meal || !meal.restaurant) {
        return res.status(404).json({ ok: false, message: "One of the meals in your cart no longer exists." });
      }
      if (!meal.available || !meal.restaurant.orderable) {
        return res.status(400).json({
          ok: false,
          message: `"${meal.name}" from ${meal.restaurant.name} is currently unavailable.`,
        });
      }

      const qty = Math.max(1, Math.min(20, Math.floor(Number(line.quantity) || 1)));
      const restId = String(meal.restaurant._id);
      const unitPrice = Number(meal.price);
      const lineSubtotal = unitPrice * qty;

      if (!groupMap.has(restId)) {
        const deliveryFee = Number.isFinite(Number(meal.restaurant.deliveryFee))
          ? Number(meal.restaurant.deliveryFee)
          : FIXED_DELIVERY_FEE;
        groupMap.set(restId, {
          restaurant: meal.restaurant,
          items: [],
          itemsSubtotal: 0,
          deliveryFee,
          totalItemCount: 0,
        });
      }

      const grp = groupMap.get(restId);
      grp.items.push({
        meal: meal._id,
        mealName: meal.name,
        mealImage: meal.image,
        unitPrice,
        quantity: qty,
        lineSubtotal,
      });
      grp.itemsSubtotal += lineSubtotal;
      grp.totalItemCount += qty;
    }

    const formattedAddress = [
      `${cleanStreet}, Bldg ${buildingCheck.normalized}`,
      floorCheck.normalized ? `Floor ${floorCheck.normalized}` : "",
      aptCheck.normalized ? `Apt ${aptCheck.normalized}` : "",
      cleanArea,
      cleanCity,
    ]
      .filter(Boolean)
      .join(", ");

    // Determine next sequential order number
    const latestOrder = await Order.findOne({}).sort({ createdAt: -1 }).select("orderNumber").lean();
    const lastMatch = String(latestOrder?.orderNumber || "").match(/^FSK-(\d+)$/);
    let nextSeq = lastMatch ? Math.max(1000, Number(lastMatch[1])) : 1000;

    const createdOrders = [];
    for (const grp of groupMap.values()) {
      nextSeq += 1;
      const orderNumber = `FSK-${nextSeq}`;
      const totalPrice = grp.itemsSubtotal + grp.deliveryFee;

      const orderDoc = await Order.create({
        orderNumber,
        user: req.user._id,
        restaurant: grp.restaurant._id,
        restaurantName: grp.restaurant.name,
        restaurantArea: grp.restaurant.area || "Alexandria",
        restaurantLogo: grp.restaurant.logo || "",
        items: grp.items,
        itemsSubtotal: grp.itemsSubtotal,
        deliveryFee: grp.deliveryFee,
        totalPrice,
        totalItemCount: grp.totalItemCount,
        customerName: nameCheck.cleaned,
        customerPhone: phoneCheck.normalized,
        deliveryDetails: {
          city: cleanCity,
          area: cleanArea,
          street: cleanStreet,
          building: buildingCheck.normalized,
          floor: floorCheck.normalized,
          apartment: aptCheck.normalized,
        },
        deliveryAddress: formattedAddress,
        notes: String(notes ?? "").trim(),
        paymentMethod: "Cash on Delivery",
        status: "Order Placed",
      });

      const placedStep = ORDER_STATUS_SEQUENCE[0];
      await Notification.findOneAndUpdate(
        { user: req.user._id, eventKey: `order:${String(orderDoc._id)}:status:${placedStep.key}` },
        {
          $setOnInsert: {
            user: req.user._id,
            order: orderDoc._id,
            orderNumber: orderDoc.orderNumber,
            restaurant: grp.restaurant._id,
            restaurantName: grp.restaurant.name,
            restaurantLogo: grp.restaurant.logo || "",
            title: placedStep.label,
            message: `${orderDoc.orderNumber} · ${grp.restaurant.name} — ${placedStep.message}`,
            tone: placedStep.tone,
            statusKey: placedStep.key,
            eventKey: `order:${String(orderDoc._id)}:status:${placedStep.key}`,
            read: false,
          },
        },
        { upsert: true },
      );

      createdOrders.push(orderDoc);
    }

    // Save checkout address to user profile and clear cart in MongoDB
    await Promise.all([
      User.findByIdAndUpdate(req.user._id, {
        $set: {
          address: {
            fullName: nameCheck.cleaned,
            phone: phoneCheck.normalized,
            city: cleanCity,
            area: cleanArea,
            street: cleanStreet,
            building: buildingCheck.normalized,
            floor: floorCheck.normalized,
            apartment: aptCheck.normalized,
          },
        },
      }),
      Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } }),
    ]);

    const overallTotal = createdOrders.reduce((sum, o) => sum + o.totalPrice, 0);

    return res.status(201).json({
      ok: true,
      orders: createdOrders,
      overallTotal,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, message: error.message });
    }
    return next(error);
  }
});

// PUT /api/orders/:id
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid order ID format." });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ ok: false, message: "Order not found." });
    }

    if (String(order.user) !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({
        ok: false,
        message: "Forbidden. You can only modify your own orders.",
      });
    }

    const { status, notes } = req.body || {};
    const validStatuses = new Set(["Order Placed", "Preparing", "On the Way", "Delivered"]);

    if (status !== undefined) {
      if (req.user.role !== "admin") {
        return res.status(403).json({
          ok: false,
          message: "Forbidden. Only administrators may update order status.",
        });
      }
      if (!validStatuses.has(status)) {
        return res.status(400).json({
          ok: false,
          message: "Invalid status value. Allowed: Order Placed, Preparing, On the Way, Delivered.",
        });
      }
      order.status = status;
    }

    if (notes !== undefined) {
      order.notes = String(notes).trim();
    }

    await order.save();
    return res.status(200).json({ ok: true, order });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
