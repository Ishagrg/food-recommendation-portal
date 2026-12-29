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
