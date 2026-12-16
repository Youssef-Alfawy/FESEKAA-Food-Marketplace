require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Restaurant = require("./models/Restaurant");
const Meal = require("./models/Meal");
const Review = require("./models/Review");
const User = require("./models/User");
const {
  RESTAURANTS_DATA,
  BASE_MEALS,
  MEAL_OFFERS_DATA,
  REVIEWS_DATA,
} = require("./data");

/**
 * Idempotent seed script: upserts all restaurants, configured meal offers,
 * and community reviews from the FESEKAA catalog without duplicating data.
 */
async function seedDatabase() {
  try {
    await connectDB();

    const restaurantBySlug = new Map();
    let restUpserted = 0;

    for (const rest of RESTAURANTS_DATA) {
      const doc = await Restaurant.findOneAndUpdate(
        { slug: rest.slug },
        { $set: rest },
        { upsert: true, new: true, runValidators: true },
      );
      restaurantBySlug.set(rest.slug, doc);
      restUpserted += 1;
    }

    let mealsUpserted = 0;
    for (const offer of MEAL_OFFERS_DATA) {
      const baseMeal = BASE_MEALS[offer.mealKey];
      const restaurant = restaurantBySlug.get(offer.restaurantSlug);
      if (!baseMeal || !restaurant) {
        console.warn(`Skipping invalid offer ${offer.slug}`);
        continue;
      }

      const mealPayload = {
        slug: offer.slug,
        baseMealSlug: offer.mealKey,
        name: baseMeal.name,
        description: baseMeal.description,
        category: baseMeal.categories[0] || "Other",
        categories: baseMeal.categories,
        price: offer.price,
        image: baseMeal.image,
        restaurant: restaurant._id,
        available: Boolean(offer.available),
        isSpecial: Boolean(offer.isSpecial),
      };

      await Meal.findOneAndUpdate(
        { slug: offer.slug },
        { $set: mealPayload },
        { upsert: true, new: true, runValidators: true },
      );
      mealsUpserted += 1;
    }

    let reviewsUpserted = 0;
    for (const rev of REVIEWS_DATA) {
      const restaurant = restaurantBySlug.get(rev.restaurantSlug);
      if (!restaurant) continue;

      const reviewPayload = {
        slug: rev.slug,
        reviewerName: rev.reviewerName,
        reviewerRole: rev.reviewerRole,
        reviewerImage: rev.reviewerImage,
        objectPosition: rev.objectPosition || "50% 20%",
        restaurant: restaurant._id,
        rating: rev.rating,
        reviewText: rev.reviewText,
        featured: Boolean(rev.featured),
      };

      await Review.findOneAndUpdate(
        { slug: rev.slug },
        { $set: reviewPayload },
        { upsert: true, new: true, runValidators: true },
      );
      reviewsUpserted += 1;
    }

    // Optionally provision or sync administrator account from environment variables
    const adminEmail = String(process.env.SEED_ADMIN_EMAIL || "admin@fesekaa.alex.demo")
      .trim()
      .toLowerCase();
    const adminPassword = String(process.env.SEED_ADMIN_PASSWORD || "").trim();
    let adminSynced = false;
    if (
      adminEmail &&
      adminPassword &&
      adminPassword.length >= 8 &&
      adminPassword !== "replace_with_admin_seed_password"
    ) {
      let adminUser = await User.findOne({ email: adminEmail }).select("+password");
      if (!adminUser) {
        adminUser = new User({
          firstName: "Fesekaa",
          lastName: "Admin",
          name: "Fesekaa Admin",
          email: adminEmail,
          phone: "+201000000000",
          password: adminPassword,
          avatar: "avatar_male",
          role: "admin",
        });
      } else {
        adminUser.role = "admin";
        adminUser.password = adminPassword;
      }
      await adminUser.save();
      adminSynced = true;
    }

    console.log(
      `Seed completed: ${restUpserted} restaurants, ${mealsUpserted} meals, ${reviewsUpserted} reviews.${adminSynced ? " Admin account synced." : ""}`,
    );
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
