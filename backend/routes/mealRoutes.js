const express = require("express");
const mongoose = require("mongoose");
const Meal = require("../models/Meal");
const Restaurant = require("../models/Restaurant");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { escapeRegex } = require("../utils/validators");

const router = express.Router();

// GET /api/meals — supports ?restaurant=, ?category=, ?search=, ?available=, ?sort=
router.get("/", async (req, res, next) => {
  try {
    const { restaurant, category, search, available, sort } = req.query;
    const filter = {};

    if (restaurant) {
      if (!mongoose.Types.ObjectId.isValid(restaurant)) {
        return res.status(400).json({ ok: false, message: "Invalid restaurant ID filter." });
      }
      filter.restaurant = restaurant;
    }

    if (available === "true" || available === "false") {
      filter.available = available === "true";
    }

    if (category && category !== "All") {
      const catRegex = new RegExp(`^${escapeRegex(String(category).trim())}$`, "i");
      filter.$or = [{ category: catRegex }, { categories: catRegex }];
    }

    let meals = await Meal.find(filter).populate("restaurant").sort({ createdAt: 1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      meals = meals.filter((m) => {
        const rest = m.restaurant;
        const cats = Array.isArray(m.categories) ? m.categories : [m.category];
        return (
          m.name.toLowerCase().includes(q) ||
          (m.description && m.description.toLowerCase().includes(q)) ||
          cats.some((c) => String(c).toLowerCase().includes(q)) ||
          (rest &&
            (rest.name.toLowerCase().includes(q) ||
              rest.area.toLowerCase().includes(q) ||
              rest.cuisine.toLowerCase().includes(q)))
        );
      });
    }

    if (sort === "name-asc") {
      meals.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "name-desc") {
      meals.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sort === "price-asc") {
      meals.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
    } else if (sort === "price-desc") {
      meals.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
    }

    return res.status(200).json({
      ok: true,
      count: meals.length,
      meals,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/meals/:id
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid meal ID format." });
    }

    const meal = await Meal.findById(id).populate("restaurant");
    if (!meal) {
      return res.status(404).json({ ok: false, message: "Meal not found." });
    }

    return res.status(200).json({
      ok: true,
      meal,
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/meals (admin only)
router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const {
      name,
      description,
      category,
      categories,
      price,
      image,
      restaurant,
      restaurantId,
      available,
      isSpecial,
      allergyInfo,
    } = req.body || {};

    const targetRestId = restaurant || restaurantId;
    if (!targetRestId || !mongoose.Types.ObjectId.isValid(targetRestId)) {
      return res.status(400).json({ ok: false, message: "A valid restaurant ID is required." });
    }

    const restDoc = await Restaurant.findById(targetRestId);
    if (!restDoc) {
      return res.status(404).json({ ok: false, message: "Referenced restaurant not found." });
    }

    if (!name || !String(name).trim()) {
      return res.status(400).json({ ok: false, message: "Meal name is required." });
    }
    if (!description || !String(description).trim()) {
      return res.status(400).json({ ok: false, message: "Meal description is required." });
    }

    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      return res.status(400).json({ ok: false, message: "Price must be a valid positive number." });
    }

    const categoryList = Array.isArray(categories) && categories.length
      ? categories.map((c) => String(c).trim()).filter(Boolean)
      : category
        ? [String(category).trim()]
        : [];
    const primaryCategory = String(category || categoryList[0] || "").trim();
    if (!primaryCategory) {
      return res.status(400).json({ ok: false, message: "Meal category is required." });
    }

    const created = await Meal.create({
      name: String(name).trim(),
      description: String(description).trim(),
      category: primaryCategory,
      categories: categoryList.length ? categoryList : [primaryCategory],
      price: parsedPrice,
      image: String(image || "./images/classic_beef_burger.avif").trim(),
      restaurant: restDoc._id,
      available: available !== undefined ? Boolean(available) : true,
      isSpecial: isSpecial !== undefined ? Boolean(isSpecial) : false,
      allergyInfo: String(allergyInfo || "").trim(),
    });

    const populated = await Meal.findById(created._id).populate("restaurant");
    return res.status(201).json({
      ok: true,
      meal: populated,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, message: error.message });
    }
    return next(error);
  }
});

// PUT /api/meals/:id (admin only)
router.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid meal ID format." });
    }

    const meal = await Meal.findById(id);
    if (!meal) {
      return res.status(404).json({ ok: false, message: "Meal not found." });
    }

    const {
      name,
      description,
      category,
      categories,
      price,
      image,
      restaurant,
      restaurantId,
      available,
      isSpecial,
      allergyInfo,
    } = req.body || {};

    if (name !== undefined) meal.name = String(name).trim();
    if (description !== undefined) meal.description = String(description).trim();
    if (price !== undefined) {
      const parsedPrice = Number(price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
        return res.status(400).json({ ok: false, message: "Price must be at least 1 EGP." });
      }
      meal.price = parsedPrice;
    }
    if (category !== undefined) {
      meal.category = String(category).trim();
      if (!Array.isArray(categories)) {
        meal.categories = [meal.category];
      }
    }
    if (Array.isArray(categories) && categories.length) {
      meal.categories = categories.map((c) => String(c).trim()).filter(Boolean);
      if (!category && meal.categories.length) meal.category = meal.categories[0];
    }
    if (image !== undefined && String(image).trim()) meal.image = String(image).trim();
    if (restaurant || restaurantId) {
      const nextRest = restaurant || restaurantId;
      if (!mongoose.Types.ObjectId.isValid(nextRest)) {
        return res.status(400).json({ ok: false, message: "Invalid restaurant ID." });
      }
      const exists = await Restaurant.findById(nextRest);
      if (!exists) {
        return res.status(404).json({ ok: false, message: "Referenced restaurant not found." });
      }
      meal.restaurant = exists._id;
    }
    if (available !== undefined) meal.available = Boolean(available);
    if (isSpecial !== undefined) meal.isSpecial = Boolean(isSpecial);
    if (allergyInfo !== undefined) meal.allergyInfo = String(allergyInfo).trim();

    await meal.save();
    const populated = await Meal.findById(meal._id).populate("restaurant");

    return res.status(200).json({
      ok: true,
      meal: populated,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, message: error.message });
    }
    return next(error);
  }
});

// DELETE /api/meals/:id (admin only)
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid meal ID format." });
    }

    const meal = await Meal.findByIdAndDelete(id);
    if (!meal) {
      return res.status(404).json({ ok: false, message: "Meal not found." });
    }

    return res.status(200).json({
      ok: true,
      message: `Meal "${meal.name}" deleted successfully.`,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
