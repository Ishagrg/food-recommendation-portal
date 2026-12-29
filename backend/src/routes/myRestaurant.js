// Everything a restaurant can do with its OWN profile and dishes.
import { Router } from "express";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { checkId, validateBody } from "../middleware/validate.js";
import Dish from "../models/Dish.js";
import Favourite from "../models/Favourite.js";
import Rating from "../models/Rating.js";
import Restaurant from "../models/Restaurant.js";
import { dishSchema, dishStatusSchema, restaurantSchema } from "../schemas.js";
import { isImage, readPhoto, uploadPhoto } from "../services/photos.js";
import { getRatingSummaries, NO_RATINGS } from "../services/ratings.js";

const router = Router();
router.use(requireLogin, requireRole("restaurant"));

// ---------- Profile ----------

router.get("/", async (req, res) => {
  res.json({ restaurant: await Restaurant.findOne({ owner: req.user._id }) });
});

// Creates the profile the first time, and changes it after that.
// restaurantSchema has no "approved" field, so sending one has no effect.
router.put("/", validateBody(restaurantSchema), async (req, res) => {
  const { location, ...details } = req.body;
  const restaurant = await Restaurant.findOneAndUpdate(
    { owner: req.user._id },
    { ...details, location: { type: "Point", coordinates: [location.lng, location.lat] } },
    { upsert: true, returnDocument: "after", runValidators: true },
  );
  res.json({ restaurant });
});

// ---------- Dishes ----------

// Finds the restaurant of the logged-in account.
async function loadMyRestaurant(req, res, next) {
  req.restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (!req.restaurant) throw new HttpError(409, "Fill in your restaurant profile first");
  next();
}

// Finds the dish, but only if it belongs to this restaurant.
async function loadMyDish(req, res, next) {
  req.dish = await Dish.findOne({ _id: req.params.dishId, restaurant: req.restaurant._id });
  if (!req.dish) throw new HttpError(404, "Dish not found");
  next();
}

router.param("dishId", checkId);
router.use("/dishes", loadMyRestaurant);

router.get("/dishes", async (req, res) => {
  const dishes = await Dish.find({ restaurant: req.restaurant._id }).sort("name").lean();
  const ratings = await getRatingSummaries(dishes.map((dish) => dish._id));
  res.json({ dishes: dishes.map((dish) => ({ ...dish, ...(ratings.get(String(dish._id)) ?? NO_RATINGS) })) });
});

router.post("/dishes", validateBody(dishSchema), async (req, res) => {
  const dish = await Dish.create({ ...req.body, restaurant: req.restaurant._id });
  res.status(201).json({ dish });
});

router.get("/dishes/:dishId", loadMyDish, (req, res) => res.json({ dish: req.dish }));

router.put("/dishes/:dishId", loadMyDish, validateBody(dishSchema), async (req, res) => {
  const { dish } = req;
  const safetyInfo = () => JSON.stringify([[...dish.ingredients], [...dish.allergens].sort()]);

  const before = safetyInfo();
  dish.set(req.body);
  // New ingredients or allergens must be confirmed again.
  if (safetyInfo() !== before) dish.allergensConfirmed = false;

  await dish.save();
  res.json({ dish });
});

// Switch "available" on or off, or confirm the allergen information.
router.patch("/dishes/:dishId", loadMyDish, validateBody(dishStatusSchema), async (req, res) => {
  req.dish.set(req.body);
  await req.dish.save();
  res.json({ dish: req.dish });
});

router.put("/dishes/:dishId/photo", loadMyDish, readPhoto, async (req, res) => {
  if (!req.file || !isImage(req.file.buffer)) throw new HttpError(400, "Choose a JPG, PNG or WebP photo");
  req.dish.photo = await uploadPhoto(req.file.buffer);
  req.dish.photoCredit = undefined; // it belonged to the old photo
  await req.dish.save();
  res.json({ dish: req.dish });
});

router.delete("/dishes/:dishId", loadMyDish, async (req, res) => {
  await req.dish.deleteOne();
  await Promise.all([Rating.deleteMany({ dish: req.dish._id }), Favourite.deleteMany({ dish: req.dish._id })]);
  res.status(204).end();
});

export default router;
