require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const connectDB = require("./config/db");
const { attachSessionUser } = require("./middleware/authMiddleware");

const authRoutes = require("./routes/authRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const mealRoutes = require("./routes/mealRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fesekaa";
const isProduction = process.env.NODE_ENV === "production";
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (isProduction ? "" : "fesekaa_dev_session_secret");

if (isProduction && !SESSION_SECRET) {
  console.error(
    "FATAL: SESSION_SECRET environment variable must be set in production.",
  );
  process.exit(1);
}

// Trust reverse proxy headers (Render, Railway, Vercel, Nginx) for HTTPS cookies
app.set("trust proxy", 1);

const configuredOrigins = String(
  process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "",
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const DEV_ORIGIN_PATTERN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

// Allow same-origin requests when Express serves both the frontend and API
// (recommended for production), plus explicitly configured external origins.
const corsOptionsDelegate = (req, callback) => {
  const origin = req.get("Origin");
  if (!origin) {
    return callback(null, { origin: false, credentials: true });
  }

  const requestOrigin = `${req.protocol}://${req.get("host")}`;
  const isSameOrigin = origin === requestOrigin;
  const isConfiguredOrigin = configuredOrigins.includes(origin);
  const isAllowedDevelopmentOrigin =
    !isProduction && DEV_ORIGIN_PATTERN.test(origin);
  const allowUnrestrictedDevelopmentOrigin =
    !isProduction && configuredOrigins.length === 0;

  if (
    isSameOrigin ||
    isConfiguredOrigin ||
    isAllowedDevelopmentOrigin ||
    allowUnrestrictedDevelopmentOrigin
  ) {
    return callback(null, { origin: true, credentials: true });
  }

  return callback(new Error("CORS origin not allowed."));
};

app.use(cors(corsOptionsDelegate));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

const requestedSameSite = String(process.env.COOKIE_SAMESITE || "")
  .trim()
  .toLowerCase();
const useCrossSiteCookies =
  requestedSameSite === "none" ||
  (isProduction && configuredOrigins.length > 0);
const cookieOptions = {
  httpOnly: true,
  sameSite: useCrossSiteCookies ? "none" : "lax",
  secure: useCrossSiteCookies || isProduction,
  path: "/",
  maxAge: 1000 * 60 * 60 * 24 * 7,
};
app.locals.sessionCookieClearOptions = {
  httpOnly: cookieOptions.httpOnly,
  sameSite: cookieOptions.sameSite,
  secure: cookieOptions.secure,
  path: cookieOptions.path,
};

// Static files are served BEFORE the session middleware so images/CSS/JS
// do not trigger a database lookup on every request (big speed-up).
const frontendDir = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendDir));

app.use(
  session({
    name: "fesekaa.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    // Local use: sessions live in server memory (no database trip per request).
    // Set SESSION_STORE=mongo in .env to store sessions in MongoDB instead.
    ...(isProduction || process.env.SESSION_STORE === "mongo"
      ? {
          store: MongoStore.create({
            mongoUrl: MONGODB_URI,
            collectionName: "sessions",
            ttl: 60 * 60 * 24 * 7,
            touchAfter: 24 * 3600,
          }),
        }
      : {}),
    cookie: cookieOptions,
  }),
);

app.use(attachSessionUser);

// Health check
app.get("/api/health", (_req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    ok: dbConnected,
    service: "FESEKAA API",
    dbConnected,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/notifications", notificationRoutes);

// 404 for unknown API routes
app.use("/api", (_req, res) => {
  res.status(404).json({ ok: false, message: "API endpoint not found." });
});

// Serve Phase 1/2 frontend static files (frontendDir is defined above)

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  return res.sendFile(path.join(frontendDir, "index.html"));
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Server error:", err);
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ ok: false, message: "Invalid resource identifier." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ ok: false, message: err.message });
  }
  return res.status(err.status || 500).json({
    ok: false,
    message: err.message || "Internal server error.",
  });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`FESEKAA server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start FESEKAA server:", error);
    process.exit(1);
  }
}

startServer();
