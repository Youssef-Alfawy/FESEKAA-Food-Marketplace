require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Restaurant = require("../models/Restaurant");
const Meal = require("../models/Meal");
const { BASE_MEALS } = require("../data");

const offer = {
  slug: "off-samir-extra-cheese-mix-pastirma-pie",
  restaurantSlug: "r-3m-samir",
  mealKey: "meal-extra-cheese-mix-pastirma-pie",
  price: 300,
  available: true,
  isSpecial: true,
};

async function syncSpecialMeal() {
  try {
    await connectDB();
    const restaurant = await Restaurant.findOne({ slug: offer.restaurantSlug });
    if (!restaurant) throw new Error("3m Samir restaurant was not found. Run the normal catalog seed first.");

    const baseMeal = BASE_MEALS[offer.mealKey];
    if (!baseMeal) throw new Error("Special meal catalog entry is missing.");

    const meal = await Meal.findOneAndUpdate(
      { slug: offer.slug },
      {
        $set: {
          slug: offer.slug,
          baseMealSlug: offer.mealKey,
          name: baseMeal.name,
          description: baseMeal.description,
          category: baseMeal.categories[0] || "Other",
          categories: baseMeal.categories,
          price: offer.price,
          image: baseMeal.image,
          restaurant: restaurant._id,
          available: offer.available,
          isSpecial: offer.isSpecial,
        },
      },
      { upsert: true, new: true, runValidators: true },
    );

    const verified = await Meal.findById(meal._id).populate("restaurant").lean();
    if (
      !verified ||
      verified.price !== 300 ||
      verified.available !== true ||
      verified.isSpecial !== true ||
      String(verified.restaurant?._id) !== String(restaurant._id)
    ) {
      throw new Error("Special meal was saved but did not pass database verification.");
    }
    console.log("Special meal verified:", {
      name: verified.name,
      price: verified.price,
      available: verified.available,
      isSpecial: verified.isSpecial,
      restaurant: verified.restaurant.name,
      image: verified.image,
      id: String(verified._id),
    });
  } catch (error) {
    console.error("Special meal sync failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

syncSpecialMeal();
