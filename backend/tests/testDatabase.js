// Starts a temporary database for one test file, and helps to make accounts.
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { connectDatabase } from "../src/db.js";

process.env.JWT_SECRET = "only-for-tests";
process.env.CLIENT_URL = "http://localhost:5180";
export const { default: app } = await import("../src/app.js");

let database;

export async function startDatabase() {
  database = await MongoMemoryServer.create();
  await connectDatabase(database.getUri());
}

export async function stopDatabase() {
  await mongoose.disconnect();
  await database.stop();
}

// Returns a function that sends requests as this new account:
// const cook = await makeAccount("restaurant"); await cook("get", "/my-restaurant")
let number = 0;
export async function makeAccount(role) {
  number += 1;
  const details = { name: "Test", email: `test${number}@example.com`, password: "test-password", role };
  const { body } = await request(app).post("/api/auth/register").send(details);
  return (method, path, data) => request(app)[method](`/api${path}`).set("Authorization", `Bearer ${body.token}`).send(data);
}

export const profile = {
  name: "Test Kitchen",
  address: "Thamel, Kathmandu",
  phone: "+977 000 0000",
  openingHours: "Every day",
  location: { lat: 27.71, lng: 85.32 },
};

export const dish = {
  name: "Momo",
  description: "Steamed dumplings",
  price: 200,
  ingredients: ["flour", "chicken"],
  allergens: ["gluten"],
  vegetarian: false,
  tastes: { spicy: 3, sweet: 0, salty: 3, sour: 1 },
};
