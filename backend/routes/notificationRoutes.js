const express = require("express");
const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/notifications
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      ok: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/notifications
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const {
      orderId,
      orderNumber = "",
      restaurantId,
      restaurantName = "",
      restaurantLogo = "",
      title,
      message,
      tone = "info",
      statusKey = "",
      eventKey = "",
    } = req.body || {};

    if (!title || !String(title).trim() || !message || !String(message).trim()) {
      return res.status(400).json({
        ok: false,
        message: "Notification title and message are required.",
      });
    }

    if (eventKey) {
      const existing = await Notification.findOne({
        user: req.user._id,
        eventKey: String(eventKey).trim(),
      });
      if (existing) {
        const notifications = await Notification.find({ user: req.user._id })
          .sort({ createdAt: -1 })
          .limit(50);
        return res.status(200).json({
          ok: true,
          added: false,
          notification: existing,
          notifications,
        });
      }
    }

    const created = await Notification.create({
      user: req.user._id,
      order: orderId && mongoose.Types.ObjectId.isValid(orderId) ? orderId : null,
      orderNumber: String(orderNumber).trim(),
      restaurant:
        restaurantId && mongoose.Types.ObjectId.isValid(restaurantId) ? restaurantId : null,
      restaurantName: String(restaurantName).trim(),
      restaurantLogo: String(restaurantLogo).trim(),
      title: String(title).trim(),
      message: String(message).trim(),
      tone,
      statusKey: String(statusKey).trim(),
      eventKey: String(eventKey).trim(),
      read: false,
    });

    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(201).json({
      ok: true,
      added: true,
      notification: created,
      notifications,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, message: error.message });
    }
    return next(error);
  }
});

// PUT /api/notifications/:id — mark single notification or 'read-all' as read
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === "read-all") {
      await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
      const notifications = await Notification.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .limit(50);
      return res.status(200).json({ ok: true, notifications });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid notification ID format." });
    }

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ ok: false, message: "Notification not found." });
    }

    if (String(notification.user) !== String(req.user._id)) {
      return res.status(403).json({
        ok: false,
        message: "Forbidden. You cannot update another user's notification.",
      });
    }

    notification.read = req.body?.read !== undefined ? Boolean(req.body.read) : true;
    await notification.save();

    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({ ok: true, notification, notifications });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/notifications — clear all notifications for current user
router.delete("/", requireAuth, async (req, res, next) => {
  try {
    await Notification.deleteMany({ user: req.user._id });
    return res.status(200).json({ ok: true, notifications: [] });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
