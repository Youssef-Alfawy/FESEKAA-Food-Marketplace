const mongoose = require("mongoose");
const User = require("../models/User");

/**
 * Attaches req.user when a valid session exists without rejecting unauthenticated requests.
 */
async function attachSessionUser(req, _res, next) {
  try {
    const userId = req.session?.userId;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      req.user = null;
      return next();
    }
    const user = await User.findById(userId).select("-password");
    if (!user) {
      req.session.userId = null;
      req.user = null;
      return next();
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Requires an authenticated session user; returns 401 JSON otherwise.
 */
async function requireAuth(req, res, next) {
  try {
    const userId = req.session?.userId;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        ok: false,
        message: "Authentication required. Please sign in to continue.",
      });
    }

    if (req.user && String(req.user._id) === String(userId)) {
      return next();
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      req.session.userId = null;
      return res.status(401).json({
        ok: false,
        message:
          "Session expired or user no longer exists. Please sign in again.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Requires administrative privileges when accessing admin-only operations.
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      ok: false,
      message: "Authentication required.",
    });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({
      ok: false,
      message: "Forbidden. Administrator access required.",
    });
  }
  return next();
}

module.exports = {
  attachSessionUser,
  requireAuth,
  requireAdmin,
};
