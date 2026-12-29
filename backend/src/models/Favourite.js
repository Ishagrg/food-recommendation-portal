import mongoose from "mongoose";

const favouriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    dish: { type: mongoose.Types.ObjectId, ref: "Dish", required: true, index: true },
  },
  { timestamps: true },
);

// No duplicates.
favouriteSchema.index({ user: 1, dish: 1 }, { unique: true });

export default mongoose.model("Favourite", favouriteSchema);
