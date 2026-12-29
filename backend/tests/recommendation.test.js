// Tests for the score and the allergy filter. No database needed.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  averageTastes,
  canBeRecommended,
  cosineSimilarity,
  distanceScore,
  NEUTRAL,
  ratingScore,
  recommend,
  scoreDish,
  WEIGHTS,
} from "../src/services/recommendation.js";

const tastes = (spicy, sweet, salty, sour) => ({ spicy, sweet, salty, sour });
const almost = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.0001, `${actual} should be ${expected}`);

// A dish that passes every filter. Each test changes only what it needs.
const makeDish = (changes = {}) => ({
  name: "Test dish",
  price: 200,
  tastes: tastes(5, 0, 0, 0),
  vegetarian: true,
  allergens: [],
  allergensConfirmed: true,
  available: true,
  distance: 1000,
  averageRating: null,
  restaurant: { approved: true },
  ...changes,
});
const user = { tastes: tastes(5, 0, 0, 0), allergies: [] };
const filters = { maxDistance: 5000, maxPrice: undefined, vegetarian: false };

describe("the parts of the score", () => {
  it("weights add up to 1", () => {
    almost(Object.values(WEIGHTS).reduce((sum, weight) => sum + weight), 1);
  });

  it("taste: same balance is 1, nothing in common is 0", () => {
    almost(cosineSimilarity(tastes(4, 2, 0, 0), tastes(2, 1, 0, 0)), 1);
    almost(cosineSimilarity(tastes(5, 0, 0, 0), tastes(0, 5, 0, 0)), 0);
  });

  it("taste: gives the value we calculated by hand", () => {
    // (3*4 + 0*3) / (3 * 5) = 0.8
    almost(cosineSimilarity(tastes(3, 0, 0, 0), tastes(4, 3, 0, 0)), 0.8);
  });

  it("taste: is neutral when all scores are 0", () => {
    assert.equal(cosineSimilarity(tastes(0, 0, 0, 0), tastes(5, 1, 2, 0)), NEUTRAL);
  });

  it("distance: closer is better", () => {
    assert.equal(distanceScore(0, 5000), 1);
    assert.equal(distanceScore(2500, 5000), 0.5);
    assert.equal(distanceScore(5000, 5000), 0);
  });

  it("rating: 1 to 5 stars becomes 0 to 1, and no ratings is neutral", () => {
    assert.equal(ratingScore(1), 0);
    assert.equal(ratingScore(3), 0.5);
    assert.equal(ratingScore(5), 1);
    assert.equal(ratingScore(null), NEUTRAL);
  });

  it("past likes: is the average of the liked dishes, or null", () => {
    assert.deepEqual(averageTastes([tastes(4, 0, 2, 0), tastes(2, 0, 4, 0)]), tastes(3, 0, 3, 0));
    assert.equal(averageTastes([]), null);
  });
});

describe("the total score", () => {
  it("adds the four parts with their weights", () => {
    const dish = makeDish({ distance: 2500, averageRating: 5 });
    const { score } = scoreDish(dish, user, tastes(0, 5, 0, 0), 5000);
    // taste 1, distance 0.5, rating 1, past likes 0
    almost(score, 0.5 * 1 + 0.2 * 0.5 + 0.2 * 1 + 0.1 * 0);
  });

  it("uses neutral values for a new user and an unrated dish", () => {
    const { score } = scoreDish(makeDish({ distance: 0 }), user, null, 5000);
    almost(score, 0.5 + 0.2 + 0.2 * NEUTRAL + 0.1 * NEUTRAL);
  });

  it("puts the best match first and gives a reason", () => {
    const dishes = [makeDish({ name: "Sweet", tastes: tastes(0, 5, 0, 0) }), makeDish({ name: "Spicy" })];
    const result = recommend({ dishes, user, likedDishes: [], filters });
    assert.deepEqual(result.map((dish) => dish.name), ["Spicy", "Sweet"]);
    assert.equal(result[0].reason, "Matches your spicy taste");
    assert.notEqual(result[1].reason, "Matches your spicy taste");
  });

  it("past likes can change the order", () => {
    const sweet = makeDish({ name: "Sweet", tastes: tastes(0, 5, 0, 0) });
    const salty = makeDish({ name: "Salty", tastes: tastes(0, 0, 5, 0) });
    const result = recommend({ dishes: [sweet, salty], user, likedDishes: [tastes(0, 0, 4, 0)], filters });
    assert.equal(result[0].name, "Salty");
  });
});

describe("the allergy filter", () => {
  const allergic = { ...user, allergies: ["milk"] };

  it("removes a dish with the user's allergen", () => {
    assert.equal(canBeRecommended(makeDish({ allergens: ["gluten", "milk"] }), allergic, filters), false);
  });

  it("removes a dish with unconfirmed allergens, even if none are listed", () => {
    assert.equal(canBeRecommended(makeDish({ allergensConfirmed: false }), allergic, filters), false);
  });

  it("keeps a confirmed dish without the user's allergen", () => {
    assert.equal(canBeRecommended(makeDish({ allergens: ["gluten"] }), allergic, filters), true);
  });

  it("keeps an unconfirmed dish for a user without allergies", () => {
    assert.equal(canBeRecommended(makeDish({ allergensConfirmed: false }), user, filters), true);
  });
});

describe("the other filters", () => {
  const removed = (changes, changedFilters = {}) =>
    assert.equal(canBeRecommended(makeDish(changes), user, { ...filters, ...changedFilters }), false);

  it("removes unavailable dishes", () => removed({ available: false }));
  it("removes dishes from restaurants that are not approved", () => removed({ restaurant: { approved: false } }));
  it("removes dishes that are too far away", () => removed({ distance: 5001 }));
  it("removes dishes that are too expensive", () => removed({ price: 201 }, { maxPrice: 200 }));
  it("removes meat dishes when the user wants vegetarian", () => removed({ vegetarian: false }, { vegetarian: true }));
  it("keeps a dish that fits exactly", () => {
    assert.equal(canBeRecommended(makeDish({ distance: 5000, price: 200 }), user, { ...filters, maxPrice: 200 }), true);
  });
});
