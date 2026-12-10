const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const addressSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "Alexandria" },
    area: { type: String, trim: true, default: "" },
    street: { type: String, trim: true, default: "" },
    building: { type: String, trim: true, default: "" },
    floor: { type: String, trim: true, default: "" },
    apartment: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minlength: [3, "First name must be at least 3 characters"],
      maxlength: [40, "First name cannot exceed 40 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      minlength: [3, "Last name must be at least 3 characters"],
      maxlength: [40, "Last name cannot exceed 40 characters"],
    },
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: 85,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    address: {
      type: addressSchema,
      default: () => ({ city: "Alexandria" }),
    },
    avatar: {
      type: String,
      enum: ["avatar_male", "avatar_female"],
      default: "avatar_male",
      required: [true, "Profile avatar is required"],
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    preferences: {
      theme: { type: String, enum: ["light", "dark"], default: "light" },
      notificationSound: { type: Boolean, default: true },
    },
    surpriseState: {
      attempts: { type: Number, default: 0, min: 0, max: 3 },
      mealId: { type: mongoose.Schema.Types.ObjectId, ref: "Meal", default: null },
      restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", default: null },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  },
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(String(candidatePassword || ""), this.password);
};

module.exports = mongoose.model("User", userSchema);
