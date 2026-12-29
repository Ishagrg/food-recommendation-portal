import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middleware/errors.js";
import authRoutes from "./routes/auth.js";
import dishRoutes from "./routes/dishes.js";
import myRestaurantRoutes from "./routes/myRestaurant.js";
import userRoutes from "./routes/user.js";

const app = express();

// Render puts one proxy in front of the app. This lets us see the visitor's
// real IP address, which the login limit needs.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/my-restaurant", myRestaurantRoutes);
app.use("/api", userRoutes);
app.use("/api", dishRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
