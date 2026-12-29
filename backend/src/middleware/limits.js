import { rateLimit } from "express-rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// At most 10 failed logins per 15 minutes from one address.
export const loginLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: "Too many login attempts. Try again in 15 minutes" },
});

// At most 20 new accounts per 15 minutes from one address.
export const registerLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  message: { message: "Too many new accounts. Try again in 15 minutes" },
});
