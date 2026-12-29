import Rating from "../models/Rating.js";

// Returns the average stars and number of ratings for each dish:
// Map { "dishId" => { averageRating: 4.5, ratingCount: 2 } }
export async function getRatingSummaries(dishIds) {
  const rows = await Rating.aggregate([
    { $match: { dish: { $in: dishIds } } },
    { $group: { _id: "$dish", averageRating: { $avg: "$stars" }, ratingCount: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), { averageRating: row.averageRating, ratingCount: row.ratingCount }]));
}

export const NO_RATINGS = { averageRating: null, ratingCount: 0 };
