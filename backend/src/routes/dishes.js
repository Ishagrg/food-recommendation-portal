// The dish page, ratings and favourites, for the "user" role.
import { Router } from "express";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { checkId, validateBody } from "../middleware/validate.js";
import Dish from "../models/Dish.js";
import Favourite from "../models/Favourite.js";
import Rating from "../models/Rating.js";
import { ratingSchema } from "../schemas.js";
import { getRatingSummaries, NO_RATINGS } from "../services/ratings.js";

const router = Router();
router.use(requireLogin, requireRole("user"));

// Finds the dish. Dishes of restaurants that are not approved stay hidden.
async function loadDish(req, res, next) {
  req.dish = await Dish.findById(req.params.dishId).populate("restaurant", "-owner").lean();
  if (!req.dish?.restaurant?.approved) throw new HttpError(404, "Dish not found");
  next();
}

router.param("dishId", checkId);

router.get("/favourites", async (req, res) => {
  const favourites = await Favourite.find({ user: req.user._id })
    .sort("-createdAt")
    .populate({ path: "dish", populate: { path: "restaurant", select: "name approved isSample" } })
    .lean();
  const dishes = favourites.map((favourite) => favourite.dish).filter((dish) => dish?.restaurant?.approved);
  const ratings = await getRatingSummaries(dishes.map((dish) => dish._id));
  res.json({ dishes: dishes.map((dish) => ({ ...dish, ...(ratings.get(String(dish._id)) ?? NO_RATINGS) })) });
});

router.get("/dishes/:dishId", loadDish, async (req, res) => {
  const mine = { user: req.user._id, dish: req.dish._id };
  const [ratings, myRating, favourite] = await Promise.all([
    getRatingSummaries([req.dish._id]),
    Rating.findOne(mine),
    Favourite.exists(mine),
  ]);
  res.json({
    dish: { ...req.dish, ...(ratings.get(String(req.dish._id)) ?? NO_RATINGS) },
    myStars: myRating?.stars ?? null,
    isFavourite: Boolean(favourite),
  });
});

// A second rating by the same user replaces the first one.
router.put("/dishes/:dishId/rating", loadDish, validateBody(ratingSchema), async (req, res) => {
  await Rating.updateOne({ user: req.user._id, dish: req.dish._id }, { stars: req.body.stars }, { upsert: true, runValidators: true });
  const ratings = await getRatingSummaries([req.dish._id]);
  res.json({ myStars: req.body.stars, ...ratings.get(String(req.dish._id)) });
});

router.put("/dishes/:dishId/favourite", loadDish, async (req, res) => {
  const favourite = { user: req.user._id, dish: req.dish._id };
  await Favourite.updateOne(favourite, favourite, { upsert: true });
  res.json({ isFavourite: true });
});

router.delete("/dishes/:dishId/favourite", async (req, res) => {
  await Favourite.deleteOne({ user: req.user._id, dish: req.params.dishId });
  res.json({ isFavourite: false });
});

export default router;
