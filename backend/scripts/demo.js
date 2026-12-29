// Runs the backend with a temporary database in memory, for a quick try-out
// without MongoDB Atlas. All data is gone when you stop it.
// Use it only on your own computer: npm run demo
import crypto from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import { connectDatabase } from "../src/db.js";
import { insertSampleData } from "./insertSampleData.js";

process.env.JWT_SECRET ??= crypto.randomBytes(48).toString("hex");

const database = await MongoMemoryServer.create();
await connectDatabase(database.getUri("demo"));

const samplePassword = crypto.randomBytes(6).toString("hex");
await insertSampleData(samplePassword);

app.listen(4100, () => {
  console.log("Demo backend running on http://localhost:4100");
  console.log(`Sample restaurant login: sample1@example.com, password ${samplePassword}`);
});
