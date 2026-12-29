import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    // unique: one restaurant per account
    owner: { type: mongoose.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    openingHours: { type: String, required: true },
    // MongoDB's own format for a point on the map. Note: longitude comes first!
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    // Only scripts/approveRestaurant.js changes this. No API route does.
    approved: { type: Boolean, default: false },
    // True for the fictional restaurants made by the seed script
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Makes "find restaurants near this point" fast.
restaurantSchema.index({ location: "2dsphere" });

export default mongoose.model("Restaurant", restaurantSchema);
