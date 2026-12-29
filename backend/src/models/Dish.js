import mongoose from "mongoose";
import { ALLERGENS } from "../config.js";

const score = { type: Number, min: 0, max: 5, default: 0 };

const creditSchema = new mongoose.Schema({ text: String, url: String }, { _id: false });

const dishSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    photo: { type: String, default: "" }, // the web address of the photo
    photoCredit: creditSchema, // photographer and licence, for free-licence photos
    ingredients: [String],
    allergens: [{ type: String, enum: ALLERGENS }],
    vegetarian: { type: Boolean, default: false },
    tastes: { spicy: score, sweet: score, salty: score, sour: score },
    available: { type: Boolean, default: true },
    allergensConfirmed: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("Dish", dishSchema);
