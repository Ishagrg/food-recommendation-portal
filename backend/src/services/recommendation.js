// THE RECOMMENDATION
//
// Step 1: remove every dish that the user should not see (canBeRecommended).
// Step 2: give each remaining dish a score from 0 to 1 (scoreDish).
// Step 3: put the best score first (recommend).
//
// This file does not use the database, so it is easy to read and to test.

import { TASTES } from "../config.js";

// How much each part counts. Together they are 1.
export const WEIGHTS = { taste: 0.5, distance: 0.2, rating: 0.2, pastLikes: 0.1 };

// Used when we know nothing yet, for example when a dish has no ratings.
// It is in the middle, so the dish gets no advantage and no disadvantage.
export const NEUTRAL = 0.5;

// ---------- Step 1: the filter ----------

// filters: { maxDistance (metres), maxPrice (or undefined), vegetarian (true or false) }
export function canBeRecommended(dish, user, filters) {
  if (!dish.available) return false;
  if (!dish.restaurant.approved) return false;
  if (dish.distance > filters.maxDistance) return false;
  if (filters.maxPrice !== undefined && dish.price > filters.maxPrice) return false;
  if (filters.vegetarian && !dish.vegetarian) return false;

  if (user.allergies.length > 0) {
    // We cannot trust the allergen list until the restaurant has confirmed it.
    if (!dish.allergensConfirmed) return false;
    if (dish.allergens.some((allergen) => user.allergies.includes(allergen))) return false;
  }
  return true;
}

// ---------- Step 2: the score ----------

// Cosine similarity compares the BALANCE of two sets of tastes.
//
//                      a1*b1 + a2*b2 + a3*b3 + a4*b4
//   similarity = -------------------------------------------
//                 length of a  *  length of b
//
// 1 means the same balance, 0 means nothing in common. It can never be below 0
// here, because taste scores are never negative.
// Limit: it ignores strength. Tastes 1,1,1,1 and 5,5,5,5 give a similarity of 1.
export function cosineSimilarity(a, b) {
  let product = 0;
  let sumA = 0;
  let sumB = 0;
  for (const taste of TASTES) {
    product += a[taste] * b[taste];
    sumA += a[taste] ** 2;
    sumB += b[taste] ** 2;
  }
  // If all scores are 0 there is no balance to compare (and we cannot divide by 0).
  if (sumA === 0 || sumB === 0) return NEUTRAL;
  return Math.min(product / Math.sqrt(sumA * sumB), 1); // min: computers round, 1.0000000002 is possible
}

// 1 when the dish is right here, 0 when it is at the edge of the chosen distance.
export function distanceScore(distance, maxDistance) {
  return Math.max(0, 1 - distance / maxDistance);
}

// 1 star gives 0, 3 stars give 0.5 and 5 stars give 1.
export function ratingScore(averageRating) {
  if (averageRating === null) return NEUTRAL;
  return (averageRating - 1) / 4;
}

// The average tastes of all dishes the user rated 4 or 5, or null if there are none.
export function averageTastes(listOfTastes) {
  if (listOfTastes.length === 0) return null;
  const average = {};
  for (const taste of TASTES) {
    const sum = listOfTastes.reduce((total, tastes) => total + tastes[taste], 0);
    average[taste] = sum / listOfTastes.length;
  }
  return average;
}

export function scoreDish(dish, user, likedTastes, maxDistance) {
  const parts = {
    taste: cosineSimilarity(user.tastes, dish.tastes),
    distance: distanceScore(dish.distance, maxDistance),
    rating: ratingScore(dish.averageRating),
    pastLikes: likedTastes ? cosineSimilarity(likedTastes, dish.tastes) : NEUTRAL,
  };
  const score =
    WEIGHTS.taste * parts.taste +
    WEIGHTS.distance * parts.distance +
    WEIGHTS.rating * parts.rating +
    WEIGHTS.pastLikes * parts.pastLikes;

  return { score, parts };
}

// ---------- The short reason on the card ----------

export function explain(dish, user, parts, likedTastes) {
  // A taste that the user likes (3 or more) and the dish has (3 or more).
  // If there are several, take the one that is strongest in both.
  const shared = TASTES.filter((taste) => user.tastes[taste] >= 3 && dish.tastes[taste] >= 3);
  if (shared.length > 0) {
    const strength = (taste) => user.tastes[taste] * dish.tastes[taste];
    const strongest = shared.reduce((best, taste) => (strength(taste) > strength(best) ? taste : best));
    return `Matches your ${strongest} taste`;
  }
  if (likedTastes && parts.pastLikes >= 0.9) return "Similar to dishes you liked";
  if (dish.averageRating !== null && dish.averageRating >= 4) return "Rated highly by other people";
  if (dish.distance <= 1000) return "Close to you";
  return "Fits your filters";
}

// ---------- Step 3: everything together ----------

// dishes:      dishes with restaurant, distance (metres) and averageRating
// user:        { tastes, allergies }
// likedDishes: the tastes of dishes the user rated 4 or 5
export function recommend({ dishes, user, likedDishes, filters }) {
  const likedTastes = averageTastes(likedDishes);

  return dishes
    .filter((dish) => canBeRecommended(dish, user, filters))
    .map((dish) => {
      const { score, parts } = scoreDish(dish, user, likedTastes, filters.maxDistance);
      return { ...dish, score, parts, reason: explain(dish, user, parts, likedTastes) };
    })
    .sort((a, b) => b.score - a.score);
}
