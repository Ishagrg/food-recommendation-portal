import mongoose from "mongoose";
import { HttpError } from "./errors.js";

// Checks data against a zod schema and returns the clean version.
// Fields that are not in the schema (such as "approved") are thrown away.
export function check(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (!result.success) throw new HttpError(400, result.error.issues[0].message);
  return result.data;
}

// The same check as middleware, for the request body.
export function validateBody(schema) {
  return (req, res, next) => {
    req.body = check(schema, req.body);
    next();
  };
}

// Use with router.param: refuses ids that are not MongoDB ids.
export function checkId(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, "Not found");
  next();
}
