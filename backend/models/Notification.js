const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    orderNumber: {
      type: String,
      trim: true,
      default: "",
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
    },
    restaurantName: {
      type: String,
      trim: true,
      default: "",
    },
    restaurantLogo: {
      type: String,
      trim: true,
      default: "",
    },
    title: {
      type: String,
      required: [true, "Notification title is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Notification message is required"],
      trim: true,
    },
    tone: {
      type: String,
      enum: ["info", "warning", "accent", "success", "error"],
      default: "info",
    },
    statusKey: {
      type: String,
      trim: true,
      default: "",
    },
    eventKey: {
      type: String,
      trim: true,
      default: "",
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        ret.orderId = ret.order ? String(ret.order) : "";
        ret.restaurantId = ret.restaurant ? String(ret.restaurant) : "";
        delete ret.__v;
        return ret;
      },
    },
  },
);

notificationSchema.index(
  { user: 1, eventKey: 1 },
  {
    unique: true,
    partialFilterExpression: { eventKey: { $gt: "" } },
  },
);


notificationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
