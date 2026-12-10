const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Restaurant = require("../models/Restaurant");

const router = express.Router();

// GET /api/reviews — supports optional ?restaurant=
router.get("/", async (req, res, next) => {
  try {
    const { restaurant } = req.query;
    const filter = {};
    if (restaurant) {
      if (!mongoose.Types.ObjectId.isValid(restaurant)) {
        return res.status(400).json({ ok: false, message: "Invalid restaurant ID filter." });
      }
      filter.restaurant = restaurant;
    }

    const reviews = await Review.find(filter)
      .populate("restaurant", "name area logo cuisine")
      .sort({ featured: -1, createdAt: -1 });

    return res.status(200).json({
      ok: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/reviews — visitor/user review submission connected to MongoDB
router.post("/", async (req, res, next) => {
  try {
    const {
      reviewerName,
      reviewerRole,
      restaurant,
      restaurantId,
      rating,
      reviewText,
    } = req.body || {};

    const targetRestId = restaurant || restaurantId;
    if (!targetRestId || !mongoose.Types.ObjectId.isValid(targetRestId)) {
      return res.status(400).json({
        ok: false,
        field: "restaurant",
        message: "Please select a valid restaurant.",
      });
    }

    const restDoc = await Restaurant.findById(targetRestId);
    if (!restDoc) {
      return res.status(404).json({ ok: false, message: "Selected restaurant not found." });
    }

    const resolvedName = String(reviewerName ?? req.user?.name ?? "").trim();
    if (resolvedName.length < 2) {
      return res.status(400).json({
        ok: false,
        field: "reviewerName",
        message: "Please enter your name (at least 2 characters).",
      });
    }

    const parsedRating = Number(rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({
        ok: false,
        field: "rating",
        message: "Please provide a rating between 1 and 5.",
      });
    }

    const cleanText = String(reviewText ?? "").trim();
    if (cleanText.length < 5) {
      return res.status(400).json({
        ok: false,
        field: "reviewText",
        message: "Please write a review of at least 5 characters.",
      });
    }

    const avatarSrc =
      req.user?.avatar === "avatar_female"
        ? "./images/avatar_female.jfif"
        : "./images/avatar_male.jfif";

    const created = await Review.create({
      user: req.user?._id || null,
      reviewerName: resolvedName,
      reviewerRole: String(reviewerRole || `${restDoc.area} · Diner`).trim(),
      reviewerImage: avatarSrc,
      restaurant: restDoc._id,
      rating: Math.round(parsedRating),
      reviewText: cleanText,
      featured: false,
    });

    // Update restaurant average rating
    const stats = await Review.aggregate([
      { $match: { restaurant: restDoc._id } },
      { $group: { _id: "$restaurant", avg: { $avg: "$rating" } } },
    ]);
    if (stats.length > 0 && Number.isFinite(stats[0].avg)) {
      restDoc.rating = Math.round(stats[0].avg * 10) / 10;
      await restDoc.save();
    }

    const populated = await Review.findById(created._id).populate(
      "restaurant",
      "name area logo cuisine",
    );

    return res.status(201).json({
      ok: true,
      review: populated,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, message: error.message });
    }
    return next(error);
  }
});

module.exports = router;
