import bcrypt from "bcrypt";
import { Router } from "express";
import { createToken, requireLogin } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { loginLimit, registerLimit } from "../middleware/limits.js";
import { validateBody } from "../middleware/validate.js";
import User from "../models/User.js";
import { loginSchema, registerSchema } from "../schemas.js";

const router = Router();

// The account details the frontend may see. The password is never included.
function publicUser(user) {
  const { _id, name, email, role, tastes, allergies } = user;
  return { _id, name, email, role, tastes, allergies };
}

router.post("/register", registerLimit, validateBody(registerSchema), async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await User.exists({ email })) throw new HttpError(409, "There is already an account with this email");

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash, role });
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

router.post("/login", loginLimit, validateBody(loginSchema), async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+password");
  const correct = user && (await bcrypt.compare(req.body.password, user.password));
  // The same message for both cases, so nobody can find out which emails exist.
  if (!correct) throw new HttpError(401, "Wrong email or password");
  res.json({ token: createToken(user), user: publicUser(user) });
});

router.get("/me", requireLogin, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;
