/**
 * FESEKAA Catalog Data & Asset Mapping
 * - Preserves exact 17 documented restaurants (do not invent an 18th).
 * - Implements Base Meal + RestaurantOffer model using visually inspected assets.
 * - Preserves r-3m-za8lool and r-seasite as non-orderable listings.
 * - Uses illustrative EGP pricing on RestaurantOffer records only (unverified live menu prices).
 */

export const WELCOME_IMAGES = [
  "./images/welcome-slide-1.jpeg",
  "./images/welcome-slide-2.jpeg",
  "./images/welcome-slide-3.jpeg",
  "./images/welcome-slide-4.jpeg",
];

export const AVATAR_ASSETS = {
  avatar_male: {
    key: "avatar_male",
    label: "Male",
    src: "./images/avatar_male.jfif",
    alt: "Male profile avatar",
  },
  avatar_female: {
    key: "avatar_female",
    label: "Female",
    src: "./images/avatar_female.jfif",
    alt: "Female profile avatar",
  },
};

export const BRAND_LOGOS = {
  light: "./images/dark-logo.jpeg",
  dark: "./images/light-logo.jpeg",
};

/**
 * Approved core meal categories displayed when offers exist.
 */
export const MEAL_CATEGORIES = [
  "All",
  "Burgers",
  "Pizza",
  "Pasta",
  "Chicken",
  "Seafood",
  "Sandwiches",
  "Desserts",
  "Breakfast",
  "Drinks",
];

export const RESTAURANTS = [
  {
    id: "r-3m-samir",
    name: "3m Samir",
    type: "Savory & Sweet Feteer",
    area: "Sporting",
    logo: "./images/3m_samir.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-3m-za8lool",
    name: "3m Za8lool",
    type: "Egyptian Breakfast",
    area: "Azarita",
    logo: "./images/3m_za8lof_logo..jfif",
    orderable: false,
    menuStatus: "verified",
  },
  {
    id: "r-maestro",
    name: "Maestro Burger",
    type: "Burgers",
    area: "Raml Station",
    logo: "./images/maestro_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-koshary-el-tahrir",
    name: "Koshary El Tahrir",
    type: "Egyptian Classics",
    area: "Alexandria",
    logo: "./images/eltahrir_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-ma-sera",
    name: "Ma Sera",
    type: "Italian & Pizza",
    area: "Attarin (Fouad)",
    logo: "./images/masera_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-seasite",
    name: "Sea Site Cafe",
    type: "Cafe & Restaurant",
    area: "Gleem / San Stefano",
    logo: "./images/seadab_logo.jfif",
    orderable: false,
    menuStatus: "pending",
  },
  {
    id: "r-talaat",
    name: "Talaat Patisserie",
    type: "Sweets & Bakery",
    area: "Alexandria",
    logo: "./images/talaat_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-oishi",
    name: "Oishi Sushi",
    type: "Japanese & Asian",
    area: "Stanley",
    logo: "./images/oishi_logo.png",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-buffalo",
    name: "Buffalo Burger",
    type: "Burgers",
    area: "Mostafa Kamel",
    logo: "./images/buffalo-burger_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-classique",
    name: "Classique",
    type: "Patisserie & Bakery",
    area: "Mansheya El Bahriya",
    logo: "./images/Classique-logo.jfif",
    orderable: true,
    menuStatus: "pending",
  },
  {
    id: "r-el-baraka",
    name: "El Baraka Fried Chicken",
    type: "Fried Chicken",
    area: "El Bahriya",
    logo: "./images/elbaraka_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-gad",
    name: "GAD",
    type: "Egyptian & Fast Food",
    area: "Alexandria",
    logo: "./images/gad_logo.jfif",
    orderable: true,
    menuStatus: "pending",
  },
  {
    id: "r-kadoura",
    name: "Kadoura",
    type: "Seafood",
    area: "El Bahriya",
    logo: "./images/kadoura_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-kebda-el-fallah",
    name: "Kebda El Fallah",
    type: "Alexandrian Sandwiches",
    area: "Attarin",
    logo: "./images/kebdaelfallah_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-mohamed-ahmed",
    name: "Mohamed Ahmed",
    type: "Egyptian Breakfast",
    area: "Raml Station",
    logo: "./images/mohamed_ahmed_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-santa-lucia",
    name: "Santa Lucia",
    type: "Italian Kitchen",
    area: "Raml Station",
    logo: "./images/santalucia_logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
  {
    id: "r-zephere",
    name: "Zephere Seafood",
    type: "Seafood",
    area: "El Max",
    logo: "./images/Zephere_Seafood_Logo.jfif",
    orderable: true,
    menuStatus: "verified",
  },
];

/**
 * Base Meals (shared conceptual dishes; prices & availability live on RESTAURANT_OFFERS).
 * Every image path was visually verified on contact sheets 1–4.
 */
export const MEALS = [
  // Burgers & Sides
  {
    id: "meal-classic-beef-burger",
    name: "Classic Beef Burger",
    image: "./images/classic_beef_burger.avif",
    categories: ["Burgers", "Sandwiches"],
    description: "Grilled beef patty with cheddar, lettuce, tomato, and onion on a toasted bun.",
  },
  {
    id: "meal-crispy-chicken-burger",
    name: "Crispy Chicken Burger",
    image: "./images/crispy_chicken_burger.jfif",
    categories: ["Burgers", "Chicken", "Sandwiches"],
    description: "Golden crispy fried chicken breast with fresh greens and pickles in a sesame bun.",
  },
  {
    id: "meal-double-cheeseburger",
    name: "Double Cheeseburger",
    image: "./images/double_cheeseburger.jfif",
    categories: ["Burgers", "Sandwiches"],
    description: "Double beef patties layered with melted cheese and signature burger sauce.",
  },
  {
    id: "meal-potato-chips",
    name: "Crispy French Fries",
    image: "./images/potato_chips.jpg",
    categories: ["Sandwiches", "Breakfast"],
    description: "Golden salted potato fries served warm.",
  },
  {
    id: "meal-soft-drinks",
    name: "Chilled Soft Drink",
    image: "./images/Soft_Drinks.jfif",
    categories: ["Drinks"],
    description: "Chilled canned soft drink.",
  },

  // Feteer & Pies
  {
    id: "meal-meat-feteer",
    name: "Meat Feteer",
    image: "./images/meat_feteer.jfif",
    categories: ["Sandwiches"],
    description: "Flaky layered Egyptian savory pie baked with seasoned minced meat.",
  },
  {
    id: "meal-pastrami-feteer",
    name: "Pastrami Feteer",
    image: "./images/pastrami_feteer.avif",
    categories: ["Sandwiches"],
    description: "Golden baked feteer stuffed with spiced pastrami, peppers, and tomato.",
  },
  {
    id: "meal-shawarma-feteer",
    name: "Chicken Shawarma Feteer",
    image: "./images/chicken_shawarma_feteer.jfif",
    categories: ["Sandwiches", "Chicken"],
    description: "Savory layered feteer filled with spiced chicken shawarma and garlic drizzle.",
  },
  {
    id: "meal-meshaltet",
    name: "Feteer Meshaltet",
    image: "./images/meshaltet.jfif",
    categories: ["Breakfast", "Desserts"],
    description: "Traditional flaky Egyptian meshaltet served with honey and dips.",
  },
  {
    id: "meal-sweet-feteer-cho",
    name: "Chocolate Sweet Feteer",
    image: "./images/sweet_feteer_cho.jfif",
    categories: ["Desserts"],
    description: "Warm sweet layered feteer topped generously with chocolate spread.",
  },
  {
    id: "meal-sweet-feteer-su",
    name: "Powdered Sugar Sweet Feteer",
    image: "./images/sweet_feteer_su.jfif",
    categories: ["Desserts"],
    description: "Classic flaky sweet feteer dusted with fine powdered sugar.",
  },

  // Pizza & Italian Pasta
  {
    id: "meal-margherita-pizza",
    name: "Margherita Pizza",
    image: "./images/margherita_pizza.avif",
    categories: ["Pizza"],
    description: "Artisanal crust topped with tomato sauce, melted mozzarella, and fresh basil.",
  },
  {
    id: "meal-pepperoni-pizza",
    name: "Pepperoni Pizza",
    image: "./images/pepperoni_pizza.jfif",
    categories: ["Pizza"],
    description: "Stone-baked pizza layered with tomato sauce, mozzarella, and pepperoni slices.",
  },
  {
    id: "meal-sausage-pizza",
    name: "Sausage Pizza",
    image: "./images/sausage_pizza.jpg",
    categories: ["Pizza"],
    description: "Oven-baked cheese pizza topped with seasoned sausage slices.",
  },
  {
    id: "meal-pastrami-pizza",
    name: "Pastrami Pizza",
    image: "./images/pastrami_pizza.webp",
    categories: ["Pizza"],
    description: "Alexandrian-style pizza topped with spiced pastrami, green peppers, and olives.",
  },
  {
    id: "meal-chicken-ranch-pizza",
    name: "Chicken Ranch Pizza",
    image: "./images/chicken_ranch_pizza.jfif",
    categories: ["Pizza", "Chicken"],
    description: "Grilled chicken pizza finished with a creamy ranch swirl.",
  },
  {
    id: "meal-chicken-alfredo-pasta",
    name: "Chicken Alfredo Pasta",
    image: "./images/chicken_alfredo_pasta.jfif",
    categories: ["Pasta", "Chicken"],
    description: "Penne pasta tossed with seasoned chicken pieces in a creamy white sauce.",
  },
  {
    id: "meal-fettuccine-alfredo",
    name: "Fettuccine Alfredo",
    image: "./images/Fettuccine_Alfredo.jfif",
    categories: ["Pasta"],
    description: "Silky fettuccine ribbons coated in rich parmesan cream sauce.",
  },
  {
    id: "meal-carbonara",
    name: "Creamy Spaghetti Carbonara",
    image: "./images/Creamy_Spaghetti_Carbonara.avif",
    categories: ["Pasta"],
    description: "Spaghetti tossed in a creamy savory sauce with crispy beef bits.",
  },
  {
    id: "meal-lasagna",
    name: "Lasagna Bolognese",
    image: "./images/Lasagna_Bolognese.avif",
    categories: ["Pasta"],
    description: "Baked layered pasta sheets with rich meat ragu and melted cheese.",
  },
  {
    id: "meal-risotto",
    name: "Herb & Cheese Risotto",
    image: "./images/risotto.jfif",
    categories: ["Pasta"],
    description: "Slow-cooked creamy Italian rice finished with herbs.",
  },

  // Koshary & Egyptian Classics
  {
    id: "meal-koshary-classic",
    name: "Classic Koshary",
    image: "./images/Kosharyl.jfif",
    categories: ["Pasta"],
    description: "Traditional Egyptian bowl of rice, pasta, lentils, chickpeas, crispy onions, and spiced tomato sauce.",
  },
  {
    id: "meal-eltahrir-koshary",
    name: "El Tahrir Koshary Bowl",
    image: "./images/eltahrir_koshary_bowl.jfif",
    categories: ["Pasta"],
    description: "Signature Koshary El Tahrir bowl served with signature tomato sauce and crispy onions.",
  },
  {
    id: "meal-chicken-casserole",
    name: "Chicken Pasta Casserole",
    image: "./images/Chicken_Casserole.jfif",
    categories: ["Pasta", "Chicken"],
    description: "Oven-baked Egyptian pasta casserole topped with seasoned chicken and tomato sauce.",
  },
  {
    id: "meal-egyptian-baked-pasta",
    name: "Macaroni Bechamel",
    image: "./images/Egyptian_baked_pasta.jfif",
    categories: ["Pasta"],
    description: "Egyptian baked macaroni layered with seasoned beef and creamy golden bechamel.",
  },

  // Fried Chicken (El Baraka)
  {
    id: "meal-elbaraka-baik",
    name: "El Baraka Baik Meal",
    image: "./images/elbaraka_baik_meal.jfif",
    categories: ["Chicken"],
    description: "Crispy broasted chicken box served with fries and garlic sauce.",
  },
  {
    id: "meal-elbaraka-fattah",
    name: "El Baraka Chicken Fattah",
    image: "./images/elbaraka_fattah.jfif",
    categories: ["Chicken"],
    description: "Seasoned rice bowl topped with crispy chicken bites and cheese sauce.",
  },
  {
    id: "meal-elbaraka-grilled",
    name: "El Baraka Grilled Chicken",
    image: "./images/elbaraka_grilled_chicken.jfif",
    categories: ["Chicken"],
    description: "Spiced grilled chicken platter served with seasoned rice and garlic dip.",
  },
  {
    id: "meal-elbaraka-pimso",
    name: "El Baraka Pimso Bowl",
    image: "./images/elbaraka_pimso.jfif",
    categories: ["Chicken"],
    description: "Glazed crispy chicken bites over seasoned rice and fries.",
  },

  // Asian & Sushi (Oishi)
  {
    id: "meal-sushi-platter",
    name: "Sushi Platter",
    image: "./images/sushi_platter.jfif",
    categories: ["Seafood"],
    description: "Assorted nigiri and maki sushi platter prepared fresh with ginger and wasabi.",
  },
  {
    id: "meal-sushi-rolls",
    name: "Signature Sushi Rolls",
    image: "./images/sushi_rolls.jfif",
    categories: ["Seafood"],
    description: "Crisp cucumber and salmon maki rolls dusted with sesame seeds.",
  },
  {
    id: "meal-sashimi",
    name: "Fresh Salmon Sashimi",
    image: "./images/sashimi.jfif",
    categories: ["Seafood"],
    description: "Chilled sliced fresh salmon served with soy sauce and wasabi.",
  },
  {
    id: "meal-asian-noodles",
    name: "Asian Stir-Fry Noodles",
    image: "./images/Asian_noodles.jfif",
    categories: ["Pasta"],
    description: "Wok-tossed noodles with crisp seasonal vegetables and savory glaze.",
  },
  {
    id: "meal-pad-thai",
    name: "Shrimp Pad Thai",
    image: "./images/Pad_Thai.avif",
    categories: ["Pasta", "Seafood"],
    description: "Classic stir-fried rice noodles with shrimp, crushed peanuts, and lime.",
  },
  {
    id: "meal-spring-rolls",
    name: "Fresh Spring Rolls",
    image: "./images/spring_rolls.jfif",
    categories: ["Sandwiches"],
    description: "Delicate rice-paper spring rolls filled with vegetables and shrimp.",
  },
  {
    id: "meal-teriyaki-bowl",
    name: "Teriyaki Chicken Bowl",
    image: "./images/Teriyaki_Chicken_Bowl.avif",
    categories: ["Chicken"],
    description: "Tender glazed teriyaki chicken served over crisp greens and cabbage.",
  },
  {
    id: "meal-veg-fried-rice",
    name: "Vegetable Fried Rice",
    image: "./images/Vegetable_Fried_Rice.jfif",
    categories: ["Breakfast"],
    description: "Fragrant wok-fried rice tossed with mixed vegetables and herbs.",
  },

  // Seafood (Kadoura & Zephere)
  {
    id: "meal-fried-fish",
    name: "Crispy Fried Fish",
    image: "./images/fried_fish.jfif",
    categories: ["Seafood"],
    description: "Whole seasoned crispy fried fish served with lemon and dipping sauce.",
  },
  {
    id: "meal-grilled-fish",
    name: "Charcoal Grilled Fish",
    image: "./images/grilled_fish.jfif",
    categories: ["Seafood"],
    description: "Whole herb-marinated fish grilled over open flame.",
  },
  {
    id: "meal-salmon",
    name: "Pan-Seared Salmon",
    image: "./images/salmon.avif",
    categories: ["Seafood"],
    description: "Seared salmon fillet topped with fresh diced salsa over savory glaze.",
  },
  {
    id: "meal-shrimp-scampi",
    name: "Garlic Butter Shrimp",
    image: "./images/shrimp_scampi.avif",
    categories: ["Seafood"],
    description: "Whole jumbo shrimp pan-roasted in garlic butter and herbs.",
  },
  {
    id: "meal-shrimp-tagine",
    name: "Alexandrian Shrimp Tagine",
    image: "./images/shrimp_tagine.jfif",
    categories: ["Seafood"],
    description: "Baked clay-pot shrimp simmered with peppers, tomatoes, and spices.",
  },
  {
    id: "meal-seafood-soup",
    name: "Creamy Seafood Soup",
    image: "./images/seafood_soup.jfif",
    categories: ["Seafood"],
    description: "Warm creamy coastal soup packed with shrimp, mussels, and fresh herbs.",
  },
  {
    id: "meal-sayadiya-rice",
    name: "Sayadiya Rice",
    image: "./images/sayadiya_rice.jfif",
    categories: ["Seafood"],
    description: "Traditional caramelized onion spiced seafood rice.",
  },

  // Alexandrian Sandwiches & Egyptian Breakfast
  {
    id: "meal-liver-sandwich",
    name: "Alexandrian Liver Sandwich",
    image: "./images/liver_sandwich.jfif",
    categories: ["Sandwiches"],
    description: "Spiced pan-seared Alexandrian beef liver in fresh bread with green chilies.",
  },
  {
    id: "meal-sausage-sandwich",
    name: "Alexandrian Sausage Sandwich",
    image: "./images/sausage_sandwich.jfif",
    categories: ["Sandwiches"],
    description: "Seasoned grilled sausage served in a soft warm roll.",
  },
  {
    id: "meal-foul-medames",
    name: "Foul Medames",
    image: "./images/foul_medames.jfif",
    categories: ["Breakfast"],
    description: "Slow-simmered fava beans dressed with oil and Egyptian spices.",
  },
  {
    id: "meal-foul-sandwich",
    name: "Foul Medames Sandwich",
    image: "./images/foul_medames_sandawich.jpg",
    categories: ["Breakfast", "Sandwiches"],
    description: "Warm Egyptian pita stuffed with seasoned foul medames.",
  },
  {
    id: "meal-taameya",
    name: "Crispy Taameya",
    image: "./images/taameya.jfif",
    categories: ["Breakfast"],
    description: "Golden sesame-crusted Egyptian fava bean falafel patties.",
  },
  {
    id: "meal-taameya-sandwich",
    name: "Taameya Sandwich",
    image: "./images/taameya_sandwich.jfif",
    categories: ["Breakfast", "Sandwiches"],
    description: "Fresh pita pocket filled with crisp taameya and salad.",
  },
  {
    id: "meal-egyptian-breakfast",
    name: "Egyptian Breakfast Platter",
    image: "./images/Egyptian_breakfast.jpg",
    categories: ["Breakfast"],
    description: "Full Alexandria morning spread with foul, taameya, bread, and pickles.",
  },

  // Desserts & Pastries (Talaat Patisserie)
  {
    id: "meal-knafeh-pistachio",
    name: "Pistachio Knafeh Rolls",
    image: "./images/Knafeh_with_pistachio.jfif",
    categories: ["Desserts"],
    description: "Crisp rolled knafeh pastries filled with roasted green pistachios.",
  },
  {
    id: "meal-om-ali",
    name: "Om Ali (Bread Pudding)",
    image: "./images/Egyptian_bread_pudding..jfif",
    categories: ["Desserts"],
    description: "Warm baked pastry milk pudding topped with toasted nuts and raisins.",
  },
  {
    id: "meal-rice-pudding",
    name: "Creamy Rice Pudding",
    image: "./images/Rice_pudding.jfif",
    categories: ["Desserts"],
    description: "Chilled velvety Egyptian rice pudding bowls.",
  },
  {
    id: "meal-semolina-cake",
    name: "Basbousa (Semolina Cake)",
    image: "./images/semolina_cake.jfif",
    categories: ["Desserts"],
    description: "Syrup-soaked semolina squares topped with crunchy almonds.",
  },
  {
    id: "meal-chocolate-eclairs",
    name: "Chocolate Eclairs",
    image: "./images/chocolate_eclairs_pastry.jfif",
    categories: ["Desserts"],
    description: "Choux pastry eclairs filled with vanilla cream and glazed in dark chocolate.",
  },
  {
    id: "meal-bakery-pastries",
    name: "Assorted Bakery Pastries",
    image: "./images/assorted_bakery_pastries_1.jfif",
    categories: ["Desserts", "Breakfast"],
    description: "Freshly baked flaky croissants and laminated breakfast pastries.",
  },
];

/**
 * Restaurant-specific offers (every offer belongs to one restaurant and one base meal).
 * Prices are illustrative EGP values stored per offer; shared base meals carry distinct prices.
 */
export const RESTAURANT_OFFERS = [
  // 3m Samir (r-3m-samir)
  { offerId: "off-samir-meat-feteer", restaurantId: "r-3m-samir", mealId: "meal-meat-feteer", price: 220, available: true },
  { offerId: "off-samir-pastrami-feteer", restaurantId: "r-3m-samir", mealId: "meal-pastrami-feteer", price: 240, available: true },
  { offerId: "off-samir-shawarma-feteer", restaurantId: "r-3m-samir", mealId: "meal-shawarma-feteer", price: 235, available: true },
  { offerId: "off-samir-meshaltet", restaurantId: "r-3m-samir", mealId: "meal-meshaltet", price: 180, available: true },
  { offerId: "off-samir-sweet-cho", restaurantId: "r-3m-samir", mealId: "meal-sweet-feteer-cho", price: 195, available: true },
  { offerId: "off-samir-sweet-su", restaurantId: "r-3m-samir", mealId: "meal-sweet-feteer-su", price: 165, available: true },

  // 3m Za8lool (r-3m-za8lool) — non-orderable demonstration listing
  { offerId: "off-za8lool-foul", restaurantId: "r-3m-za8lool", mealId: "meal-foul-medames", price: 45, available: false },
  { offerId: "off-za8lool-foul-sand", restaurantId: "r-3m-za8lool", mealId: "meal-foul-sandwich", price: 20, available: false },
  { offerId: "off-za8lool-taameya", restaurantId: "r-3m-za8lool", mealId: "meal-taameya", price: 40, available: false },
  { offerId: "off-za8lool-taameya-sand", restaurantId: "r-3m-za8lool", mealId: "meal-taameya-sandwich", price: 20, available: false },
  { offerId: "off-za8lool-fries", restaurantId: "r-3m-za8lool", mealId: "meal-potato-chips", price: 35, available: false },
  { offerId: "off-za8lool-breakfast", restaurantId: "r-3m-za8lool", mealId: "meal-egyptian-breakfast", price: 110, available: false },

  // Maestro Burger (r-maestro)
  { offerId: "off-maestro-classic", restaurantId: "r-maestro", mealId: "meal-classic-beef-burger", price: 165, available: true },
  { offerId: "off-maestro-crispy", restaurantId: "r-maestro", mealId: "meal-crispy-chicken-burger", price: 155, available: true },
  { offerId: "off-maestro-double", restaurantId: "r-maestro", mealId: "meal-double-cheeseburger", price: 225, available: true },
  { offerId: "off-maestro-fries", restaurantId: "r-maestro", mealId: "meal-potato-chips", price: 55, available: true },
  { offerId: "off-maestro-drink", restaurantId: "r-maestro", mealId: "meal-soft-drinks", price: 35, available: true },

  // Buffalo Burger (r-buffalo) — distinct offers & prices
  { offerId: "off-buffalo-classic", restaurantId: "r-buffalo", mealId: "meal-classic-beef-burger", price: 185, available: true },
  { offerId: "off-buffalo-crispy", restaurantId: "r-buffalo", mealId: "meal-crispy-chicken-burger", price: 175, available: true },
  { offerId: "off-buffalo-double", restaurantId: "r-buffalo", mealId: "meal-double-cheeseburger", price: 250, available: true },
  { offerId: "off-buffalo-fries", restaurantId: "r-buffalo", mealId: "meal-potato-chips", price: 65, available: true },
  { offerId: "off-buffalo-drink", restaurantId: "r-buffalo", mealId: "meal-soft-drinks", price: 35, available: true },

  // Koshary El Tahrir (r-koshary-el-tahrir)
  { offerId: "off-tahrir-koshary", restaurantId: "r-koshary-el-tahrir", mealId: "meal-koshary-classic", price: 75, available: true },
  { offerId: "off-tahrir-bowl", restaurantId: "r-koshary-el-tahrir", mealId: "meal-eltahrir-koshary", price: 95, available: true },
  { offerId: "off-tahrir-casserole", restaurantId: "r-koshary-el-tahrir", mealId: "meal-chicken-casserole", price: 135, available: true },
  { offerId: "off-tahrir-bechamel", restaurantId: "r-koshary-el-tahrir", mealId: "meal-egyptian-baked-pasta", price: 145, available: true },

  // Ma Sera (r-ma-sera)
  { offerId: "off-masera-margherita", restaurantId: "r-ma-sera", mealId: "meal-margherita-pizza", price: 175, available: true },
  { offerId: "off-masera-pepperoni", restaurantId: "r-ma-sera", mealId: "meal-pepperoni-pizza", price: 220, available: true },
  { offerId: "off-masera-sausage", restaurantId: "r-ma-sera", mealId: "meal-sausage-pizza", price: 215, available: true },
  { offerId: "off-masera-pastrami", restaurantId: "r-ma-sera", mealId: "meal-pastrami-pizza", price: 230, available: true },
  { offerId: "off-masera-ranch", restaurantId: "r-ma-sera", mealId: "meal-chicken-ranch-pizza", price: 245, available: true },

  // Santa Lucia (r-santa-lucia) — distinct offers & prices
  { offerId: "off-santalucia-margherita", restaurantId: "r-santa-lucia", mealId: "meal-margherita-pizza", price: 195, available: true },
  { offerId: "off-santalucia-pepperoni", restaurantId: "r-santa-lucia", mealId: "meal-pepperoni-pizza", price: 245, available: true },
  { offerId: "off-santalucia-sausage", restaurantId: "r-santa-lucia", mealId: "meal-sausage-pizza", price: 235, available: true },
  { offerId: "off-santalucia-alfredo-chicken", restaurantId: "r-santa-lucia", mealId: "meal-chicken-alfredo-pasta", price: 260, available: true },
  { offerId: "off-santalucia-fettuccine", restaurantId: "r-santa-lucia", mealId: "meal-fettuccine-alfredo", price: 235, available: true },
  { offerId: "off-santalucia-carbonara", restaurantId: "r-santa-lucia", mealId: "meal-carbonara", price: 240, available: true },
  { offerId: "off-santalucia-lasagna", restaurantId: "r-santa-lucia", mealId: "meal-lasagna", price: 275, available: true },
  { offerId: "off-santalucia-risotto", restaurantId: "r-santa-lucia", mealId: "meal-risotto", price: 250, available: true },

  // Talaat Patisserie (r-talaat)
  { offerId: "off-talaat-knafeh", restaurantId: "r-talaat", mealId: "meal-knafeh-pistachio", price: 190, available: true },
  { offerId: "off-talaat-om-ali", restaurantId: "r-talaat", mealId: "meal-om-ali", price: 110, available: true },
  { offerId: "off-talaat-rice-pudding", restaurantId: "r-talaat", mealId: "meal-rice-pudding", price: 65, available: true },
  { offerId: "off-talaat-basbousa", restaurantId: "r-talaat", mealId: "meal-semolina-cake", price: 125, available: true },
  { offerId: "off-talaat-eclairs", restaurantId: "r-talaat", mealId: "meal-chocolate-eclairs", price: 140, available: true },
  { offerId: "off-talaat-pastries", restaurantId: "r-talaat", mealId: "meal-bakery-pastries", price: 160, available: true },

  // Oishi Sushi (r-oishi)
  { offerId: "off-oishi-platter", restaurantId: "r-oishi", mealId: "meal-sushi-platter", price: 460, available: true },
  { offerId: "off-oishi-rolls", restaurantId: "r-oishi", mealId: "meal-sushi-rolls", price: 280, available: true },
  { offerId: "off-oishi-sashimi", restaurantId: "r-oishi", mealId: "meal-sashimi", price: 320, available: true },
  { offerId: "off-oishi-noodles", restaurantId: "r-oishi", mealId: "meal-asian-noodles", price: 195, available: true },
  { offerId: "off-oishi-pad-thai", restaurantId: "r-oishi", mealId: "meal-pad-thai", price: 265, available: true },
  { offerId: "off-oishi-spring-rolls", restaurantId: "r-oishi", mealId: "meal-spring-rolls", price: 120, available: true },
  { offerId: "off-oishi-teriyaki", restaurantId: "r-oishi", mealId: "meal-teriyaki-bowl", price: 235, available: true },
  { offerId: "off-oishi-fried-rice", restaurantId: "r-oishi", mealId: "meal-veg-fried-rice", price: 140, available: true },

  // El Baraka Fried Chicken (r-el-baraka)
  { offerId: "off-elbaraka-baik", restaurantId: "r-el-baraka", mealId: "meal-elbaraka-baik", price: 240, available: true },
  { offerId: "off-elbaraka-fattah", restaurantId: "r-el-baraka", mealId: "meal-elbaraka-fattah", price: 210, available: true },
  { offerId: "off-elbaraka-grilled", restaurantId: "r-el-baraka", mealId: "meal-elbaraka-grilled", price: 265, available: true },
  { offerId: "off-elbaraka-pimso", restaurantId: "r-el-baraka", mealId: "meal-elbaraka-pimso", price: 185, available: true },

  // Kadoura (r-kadoura)
  { offerId: "off-kadoura-fried-fish", restaurantId: "r-kadoura", mealId: "meal-fried-fish", price: 270, available: true },
  { offerId: "off-kadoura-grilled-fish", restaurantId: "r-kadoura", mealId: "meal-grilled-fish", price: 290, available: true },
  { offerId: "off-kadoura-salmon", restaurantId: "r-kadoura", mealId: "meal-salmon", price: 420, available: true },
  { offerId: "off-kadoura-shrimp-scampi", restaurantId: "r-kadoura", mealId: "meal-shrimp-scampi", price: 360, available: true },
  { offerId: "off-kadoura-shrimp-tagine", restaurantId: "r-kadoura", mealId: "meal-shrimp-tagine", price: 340, available: true },
  { offerId: "off-kadoura-seafood-soup", restaurantId: "r-kadoura", mealId: "meal-seafood-soup", price: 185, available: true },
  { offerId: "off-kadoura-sayadiya", restaurantId: "r-kadoura", mealId: "meal-sayadiya-rice", price: 85, available: true },

  // Zephere Seafood (r-zephere) — distinct offers & prices
  { offerId: "off-zephere-fried-fish", restaurantId: "r-zephere", mealId: "meal-fried-fish", price: 295, available: true },
  { offerId: "off-zephere-grilled-fish", restaurantId: "r-zephere", mealId: "meal-grilled-fish", price: 315, available: true },
  { offerId: "off-zephere-salmon", restaurantId: "r-zephere", mealId: "meal-salmon", price: 450, available: true },
  { offerId: "off-zephere-shrimp-scampi", restaurantId: "r-zephere", mealId: "meal-shrimp-scampi", price: 385, available: true },
  { offerId: "off-zephere-shrimp-tagine", restaurantId: "r-zephere", mealId: "meal-shrimp-tagine", price: 365, available: true },
  { offerId: "off-zephere-seafood-soup", restaurantId: "r-zephere", mealId: "meal-seafood-soup", price: 195, available: true },
  { offerId: "off-zephere-sayadiya", restaurantId: "r-zephere", mealId: "meal-sayadiya-rice", price: 90, available: true },

  // Kebda El Fallah (r-kebda-el-fallah)
  { offerId: "off-kebda-liver", restaurantId: "r-kebda-el-fallah", mealId: "meal-liver-sandwich", price: 45, available: true },
  { offerId: "off-kebda-sausage", restaurantId: "r-kebda-el-fallah", mealId: "meal-sausage-sandwich", price: 50, available: true },

  // Mohamed Ahmed (r-mohamed-ahmed)
  { offerId: "off-ma-foul", restaurantId: "r-mohamed-ahmed", mealId: "meal-foul-medames", price: 55, available: true },
  { offerId: "off-ma-foul-sand", restaurantId: "r-mohamed-ahmed", mealId: "meal-foul-sandwich", price: 25, available: true },
  { offerId: "off-ma-taameya", restaurantId: "r-mohamed-ahmed", mealId: "meal-taameya", price: 50, available: true },
  { offerId: "off-ma-taameya-sand", restaurantId: "r-mohamed-ahmed", mealId: "meal-taameya-sandwich", price: 25, available: true },
  { offerId: "off-ma-breakfast", restaurantId: "r-mohamed-ahmed", mealId: "meal-egyptian-breakfast", price: 135, available: true },
];

/**
 * Unassigned Food Assets Inventory (visually inspected from ./images/).
 * Retained in the asset inventory without fabricating unverified restaurant menus.
 */
export const UNASSIGNED_FOOD_ASSET_INVENTORY = [
  { filename: "BBQ_Pulled_Pork.avif", visualSubject: "Sliced roasted BBQ meat platter" },
  { filename: "Beef_Tacos.avif", visualSubject: "Three beef tacos with fresh toppings" },
  { filename: "Caesar_Salad.avif", visualSubject: "Grilled chicken Caesar salad" },
  { filename: "Caprese_Sandwich.avif", visualSubject: "Fresh baguette caprese sandwich" },
  { filename: "Chicken_Tikka_Masala.avif", visualSubject: "Spiced rice & tikka dish" },
  { filename: "Chicken_Tikka_Masala_Bowl.avif", visualSubject: "Curry bowl with flatbread" },
  { filename: "French_Onion_Soup.avif", visualSubject: "Creamy tomato/onion soup bowl" },
  { filename: "Fresh_Orange_Juice.jfif", visualSubject: "Pitcher of fresh orange juice" },
  { filename: "Greek_Moussaka.avif", visualSubject: "Fried triangular sambousek pastries" },
  { filename: "Iced_Coffee.jfif", visualSubject: "Tall glass of iced milk coffee" },
  { filename: "Lemon_Mint.jfif", visualSubject: "Chilled lemon mint drink" },
  { filename: "Mediterranean_Quinoa Bowl.avif", visualSubject: "Fresh quinoa salad bowl" },
  { filename: "Thai_Green_Curry.avif", visualSubject: "Red/green spiced curry bowl" },
  { filename: "Tuna_Sandwich.jfif", visualSubject: "Toasted tuna salad sandwich" },
  { filename: "Vegetable_Saute.avif", visualSubject: "Stir-fried noodles/vegetable plate" },
  { filename: "assorted_bakery_pastries_2.jfif", visualSubject: "Assorted sweets & petit-four tray" },
  { filename: "assorted_bakery_pastries_3.jfif", visualSubject: "Tray of sweet danish pastries" },
  { filename: "brazilian_cheese_sandwich.jfif", visualSubject: "Toasted melted cheese sandwich" },
  { filename: "brazilian_coffee.jfif", visualSubject: "Brazilian Coffee Stores brand emblem (logo)" },
  { filename: "brazilian_croissant.jfif", visualSubject: "Flaky butter croissant on white plate" },
  { filename: "brazilian_eclairs.jfif", visualSubject: "Platter of chocolate glazed eclairs" },
  { filename: "brazilian_hot_coffee.jfif", visualSubject: "Hot latte cup with foam art" },
  { filename: "brazilian_icedmoca_coffee.jfif", visualSubject: "Tall glass of iced mocha latte" },
  { filename: "brazilian_pastries.jfif", visualSubject: "Bakery display of croissants & pastries" },
  { filename: "brazilian_pastries_2.jfif", visualSubject: "Assorted savory and sweet pastries" },
  { filename: "brazilian_turkish_coffee.jpg", visualSubject: "Cup of traditional Turkish coffee" },
  { filename: "chicken_nuggets.jfif", visualSubject: "Crispy fried chicken nuggets with dip" },
  { filename: "chocolate_milkshake.jfif", visualSubject: "Tall glass of chocolate milkshake" },
  { filename: "hawawshi.jfif", visualSubject: "Egyptian baked spiced meat hawawshi" },
  { filename: "hish_tawook.jfif", visualSubject: "Grilled shish tawook chicken skewers" },
  { filename: "kofta_grilled.jfif", visualSubject: "Charcoal-grilled kofta skewers" },
  { filename: "mixed_grill.jfif", visualSubject: "Mixed grilled meats platter" },
  { filename: "mozzarella_sticks.jfif", visualSubject: "Fried breaded mozzarella sticks with marinara" },
  { filename: "strawberry_milkshake.jfif", visualSubject: "Glass jar of strawberry milkshake" },
];

export const ORDER_TOTAL_DURATION_MS = 360000;

export const ORDER_STATUS_SEQUENCE = [
  {
    key: "Order Placed",
    label: "Order Placed",
    delayMs: 0,
    tone: "info",
    icon: "fa-solid fa-clipboard-check",
    message: "Your order has been received.",
  },
  {
    key: "In Progress",
    label: "In Progress",
    delayMs: 120000,
    tone: "warning",
    icon: "fa-regular fa-clock",
    message: "Your order is currently in progress.",
  },
  {
    key: "Completed",
    label: "Completed",
    delayMs: ORDER_TOTAL_DURATION_MS,
    tone: "success",
    icon: "fa-solid fa-circle-check",
    message: "Your order is complete. Enjoy your meal!",
  },
];

export const FEATURED_COLLECTIONS = [
  {
    id: "col-seafood",
    title: "Coastal Seafood",
    subtitle: "Fresh catches & shrimp tagines",
    category: "Seafood",
    image: "./images/shrimp_tagine.jfif",
  },
  {
    id: "col-sandwiches",
    title: "Savory Feteer & Rolls",
    subtitle: "Alexandrian pies & street classics",
    category: "Sandwiches",
    image: "./images/pastrami_feteer.avif",
  },
  {
    id: "col-pizza",
    title: "Wood-Fired Pizza",
    subtitle: "Italian crusts & rich toppings",
    category: "Pizza",
    image: "./images/margherita_pizza.avif",
  },
  {
    id: "col-desserts",
    title: "Patisserie & Sweets",
    subtitle: "Knafeh, Om Ali & eclairs",
    category: "Desserts",
    image: "./images/Knafeh_with_pistachio.jfif",
  },
];

export const MARKETPLACE_HIGHLIGHTS = [
  {
    icon: "fa-solid fa-store",
    title: "17 Local Partners",
    description:
      "Curated Alexandria restaurants, patisseries, cafés, and seafood kitchens in one place.",
  },
  {
    icon: "fa-solid fa-bag-shopping",
    title: "Multi-Restaurant Cart",
    description:
      "Add meals from multiple restaurants in one cart; each restaurant creates its own independent order.",
  },
  {
    icon: "fa-solid fa-wand-magic-sparkles",
    title: "Surprise Me Discovery",
    description:
      "Explore available dishes across participating restaurants when you are undecided.",
  },
  {
    icon: "fa-solid fa-heart",
    title: "Account Favorites",
    description:
      "Save your favorite meals and restaurants privately under your personal account.",
  },
  {
    icon: "fa-solid fa-money-bill-wave",
    title: "Fixed 25 EGP Delivery",
    description:
      "Transparent item pricing with a fixed 25 EGP delivery fee and Cash on Delivery.",
  },
  {
    icon: "fa-solid fa-bell",
    title: "In-App Order Updates",
    description:
      "Follow your placed orders and receive in-app notifications as status steps progress.",
  },
];

export const ALEXANDRIA_NEIGHBORHOODS = [
  { name: "Raml Station", query: "Raml Station" },
  { name: "Sporting", query: "Sporting" },
  { name: "Attarin", query: "Attarin" },
  { name: "Stanley", query: "Stanley" },
  { name: "El Bahriya", query: "El Bahriya" },
  { name: "Mostafa Kamel", query: "Mostafa Kamel" },
  { name: "El Max", query: "El Max" },
  { name: "Azarita", query: "Azarita" },
];

export const FAQ_ITEMS = [
  {
    id: "faq-place-order",
    question: "How can I place an order?",
    answer:
      "Browse available restaurants, choose the food you want, add items to your cart or use Buy Now, and proceed to Checkout. You must sign in before placing an order.",
  },
  {
    id: "faq-multi-restaurant",
    question: "Can I order from more than one restaurant at the same time?",
    answer:
      "Yes. You can add meals from multiple available restaurants to your cart. Your cart organizes items by restaurant, and Checkout creates a separate independent order with its own 25 EGP delivery fee for each restaurant.",
  },
  {
    id: "faq-payment-methods",
    question: "What payment methods are available?",
    answer:
      "Cash on Delivery is currently available. Card Payment is not available yet and is marked Coming Soon.",
  },
  {
    id: "faq-delivery-fee",
    question: "How much is the delivery fee?",
    answer: "The delivery fee is a fixed 25 EGP per order.",
  },
  {
    id: "faq-restaurant-availability",
    question: "Can I order from every restaurant listed?",
    answer:
      "You can explore all listed restaurants, but you can place orders only from restaurants currently available for ordering. Unavailable restaurants remain visible for browsing, but their meals cannot be added to your order.",
  },
  {
    id: "faq-surprise-me",
    question: "What is Surprise Me?",
    answer:
      "Surprise Me helps you discover a food option from the available items and offers in the marketplace when you are not sure what to choose.",
  },
  {
    id: "faq-favorites",
    question: "Can I save my favorite food items?",
    answer:
      "Yes. You can add and remove food items and restaurants from Favorites. Your Favorites are associated with your account.",
  },
  {
    id: "faq-previous-orders",
    question: "Where can I see my previous orders?",
    answer:
      "Open the My Orders section while signed in to view orders created through your account.",
  },
  {
    id: "faq-follow-order",
    question: "Can I follow my order?",
    answer:
      "You can view the order status steps and in-app notifications available in the application for orders created in your account.",
  },
  {
    id: "faq-food-allergy",
    question: "What should I do if I have a food allergy?",
    answer:
      "Please contact the restaurant directly to confirm ingredients and preparation methods before placing your order.",
  },
];
