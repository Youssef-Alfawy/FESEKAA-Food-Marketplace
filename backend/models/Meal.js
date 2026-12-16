const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    baseMealSlug: {
      type: String,
      trim: true,
      default: "",
    },
    name: {
      type: String,
      required: [true, "Meal name is required"],
      trim: true,
      minlength: [2, "Meal name must be at least 2 characters"],
      maxlength: [120, "Meal name cannot exceed 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Meal description is required"],
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    category: {
      type: String,
      required: [true, "Meal category is required"],
      trim: true,
    },
    categories: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, "Meal price is required"],
      min: [1, "Price must be at least 1 EGP"],
    },
    image: {
      type: String,
      required: [true, "Meal image path is required"],
      trim: true,
      default: "./images/classic_beef_burger.avif",
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
    },
    available: {
      type: Boolean,
      default: true,
    },
    isSpecial: {
      type: Boolean,
      default: false,
    },
    allergyInfo: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        ret.offerId = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  },
);

mealSchema.pre("save", function syncCategories(next) {
  if ((!Array.isArray(this.categories) || this.categories.length === 0) && this.category) {
    this.categories = [this.category];
  } else if (Array.isArray(this.categories) && this.categories.length > 0 && !this.category) {
    this.category = this.categories[0];
  }
  return next();
});


mealSchema.index({ restaurant: 1, createdAt: 1 });

module.exports = mongoose.model("Meal", mealSchema);
