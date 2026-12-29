import { CURRENCY, TASTES } from "./config.js";

export function formatPrice(price) {
  return `${CURRENCY} ${price.toLocaleString("en")}`;
}

// The backend sends distances in metres.
export function formatDistance(metres) {
  if (metres < 1000) return `${Math.round(metres / 10) * 10} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}

export function restaurantName(restaurant) {
  return restaurant.isSample ? `${restaurant.name} (sample)` : restaurant.name;
}

export function capitalise(word) {
  return word[0].toUpperCase() + word.slice(1);
}

// "Spicy", "Sweet"... or null when the dish has no taste scores.
export function strongestTaste(tastes) {
  const strongest = TASTES.reduce((best, taste) => (tastes[taste] > tastes[best] ? taste : best));
  return tastes[strongest] > 0 ? capitalise(strongest) : null;
}
