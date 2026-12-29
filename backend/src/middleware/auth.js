import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError } from "./errors.js";

export function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Checks the token and puts the logged-in account in req.user.
export async function requireLogin(req, res, next) {
  const [type, token] = (req.headers.authorization ?? "").split(" ");
  if (type !== "Bearer" || !token) throw new HttpError(401, "Please log in");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    throw new HttpError(401, "Your login has expired. Please log in again");
  }

  req.user = await User.findById(payload.id);
  if (!req.user) throw new HttpError(401, "Please log in");
  next();
}

// Use after requireLogin, for example: requireRole("restaurant")
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) throw new HttpError(403, "Your account cannot do this");
    next();
  };
}
