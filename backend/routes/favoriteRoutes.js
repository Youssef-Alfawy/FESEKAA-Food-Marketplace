const express = require("express");
const mongoose = require("mongoose");
const Favorite = require("../models/Favorite");
const Restaurant = require("../models/Restaurant");
const Meal = require("../models/Meal");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

async function buildFavoritesPayload(userId) {
  const docs = await Favorite.find({ user: userId })
    .populate("restaurant")
    .populate({ path: "meal", populate: { path: "restaurant" } })
    .sort({ createdAt: -1 });

  const restaurantIds = [];
  const mealIds = [];
  const items = [];

  for (const doc of docs) {
    if (doc.itemType === "restaurant" && doc.restaurant) {
      restaurantIds.push(String(doc.restaurant._id));
      items.push(doc);
    } else if (doc.itemType === "meal" && doc.meal) {
      mealIds.push(String(doc.meal._id));
      items.push(doc);
    }
  }

  return {
    restaurants: [...new Set(restaurantIds)],
    meals: [...new Set(mealIds)],
    items,
  };
}

// GET /api/favorites
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const payload = await buildFavoritesPayload(req.user._id);
    return res.status(200).json({ ok: true, ...payload });
  } catch (error) {
    return next(error);
  }
});

// POST /api/favorites — add (or toggle if toggle=true) a restaurant or meal favorite
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { itemType, itemId, restaurantId, mealId, toggle = false, note = "" } = req.body || {};

    const resolvedType = itemType || (restaurantId ? "restaurant" : mealId ? "meal" : "");
    const resolvedId = itemId || restaurantId || mealId;

    if (!["restaurant", "meal"].includes(resolvedType)) {
      return res.status(400).json({
        ok: false,
        message: "itemType must be 'restaurant' or 'meal'.",
      });
    }
    if (!resolvedId || !mongoose.Types.ObjectId.isValid(resolvedId)) {
      return res.status(400).json({ ok: false, message: "Valid item ID is required." });
    }

    if (resolvedType === "restaurant") {
      const [rest, existing] = await Promise.all([
        Restaurant.findById(resolvedId),
        Favorite.findOne({
          user: req.user._id,
          itemType: "restaurant",
          restaurant: resolvedId,
        }),
      ]);
      if (!rest) {
        return res.status(404).json({ ok: false, message: "Restaurant not found." });
      }

      if (existing && toggle) {
        await Favorite.deleteOne({ _id: existing._id });
        const payload = await buildFavoritesPayload(req.user._id);
        return res.status(200).json({ ok: true, added: false, ...payload });
      }

      const fav =
        existing ||
        (await Favorite.create({
          user: req.user._id,
          itemType: "restaurant",
          restaurant: rest._id,
          note: String(note || "").trim(),
        }));

      const payload = await buildFavoritesPayload(req.user._id);
      return res.status(existing ? 200 : 201).json({
        ok: true,
        added: true,
        favorite: fav,
        ...payload,
      });
    }

    const [meal, existing] = await Promise.all([
      Meal.findById(resolvedId),
      Favorite.findOne({
        user: req.user._id,
        itemType: "meal",
        meal: resolvedId,
      }),
    ]);
    if (!meal) {
      return res.status(404).json({ ok: false, message: "Meal not found." });
    }

    if (existing && toggle) {
      await Favorite.deleteOne({ _id: existing._id });
      const payload = await buildFavoritesPayload(req.user._id);
      return res.status(200).json({ ok: true, added: false, ...payload });
    }

    const fav =
      existing ||
      (await Favorite.create({
        user: req.user._id,
        itemType: "meal",
        meal: meal._id,
        note: String(note || "").trim(),
      }));

    const payload = await buildFavoritesPayload(req.user._id);
    return res.status(existing ? 200 : 201).json({
      ok: true,
      added: true,
      favorite: fav,
      ...payload,
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/favorites/:id — supports favorite document _id OR target restaurant/meal _id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid favorite ID format." });
    }

    let fav = await Favorite.findById(id);
    if (fav) {
      if (String(fav.user) !== String(req.user._id)) {
        return res.status(403).json({
          ok: false,
          message: "Forbidden. You cannot delete another user's favorite.",
        });
      }
      await Favorite.deleteOne({ _id: fav._id });
    } else {
      const deleted = await Favorite.findOneAndDelete({
        user: req.user._id,
        $or: [{ restaurant: id }, { meal: id }],
      });
      if (!deleted) {
        return res.status(404).json({ ok: false, message: "Favorite record not found." });
      }
    }

    const payload = await buildFavoritesPayload(req.user._id);
    return res.status(200).json({ ok: true, added: false, ...payload });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
