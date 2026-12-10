const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Meal = require("../models/Meal");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();
const FIXED_DELIVERY_FEE = 25;
const MIN_ITEM_QTY = 1;
const MAX_ITEM_QTY = 20;

function formatCartResponse(cartDoc) {
  const rawItems = Array.isArray(cartDoc?.items) ? cartDoc.items : [];
  const validItems = [];
  const groupMap = new Map();

  for (const entry of rawItems) {
    const meal = entry.meal;
    const restaurant = entry.restaurant || meal?.restaurant;
    if (!meal || !restaurant) continue;

    const mealId = String(meal._id);
    const restaurantId = String(restaurant._id);
    const unitPrice = Math.max(0, Number(meal.price) || 0);
    const quantity = Math.max(MIN_ITEM_QTY, Math.min(MAX_ITEM_QTY, Math.floor(Number(entry.quantity) || 1)));
    const lineSubtotal = unitPrice * quantity;
    const available = Boolean(meal.available && restaurant.orderable);

    const line = {
      offerId: mealId,
      mealId,
      restaurantId,
      mealName: meal.name,
      mealImage: meal.image,
      restaurantName: restaurant.name,
      restaurantLogo: restaurant.logo,
      restaurantArea: restaurant.area || "Alexandria",
      unitPrice,
      quantity,
      lineSubtotal,
      available,
    };
    validItems.push(line);

    if (!groupMap.has(restaurantId)) {
      const deliveryFee = Number.isFinite(Number(restaurant.deliveryFee))
        ? Number(restaurant.deliveryFee)
        : FIXED_DELIVERY_FEE;
      groupMap.set(restaurantId, {
        restaurantId,
        restaurantName: restaurant.name,
        restaurantLogo: restaurant.logo,
        restaurantArea: restaurant.area || "Alexandria",
        orderable: Boolean(restaurant.orderable),
        items: [],
        itemsSubtotal: 0,
        deliveryFee,
        orderTotal: 0,
        totalItemCount: 0,
      });
    }

    const group = groupMap.get(restaurantId);
    group.items.push(line);
    group.itemsSubtotal += lineSubtotal;
    group.totalItemCount += quantity;
    group.orderTotal = group.itemsSubtotal + group.deliveryFee;
  }

  const groups = Array.from(groupMap.values());
  const itemsSubtotal = groups.reduce((sum, g) => sum + g.itemsSubtotal, 0);
  const deliveryFee = groups.reduce((sum, g) => sum + g.deliveryFee, 0);
  const finalTotal = groups.reduce((sum, g) => sum + g.orderTotal, 0);
  const totalItemCount = groups.reduce((sum, g) => sum + g.totalItemCount, 0);

  return {
    items: validItems,
    groups,
    totals: {
      groupCount: groups.length,
      itemsSubtotal,
      deliveryFee,
      finalTotal,
      totalItemCount,
    },
  };
}

async function getPopulatedCart(userId) {
  let cart = await Cart.findOne({ user: userId })
    .populate({
      path: "items.meal",
      populate: { path: "restaurant" },
    })
    .populate("items.restaurant");

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

// GET /api/cart
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const cart = await getPopulatedCart(req.user._id);
    return res.status(200).json({ ok: true, ...formatCartResponse(cart) });
  } catch (error) {
    return next(error);
  }
});

// POST /api/cart — add meal or increment quantity
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { mealId, offerId, quantity = 1 } = req.body || {};
    const targetMealId = mealId || offerId;

    if (!targetMealId || !mongoose.Types.ObjectId.isValid(targetMealId)) {
      return res.status(400).json({ ok: false, message: "Valid meal ID is required." });
    }

    const meal = await Meal.findById(targetMealId).populate("restaurant");
    if (!meal || !meal.restaurant) {
      return res.status(404).json({ ok: false, message: "Meal offer not found." });
    }

    if (!meal.available || !meal.restaurant.orderable) {
      return res.status(400).json({
        ok: false,
        code: "UNAVAILABLE",
        message: `${meal.restaurant.name} is currently not accepting orders for this item.`,
      });
    }

    const safeQty = Math.max(
      MIN_ITEM_QTY,
      Math.min(MAX_ITEM_QTY, Math.floor(Number(quantity) || 1)),
    );

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const idx = cart.items.findIndex((i) => String(i.meal) === String(meal._id));
    if (idx >= 0) {
      cart.items[idx].quantity = Math.min(MAX_ITEM_QTY, cart.items[idx].quantity + safeQty);
    } else {
      cart.items.push({
        meal: meal._id,
        restaurant: meal.restaurant._id,
        quantity: safeQty,
      });
    }

    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    return res.status(200).json({
      ok: true,
      ...formatCartResponse(populated),
      addedMeal: {
        id: String(meal._id),
        name: meal.name,
        restaurantName: meal.restaurant.name,
        restaurantLogo: meal.restaurant.logo,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// PUT /api/cart/:mealId — set exact quantity
router.put("/:mealId", requireAuth, async (req, res, next) => {
  try {
    const { mealId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(mealId)) {
      return res.status(400).json({ ok: false, message: "Invalid meal ID." });
    }

    const qty = Math.floor(Number(req.body?.quantity));
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ ok: false, message: "Cart not found." });
    }

    if (!Number.isFinite(qty) || qty < MIN_ITEM_QTY) {
      cart.items = cart.items.filter((i) => String(i.meal) !== mealId);
    } else {
      const bounded = Math.min(MAX_ITEM_QTY, qty);
      cart.items = cart.items.map((i) =>
        String(i.meal) === mealId ? { ...i.toObject(), quantity: bounded } : i,
      );
    }

    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    return res.status(200).json({ ok: true, ...formatCartResponse(populated) });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/cart/restaurant/:restaurantId — remove all items from one restaurant
router.delete("/restaurant/:restaurantId", requireAuth, async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return res.status(400).json({ ok: false, message: "Invalid restaurant ID." });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = cart.items.filter((i) => String(i.restaurant) !== restaurantId);
      await cart.save();
    }

    const populated = await getPopulatedCart(req.user._id);
    return res.status(200).json({ ok: true, ...formatCartResponse(populated) });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/cart/:mealId — remove single meal item
router.delete("/:mealId", requireAuth, async (req, res, next) => {
  try {
    const { mealId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(mealId)) {
      return res.status(400).json({ ok: false, message: "Invalid meal ID." });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = cart.items.filter((i) => String(i.meal) !== mealId);
      await cart.save();
    }

    const populated = await getPopulatedCart(req.user._id);
    return res.status(200).json({ ok: true, ...formatCartResponse(populated) });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/cart — clear entire cart
router.delete("/", requireAuth, async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { upsert: true },
    );
    return res.status(200).json({
      ok: true,
      items: [],
      groups: [],
      totals: {
        groupCount: 0,
        itemsSubtotal: 0,
        deliveryFee: 0,
        finalTotal: 0,
        totalItemCount: 0,
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
