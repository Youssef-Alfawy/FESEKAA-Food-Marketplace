const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewerName: {
      type: String,
      required: [true, "Reviewer name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    reviewerRole: {
      type: String,
      trim: true,
      default: "Alexandria Diner",
      maxlength: 80,
    },
    reviewerImage: {
      type: String,
      trim: true,
      default: "./images/avatar_male.jfif",
    },
    objectPosition: {
      type: String,
      default: "50% 20%",
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be between 1 and 5"],
      max: [5, "Rating must be between 1 and 5"],
    },
    reviewText: {
      type: String,
      required: [true, "Review text is required"],
      trim: true,
      minlength: [5, "Review must be at least 5 characters"],
      maxlength: [600, "Review cannot exceed 600 characters"],
    },
    featured: {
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
        delete ret.__v;
        return ret;
      },
    },
  },
);


reviewSchema.index({ restaurant: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
