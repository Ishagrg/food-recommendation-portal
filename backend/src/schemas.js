import { z } from "zod";
import { ALLERGENS } from "./config.js";

// The rules for all data that comes from outside.

const text = (name, max) =>
  z
    .string(`${name} is missing`)
    .trim()
    .min(1, `${name} is missing`)
    .max(max, `${name} can have at most ${max} characters`);

const score = z
  .number("Each taste must be a number from 0 to 5")
  .int("Each taste must be a whole number")
  .min(0, "Each taste must be from 0 to 5")
  .max(5, "Each taste must be from 0 to 5");

const tastes = z.object({ spicy: score, sweet: score, salty: score, sour: score }, "Taste scores are missing");

const allergenList = z
  .array(z.enum(ALLERGENS, "Unknown allergen"), "The allergen list is missing")
  .transform((list) => [...new Set(list)]);

const email = z.email("Enter a valid email address").max(200, "The email address is too long").toLowerCase();

export const registerSchema = z.object({
  name: text("Name", 80),
  email,
  // bcrypt only reads the first 72 bytes of a password
  password: z
    .string("Password is missing")
    .min(8, "The password must have at least 8 characters")
    .refine((value) => Buffer.byteLength(value) <= 72, "The password is too long"),
  role: z.enum(["user", "restaurant"], "Choose what the account is for"),
});

export const loginSchema = z.object({
  email,
  password: z.string("Password is missing").min(1, "Password is missing").max(200, "Wrong email or password"),
});

export const preferencesSchema = z.object({ tastes, allergies: allergenList });

const NO_POINT = "Choose a point on the map";
const pointSchema = z.object(
  { lat: z.number(NO_POINT).min(-90, NO_POINT).max(90, NO_POINT), lng: z.number(NO_POINT).min(-180, NO_POINT).max(180, NO_POINT) },
  NO_POINT,
);

export const restaurantSchema = z.object({
  name: text("Name", 80),
  address: text("Address", 200),
  phone: text("Phone number", 20).regex(/^\+?[\d\s()-]{6,}$/, "Enter a valid phone number"),
  openingHours: text("Opening hours", 120),
  location: pointSchema,
});

export const dishSchema = z.object({
  name: text("Name", 80),
  description: text("Description", 500),
  price: z.number("Enter a price").positive("The price must be more than 0").max(1_000_000, "The price is too high"),
  ingredients: z
    .array(text("Ingredient", 60), "Ingredients are missing")
    .min(1, "Add at least one ingredient")
    .max(50, "Add at most 50 ingredients"),
  allergens: allergenList,
  vegetarian: z.boolean("Say if the dish is vegetarian"),
  tastes,
});

export const dishStatusSchema = z
  .object({
    available: z.boolean("available must be true or false"),
    allergensConfirmed: z.boolean("allergensConfirmed must be true or false"),
  })
  .partial()
  .refine((status) => Object.keys(status).length > 0, "Nothing to change");

// Everything in a web address is text, so "coerce" turns it into numbers first.
export const searchSchema = z.object({
  lat: z.coerce.number(NO_POINT).min(-90, NO_POINT).max(90, NO_POINT),
  lng: z.coerce.number(NO_POINT).min(-180, NO_POINT).max(180, NO_POINT),
  distance: z.coerce
    .number("Choose a distance")
    .min(0.5, "The distance must be at least 0.5 km")
    .max(50, "The distance can be at most 50 km"),
  maxPrice: z.coerce.number("The maximum price must be a number").positive("The maximum price must be more than 0").optional(),
  vegetarian: z.enum(["true", "false"], "vegetarian must be true or false").default("false"),
});

export const ratingSchema = z.object({
  stars: z
    .number("Choose 1 to 5 stars")
    .int("Choose 1 to 5 stars")
    .min(1, "Choose 1 to 5 stars")
    .max(5, "Choose 1 to 5 stars"),
});
