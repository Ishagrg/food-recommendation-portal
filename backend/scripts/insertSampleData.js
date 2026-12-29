import bcrypt from "bcrypt";
import Dish from "../src/models/Dish.js";
import Favourite from "../src/models/Favourite.js";
import Rating from "../src/models/Rating.js";
import Restaurant from "../src/models/Restaurant.js";
import User from "../src/models/User.js";
import { sampleRestaurants } from "./sampleData.js";
import { samplePhotos } from "./samplePhotos.js";

const sampleEmail = (index) => `sample${index + 1}@example.com`;

// Removes sample data only. Real restaurants are not touched.
export async function removeSampleData() {
  const restaurantIds = await Restaurant.find({ isSample: true }).distinct("_id");
  const dishIds = await Dish.find({ restaurant: { $in: restaurantIds } }).distinct("_id");
  await Rating.deleteMany({ dish: { $in: dishIds } });
  await Favourite.deleteMany({ dish: { $in: dishIds } });
  await Dish.deleteMany({ _id: { $in: dishIds } });
  await Restaurant.deleteMany({ _id: { $in: restaurantIds } });
  await User.deleteMany({ email: { $in: sampleRestaurants.map((_, index) => sampleEmail(index)) } });
}

// Replaces the old sample data. There are no sample ratings, because
// invented ratings would be misleading.
export async function insertSampleData(password) {
  await removeSampleData();
  const hash = await bcrypt.hash(password, 10);

  for (const [index, { dishes, lat, lng, ...details }] of sampleRestaurants.entries()) {
    const owner = await User.create({
      name: `Sample owner ${index + 1}`,
      email: sampleEmail(index),
      password: hash,
      role: "restaurant",
    });
    const restaurant = await Restaurant.create({
      ...details,
      owner: owner._id,
      phone: `+977 000 00${String(index + 1).padStart(2, "0")}`, // not a real number
      openingHours: "Every day 10:00 to 21:00",
      location: { type: "Point", coordinates: [lng, lat] },
      approved: true,
      isSample: true,
    });
    await Dish.insertMany(dishes.map((dish) => ({ ...dish, ...samplePhotos[dish.name], restaurant: restaurant._id })));
  }
}
