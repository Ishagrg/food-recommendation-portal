// Adds the sample data:          npm run seed
// Removes it again:              npm run seed:remove
import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../src/db.js";
import { insertSampleData, removeSampleData } from "./insertSampleData.js";

const password = process.env.SEED_PASSWORD;
const onlyRemove = process.argv.includes("--remove");

if (!onlyRemove && (!password || password.length < 8)) {
  console.error("Set SEED_PASSWORD in backend/.env first (at least 8 characters).");
  process.exit(1);
}

await connectDatabase(process.env.MONGODB_URI);
if (onlyRemove) {
  await removeSampleData();
  console.log("The sample data is removed.");
} else {
  await insertSampleData(password);
  console.log("Added 10 sample restaurants with 5 dishes each.");
  console.log("Their logins are sample1@example.com to sample10@example.com, with your SEED_PASSWORD.");
}
await mongoose.disconnect();
