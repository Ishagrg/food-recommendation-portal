import mongoose from "mongoose";

export async function connectDatabase(uri) {
  if (!uri) throw new Error("MONGODB_URI is missing. Add it to backend/.env");
  await mongoose.connect(uri);
  // Build the indexes now (nearby search and "one rating per user" need them).
  await mongoose.syncIndexes();
}
