import mongoose from "mongoose";
import { ALLERGENS } from "../config.js";

const score = { type: Number, min: 0, max: 5, default: 0 };

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // The bcrypt hash, never the real password. "select: false" leaves it out
    // of every query unless we ask for it.
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "restaurant"], required: true },
    tastes: { spicy: score, sweet: score, salty: score, sour: score },
    allergies: [{ type: String, enum: ALLERGENS }],
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
