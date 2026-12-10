const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    meal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meal",
      required: [true, "Meal reference is required"],
    },
    mealName: { type: String, required: true, trim: true },
    mealImage: { type: String, default: "" },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    lineSubtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, "Order number is required"],
      unique: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
    },
    restaurantName: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
    },
    restaurantArea: {
      type: String,
      default: "Alexandria",
      trim: true,
    },
    restaurantLogo: {
      type: String,
      default: "",
    },
    items: {
      type: [orderItemSchema],
      required: [true, "Ordered meals are required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "An order must contain at least one meal",
      },
    },
    itemsSubtotal: {
      type: Number,
      required: [true, "Items subtotal is required"],
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: [true, "Delivery fee is required"],
      default: 25,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: 0,
    },
    totalItemCount: {
      type: Number,
      required: [true, "Total item count is required"],
      min: 1,
    },
    customerName: {
      type: String,
      required: [true, "Customer full name is required"],
      trim: true,
    },
    customerPhone: {
      type: String,
      required: [true, "Customer phone is required"],
      trim: true,
    },
    deliveryDetails: {
      city: { type: String, required: true, trim: true },
      area: { type: String, required: true, trim: true },
      street: { type: String, required: true, trim: true },
      building: { type: String, required: true, trim: true },
      floor: { type: String, default: "", trim: true },
      apartment: { type: String, default: "", trim: true },
    },
    deliveryAddress: {
      type: String,
      required: [true, "Delivery address is required"],
      trim: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    paymentMethod: {
      type: String,
      default: "Cash on Delivery",
    },
    status: {
      type: String,
      enum: ["Order Placed", "Preparing", "On the Way", "Delivered"],
      default: "Order Placed",
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        ret.finalTotal = ret.totalPrice;
        ret.restaurantId = ret.restaurant?._id
          ? String(ret.restaurant._id)
          : String(ret.restaurant);
        delete ret.__v;
        return ret;
      },
    },
  },
);


orderSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
