const express = require("express");
const mongoose = require("mongoose");
const Restaurant = require("../models/Restaurant");
const Meal = require("../models/Meal");
const Review = require("../models/Review");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { escapeRegex } = require("../utils/validators");

const router = express.Router();

// GET /api/restaurants — supports ?cuisine=, ?category=, ?area=, ?search=, ?orderable=, ?sort=
router.get("/", async (req, res, next) => {
  try {
    const { cuisine, category, area, search, orderable, sort } = req.query;
    const filter = {};

    if (cuisine && cuisine !== "All") {
      filter.cuisine = { $regex: new RegExp(escapeRegex(String(cuisine).trim()), "i") };
    }
    if (area && area !== "All") {
      filter.area = { $regex: new RegExp(escapeRegex(String(area).trim()), "i") };
    }
    if (orderable === "true" || orderable === "false") {
      filter.orderable = orderable === "true";
    }

    let restaurants = await Restaurant.find(filter).sort({ createdAt: 1 });

    // Category filter matches either restaurant cuisine or any meal belonging to that restaurant
    if (category && category !== "All") {
      const catRegex = new RegExp(`^${escapeRegex(String(category).trim())}$`, "i");
      const matchingMeals = await Meal.find({
        $or: [{ category: catRegex }, { categories: catRegex }],
      })
        .select("restaurant")
        .lean();

      const matchingRestIds = new Set(matchingMeals.map((m) => String(m.restaurant)));
      restaurants = restaurants.filter(
        (r) => matchingRestIds.has(String(r._id)) || catRegex.test(r.cuisine),
      );
    }

    if (search && String(search).trim()) {
      const qRaw = String(search).trim();
      const q = qRaw.toLowerCase();
      const qEscaped = escapeRegex(qRaw);
      const matchingMeals = await Meal.find({
        $or: [
          { name: { $regex: qEscaped, $options: "i" } },
          { category: { $regex: qEscaped, $options: "i" } },
          { categories: { $regex: qEscaped, $options: "i" } },
        ],
      })
        .select("restaurant")
        .lean();
      const mealRestIds = new Set(matchingMeals.map((m) => String(m.restaurant)));

      restaurants = restaurants.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          (r.description && r.description.toLowerCase().includes(q)) ||
          mealRestIds.has(String(r._id)),
      );
    }

    if (sort === "name-asc") {
      restaurants.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "name-desc") {
      restaurants.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sort === "rating-desc") {
      restaurants.sort((a, b) => b.rating - a.rating);
    }

    return res.status(200).json({
      ok: true,
      count: restaurants.length,
      restaurants,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/restaurants/:id — returns restaurant with its meals and reviews
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid restaurant ID format." });
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({ ok: false, message: "Restaurant not found." });
    }

    const [meals, reviews] = await Promise.all([
      Meal.find({ restaurant: restaurant._id }).sort({ createdAt: 1 }),
      Review.find({ restaurant: restaurant._id }).sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      ok: true,
      restaurant,
      meals,
      reviews,
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/restaurants (admin only)
router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const {
      name,
      description,
      cuisine,
      type,
      area,
      logo,
      rating,
      deliveryFee,
      deliveryTime,
      orderable,
      menuStatus,
    } = req.body || {};

    const resolvedCuisine = String(cuisine || type || "").trim();
    if (!name || !String(name).trim()) {
      return res.status(400).json({ ok: false, message: "Restaurant name is required." });
    }
    if (!description || !String(description).trim()) {
      return res.status(400).json({ ok: false, message: "Restaurant description is required." });
    }
    if (!resolvedCuisine) {
      return res.status(400).json({ ok: false, message: "Restaurant cuisine/category is required." });
    }
    if (!area || !String(area).trim()) {
      return res.status(400).json({ ok: false, message: "Restaurant area/location is required." });
    }

    const parsedRating = rating !== undefined ? Number(rating) : 4.5;
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ ok: false, message: "Rating must be between 1 and 5." });
    }
    const parsedFee = deliveryFee !== undefined ? Number(deliveryFee) : 25;
    if (!Number.isFinite(parsedFee) || parsedFee < 0) {
      return res.status(400).json({ ok: false, message: "Delivery fee must be 0 or greater." });
    }

    const restaurant = await Restaurant.create({
      name: String(name).trim(),
      description: String(description).trim(),
      cuisine: resolvedCuisine,
      type: resolvedCuisine,
      area: String(area).trim(),
      logo: String(logo || "./images/3m_samir.jfif").trim(),
      rating: parsedRating,
      deliveryFee: parsedFee,
      deliveryTime: String(deliveryTime || "30-45 mins").trim(),
      orderable: orderable !== undefined ? Boolean(orderable) : true,
      menuStatus: menuStatus === "pending" ? "pending" : "verified",
    });

    return res.status(201).json({
      ok: true,
      restaurant,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, message: error.message });
    }
    return next(error);
  }
});

// PUT /api/restaurants/:id (admin only)
router.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid restaurant ID format." });
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({ ok: false, message: "Restaurant not found." });
    }

    const {
      name,
      description,
      cuisine,
      type,
      area,
      logo,
      rating,
      deliveryFee,
      deliveryTime,
      orderable,
      menuStatus,
    } = req.body || {};

    if (name !== undefined) restaurant.name = String(name).trim();
    if (description !== undefined) restaurant.description = String(description).trim();
    if (cuisine !== undefined || type !== undefined) {
      const nextCuisine = String(cuisine ?? type ?? "").trim();
      restaurant.cuisine = nextCuisine;
      restaurant.type = nextCuisine;
    }
    if (area !== undefined) restaurant.area = String(area).trim();
    if (logo !== undefined && String(logo).trim()) restaurant.logo = String(logo).trim();
    if (rating !== undefined) {
      const parsedRating = Number(rating);
      if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        return res.status(400).json({ ok: false, message: "Rating must be between 1 and 5." });
      }
      restaurant.rating = parsedRating;
    }
    if (deliveryFee !== undefined) {
      const parsedFee = Number(deliveryFee);
      if (!Number.isFinite(parsedFee) || parsedFee < 0) {
        return res.status(400).json({ ok: false, message: "Delivery fee must be 0 or greater." });
      }
      restaurant.deliveryFee = parsedFee;
    }
    if (deliveryTime !== undefined) restaurant.deliveryTime = String(deliveryTime).trim();
    if (orderable !== undefined) restaurant.orderable = Boolean(orderable);
    if (menuStatus === "verified" || menuStatus === "pending") {
      restaurant.menuStatus = menuStatus;
    }

    await restaurant.save();

    return res.status(200).json({
      ok: true,
      restaurant,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, message: error.message });
    }
    return next(error);
  }
});

// DELETE /api/restaurants/:id (admin only)
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid restaurant ID format." });
    }

    const restaurant = await Restaurant.findByIdAndDelete(id);
    if (!restaurant) {
      return res.status(404).json({ ok: false, message: "Restaurant not found." });
    }

    // Clean up meals and reviews linked to the deleted restaurant
    await Promise.all([
      Meal.deleteMany({ restaurant: restaurant._id }),
      Review.deleteMany({ restaurant: restaurant._id }),
    ]);

    return res.status(200).json({
      ok: true,
      message: `Restaurant "${restaurant.name}" deleted successfully.`,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
