const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      minlength: [2, "Restaurant name must be at least 2 characters"],
      maxlength: [100, "Restaurant name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Restaurant description is required"],
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    cuisine: {
      type: String,
      required: [true, "Cuisine / category is required"],
      trim: true,
      maxlength: [80, "Cuisine cannot exceed 80 characters"],
    },
    type: {
      type: String,
      trim: true,
      default: "",
    },
    area: {
      type: String,
      required: [true, "Location / area is required"],
      trim: true,
      maxlength: [100, "Area cannot exceed 100 characters"],
    },
    logo: {
      type: String,
      required: [true, "Restaurant logo image is required"],
      trim: true,
      default: "./images/3m_samir.jfif",
    },
    rating: {
      type: Number,
      default: 4.5,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    deliveryFee: {
      type: Number,
      default: 25,
      min: [0, "Delivery fee cannot be negative"],
    },
    deliveryTime: {
      type: String,
      default: "30-45 mins",
      trim: true,
    },
    orderable: {
      type: Boolean,
      default: true,
    },
    menuStatus: {
      type: String,
      enum: ["verified", "pending"],
      default: "verified",
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        if (!ret.type) ret.type = ret.cuisine;
        delete ret.__v;
        return ret;
      },
    },
  },
);

restaurantSchema.pre("save", function syncType(next) {
  if (!this.type && this.cuisine) {
    this.type = this.cuisine;
  } else if (!this.cuisine && this.type) {
    this.cuisine = this.type;
  }
  return next();
});

module.exports = mongoose.model("Restaurant", restaurantSchema);
