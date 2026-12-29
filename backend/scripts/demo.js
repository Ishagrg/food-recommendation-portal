// Runs the backend with a temporary database in memory, for a quick try-out
// without MongoDB Atlas. All data is gone when you stop it.
// Use it only on your own computer: npm run demo
import crypto from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import { connectDatabase } from "../src/db.js";

process.env.JWT_SECRET ??= crypto.randomBytes(48).toString("hex");

const database = await MongoMemoryServer.create();
await connectDatabase(database.getUri("demo"));

app.listen(4100, () => console.log("Demo backend running on http://localhost:4100"));
