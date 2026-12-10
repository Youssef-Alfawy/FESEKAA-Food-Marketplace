const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Meal = require("../models/Meal");
const { requireAuth } = require("../middleware/authMiddleware");
const {
  normalizeEmail,
  isValidEmail,
  validatePersonName,
  validateEgyptianPhone,
} = require("../utils/validators");

const router = express.Router();
const MIN_PASSWORD_LENGTH = 8;
const VALID_AVATARS = new Set(["avatar_male", "avatar_female"]);

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toJSON === "function" ? user.toJSON() : { ...user };
  delete obj.password;
  delete obj.__v;
  obj.id = String(obj._id || obj.id);
  return obj;
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      confirmPassword,
      avatar = "avatar_male",
      preferences,
    } = req.body || {};

    const firstCheck = validatePersonName(firstName);
    if (!firstCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "firstName",
        message: "Please enter a valid first name (at least 3 letters, letters only).",
      });
    }

    const lastCheck = validatePersonName(lastName);
    if (!lastCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "lastName",
        message: "Please enter a valid last name (at least 3 letters, letters only).",
      });
    }

    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        ok: false,
        field: "email",
        message: "Please enter a valid email address.",
      });
    }

    const phoneCheck = validateEgyptianPhone(phone);
    if (!phoneCheck.valid) {
      return res.status(400).json({
        ok: false,
        field: "phone",
        message: "Enter a valid Egyptian mobile number (e.g. 01012345678 or +20 1012345678).",
      });
    }

    const rawPassword = String(password ?? "");
    if (!rawPassword || rawPassword.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        ok: false,
        field: "password",
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      });
    }

    if (confirmPassword !== undefined && String(confirmPassword) !== rawPassword) {
      return res.status(400).json({
        ok: false,
        field: "confirmPassword",
        message: "Passwords do not match.",
      });
    }

    if (!VALID_AVATARS.has(avatar)) {
      return res.status(400).json({
        ok: false,
        field: "avatar",
        message: "Please select a valid profile avatar.",
      });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({
        ok: false,
        field: "email",
        code: "DUPLICATE_EMAIL",
        message: "An account with this email already exists. Please sign in instead.",
      });
    }

    const user = await User.create({
      firstName: firstCheck.cleaned,
      lastName: lastCheck.cleaned,
      name: `${firstCheck.cleaned} ${lastCheck.cleaned}`.trim(),
      email: normalizedEmail,
      phone: phoneCheck.normalized,
      password: rawPassword,
      avatar,
      preferences: {
        theme: preferences?.theme === "dark" ? "dark" : "light",
        notificationSound:
          typeof preferences?.notificationSound === "boolean"
            ? preferences.notificationSound
            : true,
      },
    });

    req.session.userId = String(user._id);
    await new Promise((resolve, reject) => {
      req.session.save((err) => (err ? reject(err) : resolve()));
    });

    return res.status(201).json({
      ok: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = normalizeEmail(email);
    const rawPassword = String(password ?? "");

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        ok: false,
        field: "email",
        message: "Please enter a valid email address.",
      });
    }

    if (!rawPassword) {
      return res.status(400).json({
        ok: false,
        field: "password",
        message: "Password is required.",
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user) {
      return res.status(401).json({
        ok: false,
        field: "email",
        code: "ACCOUNT_NOT_FOUND",
        message: "No account was found with that email address. Join FESEKAA to get started.",
      });
    }

    const isMatch = await user.comparePassword(rawPassword);
    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        field: "password",
        code: "INVALID_PASSWORD",
        message: "Incorrect password. Please try again.",
      });
    }

    req.session.userId = String(user._id);
    await new Promise((resolve, reject) => {
      req.session.save((err) => (err ? reject(err) : resolve()));
    });

    return res.status(200).json({
      ok: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  const clearOpts = req.app.locals.sessionCookieClearOptions || {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  };
  if (!req.session) {
    res.clearCookie("fesekaa.sid", clearOpts);
    return res.status(200).json({ ok: true, message: "Signed out." });
  }
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ ok: false, message: "Could not complete sign out." });
    }
    res.clearCookie("fesekaa.sid", clearOpts);
    return res.status(200).json({ ok: true, message: "Signed out successfully." });
  });
});

// GET /api/auth/session — non-error session probe for frontend boot (200 whether signed in or guest)
router.get("/session", (req, res) => {
  return res.status(200).json({
    ok: true,
    authenticated: Boolean(req.user),
    user: req.user ? sanitizeUser(req.user) : null,
  });
});

// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => {
  return res.status(200).json({
    ok: true,
    user: sanitizeUser(req.user),
  });
});

// PUT /api/auth/me — update profile, preferences, or saved address
router.put("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ ok: false, message: "Account not found." });
    }

    const { firstName, lastName, phone, address, preferences } = req.body || {};

    if (firstName !== undefined) {
      const check = validatePersonName(firstName);
      if (!check.valid) {
        return res.status(400).json({
          ok: false,
          field: "firstName",
          message: "Please enter a valid first name (at least 3 letters, letters only).",
        });
      }
      user.firstName = check.cleaned;
    }

    if (lastName !== undefined) {
      const check = validatePersonName(lastName);
      if (!check.valid) {
        return res.status(400).json({
          ok: false,
          field: "lastName",
          message: "Please enter a valid last name (at least 3 letters, letters only).",
        });
      }
      user.lastName = check.cleaned;
    }

    if (phone !== undefined) {
      const check = validateEgyptianPhone(phone);
      if (!check.valid) {
        return res.status(400).json({
          ok: false,
          field: "phone",
          message: "Enter a valid Egyptian mobile number.",
        });
      }
      user.phone = check.normalized;
    }

    user.name = `${user.firstName} ${user.lastName}`.trim();

    if (address && typeof address === "object") {
      user.address = {
        fullName: String(address.fullName ?? user.address?.fullName ?? "").trim(),
        phone: String(address.phone ?? user.address?.phone ?? "").trim(),
        city: String(address.city ?? user.address?.city ?? "Alexandria").trim(),
        area: String(address.area ?? user.address?.area ?? "").trim(),
        street: String(address.street ?? user.address?.street ?? "").trim(),
        building: String(address.building ?? user.address?.building ?? "").trim(),
        floor: String(address.floor ?? user.address?.floor ?? "").trim(),
        apartment: String(address.apartment ?? user.address?.apartment ?? "").trim(),
      };
    }

    if (preferences && typeof preferences === "object") {
      if (preferences.theme === "dark" || preferences.theme === "light") {
        user.preferences.theme = preferences.theme;
      }
      if (typeof preferences.notificationSound === "boolean") {
        user.preferences.notificationSound = preferences.notificationSound;
      }
    }

    await user.save();

    return res.status(200).json({
      ok: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/surprise — server-persisted Surprise Me reveal (max 3 attempts per user)
router.post("/surprise", requireAuth, async (req, res, next) => {
  try {
    const MAX_ATTEMPTS = 3;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ ok: false, message: "User not found." });
    }

    const currentAttempts = Number(user.surpriseState?.attempts || 0);
    if (currentAttempts >= MAX_ATTEMPTS) {
      return res.status(400).json({
        ok: false,
        message: "All 3 Surprise Me attempts have been used.",
        surpriseState: user.surpriseState,
      });
    }

    const meals = await Meal.find({ available: true })
      .populate("restaurant")
      .lean();

    const eligible = meals.filter((m) => {
      if (!m.restaurant || !m.restaurant.orderable) return false;
      const cats = (Array.isArray(m.categories) ? m.categories : [m.category]).map((c) =>
        String(c || "").trim().toLowerCase(),
      );
      return (
        !cats.includes("drinks") &&
        !cats.includes("desserts") &&
        !cats.includes("drink") &&
        !cats.includes("dessert")
      );
    });

    if (!eligible.length) {
      return res.status(404).json({
        ok: false,
        message: "No eligible meal offers are available right now.",
      });
    }

    const prevId = user.surpriseState?.mealId ? String(user.surpriseState.mealId) : null;
    let pool = eligible.filter((m) => String(m._id) !== prevId);
    if (!pool.length) pool = eligible;

    const chosen = pool[Math.floor(Math.random() * pool.length)];

    user.surpriseState = {
      attempts: currentAttempts + 1,
      mealId: new mongoose.Types.ObjectId(chosen._id),
      restaurantId: new mongoose.Types.ObjectId(chosen.restaurant._id),
    };
    await user.save();

    return res.status(200).json({
      ok: true,
      surpriseState: {
        attempts: user.surpriseState.attempts,
        mealId: String(chosen._id),
        restaurantId: String(chosen.restaurant._id),
      },
      meal: {
        ...chosen,
        id: String(chosen._id),
        offerId: String(chosen._id),
        restaurant: {
          ...chosen.restaurant,
          id: String(chosen.restaurant._id),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
