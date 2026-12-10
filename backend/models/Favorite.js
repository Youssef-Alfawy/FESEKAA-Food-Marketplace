const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    itemType: {
      type: String,
      enum: ["restaurant", "meal"],
      required: [true, "Favorite itemType is required"],
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
    },
    meal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meal",
      default: null,
    },
    note: {
      type: String,
      trim: true,
      default: "",
      maxlength: 140,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  },
);

favoriteSchema.index(
  { user: 1, itemType: 1, restaurant: 1 },
  {
    unique: true,
    partialFilterExpression: { itemType: "restaurant", restaurant: { $type: "objectId" } },
  },
);

favoriteSchema.index(
  { user: 1, itemType: 1, meal: 1 },
  {
    unique: true,
    partialFilterExpression: { itemType: "meal", meal: { $type: "objectId" } },
  },
);

module.exports = mongoose.model("Favorite", favoriteSchema);
