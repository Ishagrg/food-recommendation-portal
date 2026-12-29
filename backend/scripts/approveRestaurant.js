// See who is waiting:      npm run approve
// Approve a restaurant:    npm run approve -- owner@example.com
//
// This is the only way to approve a restaurant. The API has no route for it.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../src/db.js";
import Restaurant from "../src/models/Restaurant.js";
import User from "../src/models/User.js";

const email = process.argv[2]?.toLowerCase();
await connectDatabase(process.env.MONGODB_URI);

if (email) {
  const owner = await User.findOne({ email });
  const restaurant = owner && (await Restaurant.findOneAndUpdate({ owner: owner._id }, { approved: true }));
  if (restaurant) {
    console.log(`Approved: ${restaurant.name}`);
  } else {
    console.error(`No restaurant found for ${email}`);
    process.exitCode = 1;
  }
} else {
  const waiting = await Restaurant.find({ approved: false }).populate("owner", "email");
  console.log(waiting.length === 0 ? "No restaurants are waiting." : "Waiting for approval:");
  for (const restaurant of waiting) console.log(`- ${restaurant.name}, ${restaurant.address} (${restaurant.owner.email})`);
}
await mongoose.disconnect();
