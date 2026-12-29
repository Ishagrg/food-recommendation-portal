// Settings that are used in several places.

export const TASTES = ["spicy", "sweet", "salty", "sour"];

// The 14 allergens that EU law says must be declared.
// A fixed list is safer than free text: "peanut" and "peanuts" would not match.
export const ALLERGENS = [
  "celery",
  "crustaceans",
  "eggs",
  "fish",
  "gluten",
  "lupin",
  "milk",
  "molluscs",
  "mustard",
  "nuts",
  "peanuts",
  "sesame",
  "soy",
  "sulphites",
];

// Used by the seed script to place the sample restaurants.
export const CITY = { name: "Kathmandu", lat: 27.7103, lng: 85.3222 };
