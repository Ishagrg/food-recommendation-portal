// Preferences and recommendations, for the "user" role.
import { Router } from "express";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { check, validateBody } from "../middleware/validate.js";
import Dish from "../models/Dish.js";
import Rating from "../models/Rating.js";
import Restaurant from "../models/Restaurant.js";
import { preferencesSchema, searchSchema } from "../schemas.js";
import { getRatingSummaries, NO_RATINGS } from "../services/ratings.js";
import { recommend } from "../services/recommendation.js";

const router = Router();
router.use(requireLogin, requireRole("user"));

router.put("/preferences", validateBody(preferencesSchema), async (req, res) => {
  req.user.set(req.body);
  await req.user.save();
  res.json({ tastes: req.user.tastes, allergies: req.user.allergies });
});

router.get("/recommendations", async (req, res) => {
  const search = check(searchSchema, req.query);
  const filters = {
    maxDistance: search.distance * 1000, // km to metres
    maxPrice: search.maxPrice,
    vegetarian: search.vegetarian === "true",
  };

  // 1. Approved restaurants nearby, with their distance. This uses the 2dsphere index.
  const restaurants = await Restaurant.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: [search.lng, search.lat] },
        key: "location",
        distanceField: "distance",
        maxDistance: filters.maxDistance,
        query: { approved: true },
      },
    },
    { $project: { name: 1, approved: 1, isSample: 1, distance: 1 } },
  ]);
  const restaurantById = new Map(restaurants.map((restaurant) => [String(restaurant._id), restaurant]));

  // 2. Their dishes, with ratings.
  const found = await Dish.find({ restaurant: { $in: restaurants.map((restaurant) => restaurant._id) } }).lean();
  const ratings = await getRatingSummaries(found.map((dish) => dish._id));
  const dishes = found.map((dish) => {
    const restaurant = restaurantById.get(String(dish.restaurant));
    return { ...dish, ...(ratings.get(String(dish._id)) ?? NO_RATINGS), restaurant, distance: restaurant.distance };
  });

  // 3. The tastes of dishes this user rated 4 or 5.
  const liked = await Rating.find({ user: req.user._id, stars: { $gte: 4 } }).populate("dish", "tastes").lean();
  const likedDishes = liked.filter((rating) => rating.dish).map((rating) => rating.dish.tastes);

  // 4. Filter, score and sort.
  const user = { tastes: req.user.tastes, allergies: req.user.allergies };
  res.json({ dishes: recommend({ dishes, user, likedDishes, filters }) });
});

export default router;
