import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    dish: { type: mongoose.Types.ObjectId, ref: "Dish", required: true, index: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true },
);

// One rating per user per dish.
ratingSchema.index({ user: 1, dish: 1 }, { unique: true });

export default mongoose.model("Rating", ratingSchema);
