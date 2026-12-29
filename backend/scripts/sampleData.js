// SAMPLE DATA: these restaurants, dishes and prices are fictional.
// Replace them with real menus, or remove them with: npm run seed:remove

// tastes: [spicy, sweet, salty, sour] from 0 to 5
const dish = (name, price, tastes, vegetarian, allergens, ingredients, description, allergensConfirmed = true) => {
  const [spicy, sweet, salty, sour] = tastes;
  return { name, price, tastes: { spicy, sweet, salty, sour }, vegetarian, allergens, ingredients, description, allergensConfirmed };
};

export const sampleRestaurants = [
  {
    name: "Asan Blue Door",
    address: "Asan, Kathmandu",
    lat: 27.7078,
    lng: 85.3122,
    dishes: [
      dish("Chatamari", 220, [2, 0, 3, 1], false, ["eggs"], ["rice flour", "minced chicken", "egg", "onion", "coriander"], "A thin rice crepe with minced chicken and egg."),
      dish("Yomari", 160, [0, 5, 0, 0], true, ["sesame", "milk"], ["rice flour", "molasses", "sesame", "milk solids"], "A steamed rice dumpling filled with molasses and sesame."),
      dish("Sukuti", 420, [5, 0, 5, 2], false, ["mustard"], ["dried buffalo meat", "chilli", "garlic", "mustard oil", "lemon"], "Dried spiced meat tossed with chilli and garlic."),
      dish("Aloo tama", 240, [3, 0, 3, 5], true, ["mustard"], ["potato", "bamboo shoot", "black-eyed peas", "mustard oil", "turmeric"], "A sour soup of bamboo shoot, potato and beans."),
      dish("Gundruk soup", 180, [2, 0, 3, 5], true, ["mustard"], ["fermented leafy greens", "tomato", "onion", "mustard oil"], "A light soup of fermented greens.", false),
    ],
  },
  {
    name: "Paper Lantern Momo",
    address: "Thamel, Kathmandu",
    lat: 27.7154,
    lng: 85.3107,
    dishes: [
      dish("Chicken momo", 230, [3, 0, 3, 2], false, ["gluten", "sesame", "soy"], ["wheat flour", "chicken", "onion", "ginger", "soy sauce", "sesame"], "Steamed dumplings with a tomato and sesame dip."),
      dish("Thukpa", 260, [3, 0, 4, 1], false, ["gluten", "soy", "celery"], ["wheat noodles", "chicken", "carrot", "celery", "soy sauce"], "Noodle soup with chicken and vegetables."),
      dish("Chow mein", 210, [2, 1, 4, 1], false, ["gluten", "soy", "eggs"], ["egg noodles", "chicken", "cabbage", "soy sauce"], "Stir-fried noodles with chicken and cabbage."),
      dish("Spring rolls", 190, [1, 1, 3, 1], true, ["gluten", "soy"], ["wheat wrapper", "cabbage", "carrot", "soy sauce"], "Crisp rolls filled with vegetables."),
      dish("Hot and sour soup", 200, [4, 1, 3, 5], true, ["soy", "gluten"], ["tofu", "mushroom", "vinegar", "soy sauce", "white pepper"], "A thick soup with tofu, vinegar and pepper.", false),
    ],
  },
  {
    name: "Brass Plate",
    address: "Mangal Bazaar, Patan",
    lat: 27.6735,
    lng: 85.3250,
    dishes: [
      dish("Chana masala", 240, [4, 1, 3, 3], true, [], ["chickpeas", "tomato", "onion", "garam masala", "dried mango powder"], "Chickpeas in a spiced tomato sauce."),
      dish("Palak paneer", 320, [2, 1, 3, 1], true, ["milk"], ["spinach", "paneer", "cream", "garlic", "cumin"], "Soft cheese in a smooth spinach sauce."),
      dish("Garlic naan", 90, [0, 1, 2, 0], true, ["gluten", "milk"], ["wheat flour", "yoghurt", "garlic", "butter"], "Flatbread from the clay oven with garlic butter."),
      dish("Aloo gobi", 220, [3, 0, 3, 1], true, [], ["potato", "cauliflower", "turmeric", "cumin", "coriander"], "Potato and cauliflower fried with spices."),
      dish("Kheer", 150, [0, 5, 0, 0], true, ["milk", "nuts"], ["rice", "milk", "sugar", "cardamom", "almonds"], "Slow-cooked rice pudding with cardamom."),
    ],
  },
  {
    name: "Copper Handi",
    address: "Boudha, Kathmandu",
    lat: 27.7205,
    lng: 85.3598,
    dishes: [
      dish("Tandoori chicken", 480, [4, 0, 4, 2], false, ["milk", "mustard"], ["chicken", "yoghurt", "chilli", "mustard oil", "lemon"], "Chicken marinated in yoghurt and roasted in a clay oven."),
      dish("Butter chicken", 460, [2, 3, 3, 1], false, ["milk", "nuts"], ["chicken", "tomato", "butter", "cream", "cashews"], "Roast chicken in a creamy tomato sauce."),
      dish("Chicken biryani", 420, [4, 0, 4, 1], false, ["milk"], ["basmati rice", "chicken", "yoghurt", "fried onion", "saffron"], "Layered rice and chicken with whole spices."),
      dish("Paneer butter masala", 380, [2, 3, 3, 1], true, ["milk", "nuts"], ["paneer", "tomato", "butter", "cream", "cashews"], "Soft cheese in a creamy tomato sauce."),
      dish("Lassi", 140, [0, 4, 0, 3], true, ["milk"], ["yoghurt", "sugar", "cardamom"], "A cold yoghurt drink with cardamom."),
    ],
  },
  {
    name: "Courtyard Chaat",
    address: "Basantapur, Kathmandu",
    lat: 27.7040,
    lng: 85.3075,
    dishes: [
      dish("Pani puri", 100, [4, 2, 3, 5], true, ["gluten"], ["semolina shells", "potato", "chickpeas", "tamarind", "mint"], "Crisp shells filled with potato and sour, spicy water."),
      dish("Samosa", 60, [3, 0, 3, 1], true, ["gluten"], ["wheat flour", "potato", "peas", "cumin", "chilli"], "Fried pastry with a spiced potato filling."),
      dish("Bhel puri", 120, [3, 3, 3, 4], true, ["gluten", "peanuts"], ["puffed rice", "potato", "onion", "peanuts", "tamarind"], "Puffed rice with onion, peanuts and tamarind."),
      dish("Jalebi", 80, [0, 5, 0, 1], true, ["gluten"], ["wheat flour", "sugar", "saffron"], "Crisp fried spirals in sugar syrup."),
      dish("Gulab jamun", 110, [0, 5, 0, 0], true, ["milk", "gluten"], ["milk solids", "wheat flour", "sugar", "rose water"], "Soft milk dumplings in warm syrup.", false),
    ],
  },
  {
    name: "Banana Leaf Lane",
    address: "New Baneshwor, Kathmandu",
    lat: 27.6915,
    lng: 85.3420,
    dishes: [
      dish("Masala dosa", 250, [3, 0, 3, 2], true, ["mustard"], ["rice", "lentils", "potato", "mustard seeds", "curry leaves"], "A crisp rice and lentil crepe with spiced potato."),
      dish("Idli", 160, [1, 0, 2, 2], true, [], ["rice", "lentils", "coconut"], "Steamed rice cakes with coconut chutney."),
      dish("Vada pav", 130, [4, 0, 3, 1], true, ["gluten", "mustard"], ["bread roll", "potato", "chickpea flour", "mustard seeds", "chilli"], "A spiced potato fritter in a soft roll."),
      dish("Pav bhaji", 210, [4, 1, 4, 2], true, ["gluten", "milk"], ["bread roll", "potato", "tomato", "peas", "butter"], "Mashed vegetable curry with buttered rolls."),
      dish("Sambar", 170, [3, 1, 3, 4], true, ["mustard"], ["lentils", "tamarind", "drumstick", "carrot", "mustard seeds"], "A sour lentil and vegetable stew."),
    ],
  },
  {
    name: "Brick Oven Yard",
    address: "Lazimpat, Kathmandu",
    lat: 27.7228,
    lng: 85.3207,
    dishes: [
      dish("Margherita pizza", 620, [0, 1, 4, 2], true, ["gluten", "milk"], ["wheat flour", "tomato", "mozzarella", "basil"], "Tomato, mozzarella and basil on a thin base."),
      dish("Carbonara", 680, [1, 0, 5, 0], false, ["gluten", "eggs", "milk"], ["spaghetti", "egg", "hard cheese", "cured pork", "black pepper"], "Spaghetti with egg, cheese and cured pork."),
      dish("Lasagne", 720, [1, 1, 4, 1], false, ["gluten", "milk", "eggs", "celery"], ["pasta sheets", "minced beef", "tomato", "celery", "milk", "cheese"], "Baked layers of pasta, meat sauce and cheese."),
      dish("Bruschetta", 340, [0, 1, 3, 3], true, ["gluten"], ["bread", "tomato", "garlic", "olive oil", "basil"], "Toasted bread with tomato, garlic and basil."),
      dish("Tiramisu", 380, [0, 5, 0, 1], true, ["eggs", "milk", "gluten"], ["sponge fingers", "mascarpone", "egg", "coffee", "cocoa"], "Coffee-soaked sponge with mascarpone cream."),
    ],
  },
  {
    name: "Seven Bowls",
    address: "Jhamsikhel, Patan",
    lat: 27.6785,
    lng: 85.3098,
    dishes: [
      dish("Bibimbap", 540, [3, 2, 3, 1], false, ["eggs", "soy", "sesame", "gluten"], ["rice", "beef", "egg", "spinach", "chilli paste", "sesame oil"], "Rice with vegetables, beef, egg and chilli paste."),
      dish("Ramen", 580, [1, 1, 5, 0], false, ["gluten", "soy", "eggs"], ["wheat noodles", "pork broth", "egg", "soy sauce", "spring onion"], "Noodles in a rich pork broth."),
      dish("Tteokbokki", 420, [5, 3, 3, 0], false, ["soy", "fish", "gluten"], ["rice cakes", "fish cake", "chilli paste", "soy sauce", "sugar"], "Chewy rice cakes in a sweet and very spicy sauce."),
      dish("Miso soup", 220, [0, 0, 4, 1], false, ["soy", "fish"], ["miso", "tofu", "seaweed", "fish stock"], "A light soup with tofu and seaweed."),
      dish("Sushi", 860, [1, 1, 3, 2], false, ["fish", "crustaceans", "soy", "gluten"], ["rice", "raw fish", "prawn", "rice vinegar", "soy sauce"], "A mixed plate of fish and prawn on rice.", false),
    ],
  },
  {
    name: "Lemongrass Lane",
    address: "Naxal, Kathmandu",
    lat: 27.7147,
    lng: 85.3289,
    dishes: [
      dish("Pad thai", 480, [2, 3, 3, 3], false, ["peanuts", "eggs", "fish", "crustaceans"], ["rice noodles", "prawn", "egg", "peanuts", "tamarind", "fish sauce"], "Fried rice noodles with prawn, peanuts and tamarind."),
      dish("Tom yum", 460, [5, 1, 3, 5], false, ["crustaceans", "fish"], ["prawn", "lemongrass", "lime", "chilli", "fish sauce"], "A hot and sour prawn soup with lemongrass."),
      dish("Green curry", 500, [4, 2, 3, 1], false, ["fish", "crustaceans"], ["chicken", "coconut milk", "green chilli", "shrimp paste", "fish sauce"], "Chicken in coconut milk with green chilli."),
      dish("Green papaya salad", 320, [4, 2, 3, 5], false, ["peanuts", "fish"], ["green papaya", "lime", "chilli", "peanuts", "fish sauce"], "Shredded papaya with lime, chilli and peanuts."),
      dish("Mango sticky rice", 340, [0, 5, 1, 1], true, ["sesame"], ["glutinous rice", "mango", "coconut milk", "sugar", "sesame"], "Sweet coconut rice with ripe mango."),
    ],
  },
  {
    name: "Stupa View Table",
    address: "Swayambhu, Kathmandu",
    lat: 27.7140,
    lng: 85.2965,
    dishes: [
      dish("Shakshouka", 380, [3, 1, 3, 2], true, ["eggs"], ["egg", "tomato", "red pepper", "cumin", "chilli"], "Eggs cooked in a spiced tomato sauce."),
      dish("Falafel", 320, [1, 0, 3, 1], true, ["sesame"], ["chickpeas", "parsley", "garlic", "cumin", "sesame paste"], "Fried chickpea balls with sesame sauce."),
      dish("Greek salad", 360, [0, 1, 4, 3], true, ["milk"], ["tomato", "cucumber", "olives", "feta", "olive oil"], "Tomato, cucumber, olives and feta."),
      dish("Cheesecake", 330, [0, 5, 1, 1], true, ["milk", "eggs", "gluten"], ["cream cheese", "egg", "biscuit", "sugar", "butter"], "Baked cream cheese on a biscuit base."),
      dish("Lemon tart", 310, [0, 4, 0, 5], true, ["gluten", "eggs", "milk"], ["wheat flour", "butter", "egg", "lemon", "sugar"], "A crisp tart with sharp lemon cream.", false),
    ],
  },
];
