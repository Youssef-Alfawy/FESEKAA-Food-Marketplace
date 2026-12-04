/* FESEKAA Classic IIFE Fallback Bundle for file:// opening (generated from ES modules) */
(function () {
  "use strict";

/* --- utils/helpers.js --- */
/**
 * Shared utility helpers for sanitization, validation, formatting, and sorting.
 */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}

function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function normalizeEmail(email) {
  return String(email ?? "")
    .trim()
    .toLowerCase();
}

function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

/**
 * Validates and normalizes Egyptian mobile numbers:
 * - Local 11-digit format: 010, 011, 012, or 015 followed by 8 digits
 * - International format: +20 or 0020 followed by 10, 11, 12, or 15 and 8 digits
 * - Allows spaces, hyphens, and parentheses as separators
 */
function validateEgyptianPhone(phone) {
  const raw = String(phone ?? "").trim();
  if (!raw) {
    return {
      valid: false,
      normalized: "",
      message: "Phone number is required.",
    };
  }

  // Reject any characters outside digits, formatting separators, and optional leading +
  if (!/^\+?[\d\s\-().]+$/.test(raw) || raw.indexOf("+", 1) !== -1) {
    return {
      valid: false,
      normalized: "",
      message:
        "Enter a valid Egyptian mobile number (e.g., 01012345678 or +20 1012345678).",
    };
  }

  const compact = raw.replace(/[\s\-().]/g, "");

  if (/^01[0125]\d{8}$/.test(compact)) {
    return {
      valid: true,
      normalized: `+20${compact.slice(1)}`,
      message: "",
    };
  }

  if (/^\+201[0125]\d{8}$/.test(compact)) {
    return {
      valid: true,
      normalized: compact,
      message: "",
    };
  }

  if (/^00201[0125]\d{8}$/.test(compact)) {
    return {
      valid: true,
      normalized: `+20${compact.slice(4)}`,
      message: "",
    };
  }

  return {
    valid: false,
    normalized: "",
    message:
      "Enter a valid Egyptian mobile number (e.g., 01012345678 or +20 1012345678).",
  };
}

function isValidPhone(phone) {
  return validateEgyptianPhone(phone).valid;
}

function normalizeEgyptianPhone(phone) {
  const res = validateEgyptianPhone(phone);
  return res.valid ? res.normalized : String(phone ?? "").trim();
}

function formatCountdownMs(remainingMs) {
  const clamped = Math.max(0, Math.ceil(Number(remainingMs) / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function sortByName(items, property, ascending = true) {
  return [...items].sort((first, second) => {
    const firstName = normalizeText(first[property]);
    const secondName = normalizeText(second[property]);
    return ascending
      ? firstName.localeCompare(secondName)
      : secondName.localeCompare(firstName);
  });
}

/**
 * Centralized currency formatter for EGP prices.
 */
function formatPriceEGP(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric < 0) return "0 EGP";
  const rounded = Math.round(numeric * 100) / 100;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(2)} EGP`;
}

function generateId(prefix = "id") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Today";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Deterministic interleaving order for food offer browsing:
 * - Avoids placing identical base dishes (mealId) consecutively.
 * - Avoids grouping items from the same restaurant consecutively when alternatives exist.
 * - Rotates food categories smoothly while preserving exact item metadata.
 * - Produces identical stable output across re-renders (never shuffles randomly).
 */
function buildVariedOfferOrder(offers) {
  const pool = Array.isArray(offers) ? [...offers] : [];
  if (pool.length <= 2) return pool;

  const result = [];
  let lastRestaurantId = null;
  let lastMealId = null;
  let lastCategory = null;

  while (pool.length > 0) {
    let bestIndex = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < pool.length; i += 1) {
      const candidate = pool[i];
      const primaryCat = candidate.categories?.[0] || "";
      let score = 0;

      if (candidate.mealId !== lastMealId) score += 8;
      if (candidate.restaurantId !== lastRestaurantId) score += 6;
      if (primaryCat !== lastCategory) score += 3;
      if (candidate.isOrderable) score += 1;

      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }

    const chosen = pool.splice(Math.max(0, bestIndex), 1)[0];
    result.push(chosen);
    lastRestaurantId = chosen.restaurantId;
    lastMealId = chosen.mealId;
    lastCategory = chosen.categories?.[0] || "";
  }

  return result;
}

/* --- i18n/localization.js --- */
/**
 * Localization Architecture (Prepared for English & Eskandarani + Future RTL Support)
 * - Currently keeps the entire UI in English.
 * - Avoids flags and never labels Eskandarani as "Arabic".
 */

const SUPPORTED_LANGUAGES = Object.freeze([
  {
    code: "en",
    name: "English",
    dir: "ltr",
    active: true,
    statusLabel: "Active",
  },
  {
    code: "eskandarani",
    name: "Eskandarani",
    dir: "rtl",
    active: false,
    statusLabel: "Planned",
  },
]);

const DEFAULT_LANGUAGE = "en";

const UI_STRINGS = Object.freeze({
  en: {
    welcomeHeadlineTop: "Your Cravings,",
    welcomeHeadlineAccent: "Your Way.",
    welcomeDescription:
      "Discover Alexandria’s food scene and find your next favorite bite.",
    welcomeCreateAccount: "Create Account",
    welcomeSignInPrompt: "Already have an account?",
    welcomeSignInAction: "Sign In",
    navHome: "Home",
    navSurpriseMe: "Surprise Me",
    navFaq: "FAQ",
    navFavorites: "Favorites",
    navOrders: "My Orders",
    navProfile: "Profile",
    navSettings: "Settings",
    navCart: "Cart",
    navNotifications: "Notifications",
    actionBuyNow: "Buy Now",
    actionAddToCart: "Add to Cart",
    actionDetails: "Details",
    restaurantInfoHeading: "Restaurant Information",
    restaurantInfoBody:
      "Looking for the latest updates? Please contact the restaurant directly.",
    allergyInfoHeading: "Allergy Information",
    allergyInfoBody:
      "Verified allergen details are not listed for this meal. Please contact the restaurant directly to confirm ingredients and preparation methods before ordering.",
    settingsTitle: "Settings",
    settingsAppearance: "Appearance",
    settingsLight: "Light",
    settingsDark: "Dark",
    settingsSound: "Notification Sound",
    settingsSoundEnable: "Enable sound",
    settingsSoundDisable: "Disable sound",
    settingsLanguage: "Language",
    settingsLanguageNote:
      "English is currently active. Eskandarani localization and right-to-left layout support are planned for a future update.",
  },
});

function getLanguageMeta(langCode = DEFAULT_LANGUAGE) {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === langCode) ||
    SUPPORTED_LANGUAGES[0]
  );
}

function t(key, fallback = "", langCode = DEFAULT_LANGUAGE) {
  const dict = UI_STRINGS[langCode] || UI_STRINGS[DEFAULT_LANGUAGE];
  if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
    return dict[key];
  }
  return fallback;
}

function applyDocumentDirection(langCode = DEFAULT_LANGUAGE) {
  const meta = getLanguageMeta(langCode);
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = meta.code === "en" ? "en" : "ar-EG";
    document.documentElement.dir = meta.dir;
  }
  return meta;
}

/* --- data/catalog.js --- */
/**
 * FESEKAA Catalog Data & Asset Mapping
 * - Preserves exact 17 documented restaurants (do not invent an 18th).
 * - Implements Base Meal + RestaurantOffer model using visually inspected assets.
 * - Preserves r-3m-za8lool and r-seasite as non-orderable listings.
 * - Uses illustrative EGP pricing on RestaurantOffer records only (unverified live menu prices).
 */

const WELCOME_IMAGES = [
  "./images/welcome-slide-1.jpeg",
  "./images/welcome-slide-2.jpeg",
  "./images/welcome-slide-3.jpeg",
  "./images/welcome-slide-4.jpeg",
];

const AVATAR_ASSETS = {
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

const BRAND_LOGOS = {
  light: "./images/dark-logo.jpeg",
  dark: "./images/light-logo.jpeg",
};

/**
 * Approved core meal categories displayed when offers exist.
 */
const MEAL_CATEGORIES = [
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

const RESTAURANTS = [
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
const MEALS = [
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
const RESTAURANT_OFFERS = [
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
const UNASSIGNED_FOOD_ASSET_INVENTORY = [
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

const ORDER_TOTAL_DURATION_MS = 360000;

const ORDER_STATUS_SEQUENCE = [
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

const FEATURED_COLLECTIONS = [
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

const MARKETPLACE_HIGHLIGHTS = [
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

const ALEXANDRIA_NEIGHBORHOODS = [
  { name: "Raml Station", query: "Raml Station" },
  { name: "Sporting", query: "Sporting" },
  { name: "Attarin", query: "Attarin" },
  { name: "Stanley", query: "Stanley" },
  { name: "El Bahriya", query: "El Bahriya" },
  { name: "Mostafa Kamel", query: "Mostafa Kamel" },
  { name: "El Max", query: "El Max" },
  { name: "Azarita", query: "Azarita" },
];

const FAQ_ITEMS = [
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

/* --- services/storage.js --- */
/**
 * Centralized LocalStorage service with clearly separated keys and safe JSON handling.
 */

const STORAGE_KEYS = Object.freeze({
  ACCOUNTS: "fesekaa_accounts",
  SESSION: "fesekaa_session",
  PREFERENCES: "fesekaa_preferences",
  FAVORITES: "fesekaa_favorites",
  CART: "fesekaa_cart",
  ORDERS: "fesekaa_orders",
  NOTIFICATIONS: "fesekaa_notifications",
  SURPRISE_ME: "fesekaa_surprise_state",
  WELCOME_IMAGE: "fesekaa_previous_welcome_image",
  LEGACY_THEME: "fesekaa_theme",
});

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

function readPreferences() {
  const prefs = readJSON(STORAGE_KEYS.PREFERENCES, {});
  return prefs && typeof prefs === "object" && !Array.isArray(prefs) ? prefs : {};
}

function savePreferences(patch) {
  const current = readPreferences();
  const next = { ...current, ...patch };
  writeJSON(STORAGE_KEYS.PREFERENCES, next);
  return next;
}

function readPreferenceTheme() {
  const prefs = readPreferences();
  if (prefs.theme === "dark" || prefs.theme === "light") {
    return prefs.theme;
  }
  try {
    const legacy = localStorage.getItem(STORAGE_KEYS.LEGACY_THEME);
    return legacy === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function savePreferenceTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  savePreferences({ theme: normalized });
  try {
    localStorage.setItem(STORAGE_KEYS.LEGACY_THEME, normalized);
  } catch {
    // Ignore storage access errors
  }
}

function readNotificationSoundEnabled() {
  const prefs = readPreferences();
  return prefs.notificationSound === true;
}

function saveNotificationSoundEnabled(enabled) {
  savePreferences({ notificationSound: Boolean(enabled) });
}

function readLanguagePreference() {
  const prefs = readPreferences();
  return typeof prefs.language === "string" && prefs.language ? prefs.language : "en";
}

/* --- services/auth.js --- */
/**
 * Client-side demo authentication service using LocalStorage.
 * Note: This is a local browser demonstration, not production server authentication.
 */

const MIN_PASSWORD_LENGTH = 8;

async function encodeDemoSecret(secret, salt) {
  const input = `${salt}::${secret}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buffer = new TextEncoder().encode(input);
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback for non-secure local contexts where crypto.subtle is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `demo-${(hash >>> 0).toString(16)}`;
}

function getAccounts() {
  const accounts = readJSON(STORAGE_KEYS.ACCOUNTS, []);
  return Array.isArray(accounts) ? accounts : [];
}

function saveAccounts(accounts) {
  writeJSON(STORAGE_KEYS.ACCOUNTS, accounts);
}

function sanitizeAccountForUI(account) {
  if (!account) return null;
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    avatar: account.avatar,
    createdAt: account.createdAt,
  };
}

function getActiveSessionUser() {
  const session = readJSON(STORAGE_KEYS.SESSION, null);
  if (!session || !session.userId) return null;
  const accounts = getAccounts();
  const matched = accounts.find((acc) => acc.id === session.userId);
  if (!matched) {
    removeKey(STORAGE_KEYS.SESSION);
    return null;
  }
  return sanitizeAccountForUI(matched);
}

function isAuthenticated() {
  return Boolean(getActiveSessionUser());
}

async function registerDemoAccount({
  name,
  email,
  phone,
  password,
  confirmPassword,
  avatar,
}) {
  const trimmedName = String(name ?? "").trim();
  const normalizedEmail = normalizeEmail(email);
  const trimmedPhone = String(phone ?? "").trim();
  const rawPassword = String(password ?? "");
  const rawConfirm = String(confirmPassword ?? "");

  if (!trimmedName) {
    return { ok: false, field: "name", message: "Full name is required." };
  }
  if (!normalizedEmail) {
    return { ok: false, field: "email", message: "Email address is required." };
  }
  if (!isValidEmail(normalizedEmail)) {
    return {
      ok: false,
      field: "email",
      message: "Please enter a valid email address.",
    };
  }
  const phoneCheck = validateEgyptianPhone(trimmedPhone);
  if (!phoneCheck.valid) {
    return {
      ok: false,
      field: "phone",
      message: phoneCheck.message,
    };
  }
  if (!rawPassword) {
    return { ok: false, field: "password", message: "Password is required." };
  }
  if (rawPassword.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      field: "password",
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }
  if (!rawConfirm) {
    return {
      ok: false,
      field: "confirmPassword",
      message: "Please confirm your password.",
    };
  }
  if (rawPassword !== rawConfirm) {
    return {
      ok: false,
      field: "confirmPassword",
      message: "Passwords do not match.",
    };
  }
  if (!avatar || !AVATAR_ASSETS[avatar]) {
    return {
      ok: false,
      field: "avatar",
      message: "Please select an avatar to complete your profile.",
    };
  }

  const accounts = getAccounts();
  if (accounts.some((acc) => normalizeEmail(acc.email) === normalizedEmail)) {
    return {
      ok: false,
      field: "email",
      code: "DUPLICATE_EMAIL",
      message:
        "An account with this email already exists. Please sign in instead.",
    };
  }

  const userId = generateId("usr");
  const secretHash = await encodeDemoSecret(rawPassword, userId);

  const newAccount = {
    id: userId,
    name: trimmedName,
    email: normalizedEmail,
    phone: phoneCheck.normalized,
    avatar,
    secretHash,
    createdAt: new Date().toISOString(),
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  writeJSON(STORAGE_KEYS.SESSION, {
    userId: newAccount.id,
    email: newAccount.email,
    authenticatedAt: new Date().toISOString(),
  });

  return { ok: true, user: sanitizeAccountForUI(newAccount) };
}

async function signInDemoAccount({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const rawPassword = String(password ?? "");

  if (!normalizedEmail) {
    return { ok: false, field: "email", message: "Email address is required." };
  }
  if (!isValidEmail(normalizedEmail)) {
    return {
      ok: false,
      field: "email",
      message: "Please enter a valid email address.",
    };
  }
  if (!rawPassword) {
    return { ok: false, field: "password", message: "Password is required." };
  }

  const accounts = getAccounts();
  const account = accounts.find(
    (acc) => normalizeEmail(acc.email) === normalizedEmail,
  );

  if (!account) {
    return {
      ok: false,
      field: "email",
      code: "ACCOUNT_NOT_FOUND",
      message:
        "No account was found with that email address. Create an account to get started.",
    };
  }

  const computedHash = await encodeDemoSecret(rawPassword, account.id);
  if (computedHash !== account.secretHash) {
    return {
      ok: false,
      field: "password",
      code: "INVALID_PASSWORD",
      message: "Incorrect password. Please try again.",
    };
  }

  writeJSON(STORAGE_KEYS.SESSION, {
    userId: account.id,
    email: account.email,
    authenticatedAt: new Date().toISOString(),
  });

  return { ok: true, user: sanitizeAccountForUI(account) };
}

function signOutDemoAccount() {
  removeKey(STORAGE_KEYS.SESSION);
}

const AUTH_LIMITS = Object.freeze({
  MIN_PASSWORD_LENGTH,
});

/* --- services/cart.js --- */
/**
 * Centralized Multi-Restaurant Cart & Financial Calculation Service
 * - Supports items from multiple restaurants in a single cart, grouped by restaurant.
 * - Single source of truth for Line Subtotal, Per-Restaurant Items Subtotal, Fixed 25 EGP Delivery Fee per restaurant order, and Overall Total.
 * - Account-scoped LocalStorage persistence to prevent cross-account cart leakage.
 */

const FIXED_DELIVERY_FEE = 25;
const MIN_ITEM_QTY = 1;
const MAX_ITEM_QTY = 20;

function readCartMap() {
  const map = readJSON(STORAGE_KEYS.CART, {});
  return map && typeof map === "object" && !Array.isArray(map) ? map : {};
}

function getOfferRecord(offerId) {
  const offer = RESTAURANT_OFFERS.find((o) => o.offerId === offerId);
  if (!offer) return null;
  const meal = MEALS.find((m) => m.id === offer.mealId) || null;
  const restaurant = RESTAURANTS.find((r) => r.id === offer.restaurantId) || null;
  if (!meal || !restaurant) return null;
  return { offer, meal, restaurant };
}

function groupCartItemsByRestaurant(items) {
  const safeItems = Array.isArray(items) ? items : [];
  const groupMap = new Map();

  for (const item of safeItems) {
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const quantity = Math.max(0, Math.floor(Number(item.quantity) || 0));
    if (!item.restaurantId || quantity < MIN_ITEM_QTY) continue;
    const lineSubtotal = unitPrice * quantity;
    const hydratedLine = {
      ...item,
      unitPrice,
      quantity,
      lineSubtotal,
    };

    if (!groupMap.has(item.restaurantId)) {
      const restMeta = RESTAURANTS.find((r) => r.id === item.restaurantId);
      groupMap.set(item.restaurantId, {
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName || restMeta?.name || "Restaurant",
        restaurantLogo: item.restaurantLogo || restMeta?.logo || "",
        restaurantArea: item.restaurantArea || restMeta?.area || "Alexandria",
        orderable: Boolean(restMeta ? restMeta.orderable : item.available),
        items: [],
        itemsSubtotal: 0,
        deliveryFee: FIXED_DELIVERY_FEE,
        orderTotal: 0,
        totalItemCount: 0,
      });
    }

    const group = groupMap.get(item.restaurantId);
    group.items.push(hydratedLine);
    group.itemsSubtotal += lineSubtotal;
    group.totalItemCount += quantity;
    group.orderTotal = group.itemsSubtotal + group.deliveryFee;
  }

  return Array.from(groupMap.values());
}

function getUserCart(userId) {
  if (!userId) return { items: [], groups: [] };
  const map = readCartMap();
  const saved = map[userId];
  if (!saved || !Array.isArray(saved.items)) {
    return { items: [], groups: [] };
  }

  const validItems = [];
  for (const line of saved.items) {
    const rec = getOfferRecord(line.offerId);
    if (!rec) continue;
    const qty = Math.floor(Number(line.quantity));
    if (!Number.isFinite(qty) || qty < MIN_ITEM_QTY) continue;
    validItems.push({
      offerId: rec.offer.offerId,
      mealId: rec.meal.id,
      restaurantId: rec.restaurant.id,
      mealName: rec.meal.name,
      mealImage: rec.meal.image,
      restaurantName: rec.restaurant.name,
      restaurantLogo: rec.restaurant.logo,
      restaurantArea: rec.restaurant.area,
      unitPrice: rec.offer.price,
      quantity: Math.min(MAX_ITEM_QTY, qty),
      available: Boolean(rec.offer.available && rec.restaurant.orderable),
    });
  }

  return {
    items: validItems,
    groups: groupCartItemsByRestaurant(validItems),
  };
}

function saveUserCart(userId, items) {
  if (!userId) return;
  const map = readCartMap();
  map[userId] = {
    items: items.map((item) => ({
      offerId: item.offerId,
      quantity: item.quantity,
    })),
  };
  writeJSON(STORAGE_KEYS.CART, map);
}

/**
 * Centralized multi-restaurant financial calculation helper.
 * - Groups items by restaurant; each restaurant group has its own 25 EGP delivery fee and order total.
 * - Overall total equals the sum of all independent restaurant order totals.
 */
function calculateCartTotals(items) {
  const groups = groupCartItemsByRestaurant(items);
  const lines = groups.flatMap((group) => group.items);
  const itemsSubtotal = groups.reduce((sum, g) => sum + g.itemsSubtotal, 0);
  const deliveryFee = groups.reduce((sum, g) => sum + g.deliveryFee, 0);
  const finalTotal = groups.reduce((sum, g) => sum + g.orderTotal, 0);
  const totalItemCount = groups.reduce((sum, g) => sum + g.totalItemCount, 0);

  return {
    lines,
    groups,
    groupCount: groups.length,
    itemsSubtotal,
    deliveryFee,
    finalTotal,
    totalItemCount,
  };
}

function addOfferToCart(userId, offerId, quantity = 1) {
  if (!userId) return { ok: false, reason: "UNAUTHENTICATED" };
  const rec = getOfferRecord(offerId);
  if (!rec) return { ok: false, reason: "OFFER_NOT_FOUND" };

  if (!rec.restaurant.orderable || !rec.offer.available) {
    return {
      ok: false,
      reason: "UNAVAILABLE",
      message: `${rec.restaurant.name} is currently not accepting orders for this item.`,
    };
  }

  const safeQty = Math.max(
    MIN_ITEM_QTY,
    Math.min(MAX_ITEM_QTY, Math.floor(Number(quantity) || 1)),
  );
  const cart = getUserCart(userId);
  const nextItems = [...cart.items];

  const existingIdx = nextItems.findIndex((item) => item.offerId === offerId);
  if (existingIdx >= 0) {
    nextItems[existingIdx] = {
      ...nextItems[existingIdx],
      quantity: Math.min(MAX_ITEM_QTY, nextItems[existingIdx].quantity + safeQty),
    };
  } else {
    nextItems.push({
      offerId: rec.offer.offerId,
      mealId: rec.meal.id,
      restaurantId: rec.restaurant.id,
      mealName: rec.meal.name,
      mealImage: rec.meal.image,
      restaurantName: rec.restaurant.name,
      restaurantLogo: rec.restaurant.logo,
      restaurantArea: rec.restaurant.area,
      unitPrice: rec.offer.price,
      quantity: safeQty,
      available: true,
    });
  }

  saveUserCart(userId, nextItems);
  return {
    ok: true,
    cart: { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) },
    addedItem: rec,
  };
}

function updateCartItemQuantity(userId, offerId, nextQuantity) {
  if (!userId) return null;
  const cart = getUserCart(userId);
  const qty = Math.floor(Number(nextQuantity));
  if (!Number.isFinite(qty) || qty < MIN_ITEM_QTY) {
    return removeCartItem(userId, offerId);
  }
  const bounded = Math.min(MAX_ITEM_QTY, qty);
  const nextItems = cart.items.map((item) =>
    item.offerId === offerId ? { ...item, quantity: bounded } : item,
  );
  saveUserCart(userId, nextItems);
  return { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) };
}

function removeCartItem(userId, offerId) {
  if (!userId) return null;
  const cart = getUserCart(userId);
  const nextItems = cart.items.filter((item) => item.offerId !== offerId);
  saveUserCart(userId, nextItems);
  return { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) };
}

function clearRestaurantFromCart(userId, restaurantId) {
  if (!userId || !restaurantId) return null;
  const cart = getUserCart(userId);
  const nextItems = cart.items.filter(
    (item) => item.restaurantId !== restaurantId,
  );
  saveUserCart(userId, nextItems);
  return { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) };
}

function clearUserCart(userId) {
  if (!userId) return;
  saveUserCart(userId, []);
}

/* --- services/userState.js --- */
/**
 * Account-scoped persistence for Favorites, Orders, and Surprise Me.
 */

const MAX_SURPRISE_ATTEMPTS = 3;

function readUserScopedMap(key) {
  const map = readJSON(key, {});
  return map && typeof map === "object" && !Array.isArray(map) ? map : {};
}

/* ---------------------------------------------------------
   FAVORITES (Meals & Restaurants, deduplicated)
--------------------------------------------------------- */

function getUserFavorites(userId) {
  if (!userId) return { restaurants: [], meals: [] };
  const map = readUserScopedMap(STORAGE_KEYS.FAVORITES);
  const entry = map[userId] || {};
  return {
    restaurants: Array.isArray(entry.restaurants)
      ? [...new Set(entry.restaurants)]
      : [],
    meals: Array.isArray(entry.meals) ? [...new Set(entry.meals)] : [],
  };
}

function isFavoriteItem(userId, type, id) {
  const favs = getUserFavorites(userId);
  return type === "restaurant"
    ? favs.restaurants.includes(id)
    : favs.meals.includes(id);
}

function toggleUserFavorite(userId, type, id) {
  if (!userId || !id) return { added: false, favorites: getUserFavorites(null) };
  const map = readUserScopedMap(STORAGE_KEYS.FAVORITES);
  const current = getUserFavorites(userId);
  const listKey = type === "restaurant" ? "restaurants" : "meals";
  const exists = current[listKey].includes(id);

  const nextList = exists
    ? current[listKey].filter((itemId) => itemId !== id)
    : [...current[listKey], id];

  const updated = {
    ...current,
    [listKey]: [...new Set(nextList)],
  };

  map[userId] = updated;
  writeJSON(STORAGE_KEYS.FAVORITES, map);

  return { added: !exists, favorites: updated };
}

/* ---------------------------------------------------------
   SAVED DELIVERY ADDRESS (Per Account, Editable at Checkout)
--------------------------------------------------------- */

function getSavedCheckoutAddress(userId) {
  if (!userId) return null;
  const prefs = readJSON(STORAGE_KEYS.PREFERENCES, {});
  return prefs?.addresses?.[userId] || null;
}

function saveCheckoutAddress(userId, addressData) {
  if (!userId) return;
  const prefs = readJSON(STORAGE_KEYS.PREFERENCES, {});
  const addresses = prefs.addresses || {};
  addresses[userId] = addressData;
  writeJSON(STORAGE_KEYS.PREFERENCES, { ...prefs, addresses });
}

/* ---------------------------------------------------------
   ORDERS (Multi-Restaurant Independent Orders + Time Progression)
--------------------------------------------------------- */

function getUserOrders(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const list = map[userId];
  if (!Array.isArray(list)) return [];
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function createOrdersFromCart(
  userId,
  {
    cartItems,
    fullName,
    phone,
    city,
    area,
    street,
    building,
    apartment,
    notes,
  },
) {
  if (!userId || !Array.isArray(cartItems) || !cartItems.length) {
    return null;
  }

  // Re-verify every line item is available and its restaurant is orderable
  if (cartItems.some((item) => !item.available)) {
    return null;
  }

  const groups = groupCartItemsByRestaurant(cartItems);
  if (!groups.length) return null;

  for (const group of groups) {
    const rest = RESTAURANTS.find((r) => r.id === group.restaurantId);
    if (!rest || !rest.orderable) {
      return null;
    }
  }

  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  const normalizedPhone = normalizeEgyptianPhone(phone);
  const now = new Date().toISOString();

  const formattedAddress = [
    `${String(street ?? "").trim()}, Bldg ${String(building ?? "").trim()}`,
    apartment ? `Apt/Floor ${String(apartment).trim()}` : "",
    String(area ?? "").trim(),
    String(city ?? "").trim(),
  ]
    .filter(Boolean)
    .join(", ");

  const existingNumbers = existing
    .map((o) => {
      const m = String(o?.orderNumber || "").match(/^FSK-(\d+)$/);
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => Number.isFinite(n));
  const baseOrderSeq = Math.max(1000 + existing.length, ...existingNumbers);

  const createdOrders = groups.map((group, idx) => {
    const rest = RESTAURANTS.find((r) => r.id === group.restaurantId);
    const orderNumber = `FSK-${String(baseOrderSeq + idx + 1)}`;

    return {
      id: generateId("ord"),
      orderNumber,
      restaurantId: group.restaurantId,
      restaurantName: rest?.name || group.restaurantName,
      restaurantArea: rest?.area || group.restaurantArea || "Alexandria",
      restaurantLogo: rest?.logo || group.restaurantLogo || "",
      items: group.items.map((line) => ({
        offerId: line.offerId,
        mealId: line.mealId,
        mealName: line.mealName,
        mealImage: line.mealImage,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        lineSubtotal: line.lineSubtotal,
      })),
      itemsSubtotal: group.itemsSubtotal,
      deliveryFee: group.deliveryFee,
      finalTotal: group.orderTotal,
      totalItemCount: group.totalItemCount,
      customerName: String(fullName ?? "").trim(),
      customerPhone: normalizedPhone,
      deliveryDetails: {
        city: String(city ?? "").trim(),
        area: String(area ?? "").trim(),
        street: String(street ?? "").trim(),
        building: String(building ?? "").trim(),
        apartment: String(apartment ?? "").trim(),
      },
      deliveryAddress: formattedAddress,
      notes: String(notes ?? "").trim(),
      paymentMethod: "Cash on Delivery",
      status: ORDER_STATUS_SEQUENCE[0].key,
      estimatedDurationMs: ORDER_TOTAL_DURATION_MS,
      createdAt: now,
      updatedAt: now,
    };
  });

  // Always prepend brand-new independent order records (never merge with prior orders)
  map[userId] = [...createdOrders.slice().reverse(), ...existing];
  writeJSON(STORAGE_KEYS.ORDERS, map);

  saveCheckoutAddress(userId, {
    fullName: String(fullName ?? "").trim(),
    phone: normalizedPhone,
    city: String(city ?? "").trim(),
    area: String(area ?? "").trim(),
    street: String(street ?? "").trim(),
    building: String(building ?? "").trim(),
    apartment: String(apartment ?? "").trim(),
  });

  const overallTotal = createdOrders.reduce((sum, ord) => sum + ord.finalTotal, 0);
  return { orders: createdOrders, overallTotal };
}

function updateOrderStatus(userId, orderId, nextStatusKey) {
  if (!userId || !orderId) return null;
  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  let updatedOrder = null;

  map[userId] = existing.map((order) => {
    if (order.id !== orderId) return order;
    updatedOrder = {
      ...order,
      status: nextStatusKey,
      updatedAt: new Date().toISOString(),
    };
    return updatedOrder;
  });

  if (updatedOrder) {
    writeJSON(STORAGE_KEYS.ORDERS, map);
  }
  return updatedOrder;
}

function syncElapsedOrdersForUser(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  if (!existing.length) return [];

  const nowMs = Date.now();
  const transitions = [];
  let changed = false;

  map[userId] = existing.map((order) => {
    const createdMs = new Date(order.createdAt).getTime();
    if (!Number.isFinite(createdMs)) return order;
    const elapsedMs = Math.max(0, nowMs - createdMs);

    let targetIdx = 0;
    for (let i = 0; i < ORDER_STATUS_SEQUENCE.length; i += 1) {
      if (elapsedMs >= ORDER_STATUS_SEQUENCE[i].delayMs) {
        targetIdx = i;
      }
    }

    const currentIdx = ORDER_STATUS_SEQUENCE.findIndex(
      (s) => s.key === order.status,
    );
    const effectiveCurrentIdx = currentIdx === -1 ? 0 : currentIdx;

    if (targetIdx > effectiveCurrentIdx) {
      const nextStep = ORDER_STATUS_SEQUENCE[targetIdx];
      const updated = {
        ...order,
        status: nextStep.key,
        updatedAt: new Date().toISOString(),
      };
      changed = true;
      transitions.push({ order: updated, step: nextStep });
      return updated;
    }
    return order;
  });

  if (changed) {
    writeJSON(STORAGE_KEYS.ORDERS, map);
  }
  return transitions;
}

/* ---------------------------------------------------------
   SURPRISE ME (Offer-backed, 3 attempts per account)
--------------------------------------------------------- */

function getSurpriseState(userId) {
  if (!userId) {
    return { attempts: 0, offerId: null, mealId: null, restaurantId: null };
  }
  const map = readUserScopedMap(STORAGE_KEYS.SURPRISE_ME);
  const saved = map[userId] || {};
  return {
    attempts: Math.max(
      0,
      Math.min(MAX_SURPRISE_ATTEMPTS, Number(saved.attempts) || 0),
    ),
    offerId: saved.offerId || null,
    mealId: saved.mealId || null,
    restaurantId: saved.restaurantId || null,
  };
}

function saveSurpriseState(userId, stateSlice) {
  if (!userId) return;
  const map = readUserScopedMap(STORAGE_KEYS.SURPRISE_ME);
  map[userId] = {
    attempts: stateSlice.attempts,
    offerId: stateSlice.offerId,
    mealId: stateSlice.mealId,
    restaurantId: stateSlice.restaurantId,
  };
  writeJSON(STORAGE_KEYS.SURPRISE_ME, map);
}

/* ---------------------------------------------------------
   IN-APP ORDER NOTIFICATIONS (Account-Scoped & Deduplicated)
--------------------------------------------------------- */

const MAX_NOTIFICATIONS_PER_USER = 50;

function getUserNotifications(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const list = map[userId];
  if (!Array.isArray(list)) return [];
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function addUserNotification(
  userId,
  {
    orderId = "",
    orderNumber = "",
    restaurantName = "",
    restaurantLogo = "",
    title = "",
    message = "",
    tone = "info",
    statusKey = "",
    eventKey = "",
  },
) {
  if (!userId || !message) return { added: false, notification: null, notifications: [] };
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];

  if (eventKey && existing.some((item) => item.eventKey === eventKey)) {
    return { added: false, notification: null, notifications: existing };
  }

  const notification = {
    id: generateId("ntf"),
    orderId,
    orderNumber,
    restaurantName,
    restaurantLogo,
    title,
    message,
    tone,
    statusKey,
    eventKey,
    read: false,
    createdAt: new Date().toISOString(),
  };

  const nextList = [notification, ...existing].slice(0, MAX_NOTIFICATIONS_PER_USER);
  map[userId] = nextList;
  writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);

  return { added: true, notification, notifications: nextList };
}

function markNotificationRead(userId, notificationId) {
  if (!userId || !notificationId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  let changed = false;

  map[userId] = existing.map((item) => {
    if (item.id === notificationId && !item.read) {
      changed = true;
      return { ...item, read: true };
    }
    return item;
  });

  if (changed) {
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);
  }
  return map[userId];
}

function markAllNotificationsRead(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  map[userId] = existing.map((item) => ({ ...item, read: true }));
  writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);
  return map[userId];
}

function clearUserNotifications(userId) {
  if (!userId) return;
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  map[userId] = [];
  writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);
}

/* --- script.js --- */
/* =========================================================
   FESEKAA — Application Entry & Controller (ES Module)
   ========================================================= */

/* ---------------------------------------------------------
   APPLICATION STATE
--------------------------------------------------------- */

const PROTECTED_VIEWS = [
  "home",
  "favorites",
  "cart",
  "checkout",
  "orders",
  "profile",
  "settings",
];

const HOME_SECTION_IDS = [
  "hero-section",
  "about-section",
  "surprise-section",
  "search-section",
  "categories-section",
  "restaurants-section",
  "meals-section",
  "highlights-section",
  "neighborhoods-section",
  "faq-section",
];

const SORT_MODES = [
  { key: "featured", label: "Sort: Curated Mix" },
  { key: "name-asc", label: "Sort: A–Z" },
  { key: "name-desc", label: "Sort: Z–A" },
  { key: "price-asc", label: "Price: Low–High" },
  { key: "price-desc", label: "Price: High–Low" },
];

const appState = {
  currentUser: null,
  currentView: "home",
  previousBrowsingView: "home",
  pendingDestination: null,
  authMode: "signup",
  authTouched: new Set(),
  authSubmitAttempted: false,
  isAuthSubmitting: false,
  isOrderSubmitting: false,

  // Discovery state
  search: "",
  category: "All",
  showAllRestaurants: false,
  showAllMeals: false,
  sortModeIndex: 0,
  favoritesTab: "all",

  // Surprise Me (offer-backed)
  surpriseAttempts: 0,
  surpriseOfferId: null,
  surpriseRestaurantId: null,
  surpriseMealId: null,

  // Welcome rotation state (stable per visit, rotates across visits)
  welcomeVisitImageSelected: false,

  // Interaction & audio readiness
  hasUserInteracted: false,

  // Accessibility & UI timers
  lastFocusedElement: null,
  activeOrderTimers: [],
  orderCountdownIntervalId: null,
};

/* ---------------------------------------------------------
   DOM REFERENCES
--------------------------------------------------------- */

const welcomeScreen = document.getElementById("welcome-screen");
const authScreen = document.getElementById("auth-screen");
const appRoot = document.getElementById("app");
const welcomeImage = document.getElementById("welcome-food-image");

const createAccountBtn = document.getElementById("create-account-btn");
const signInBtn = document.getElementById("sign-in-btn");
const authBackBtn = document.getElementById("auth-back");
const authBrandLink = document.getElementById("auth-brand-link");
const authForm = document.getElementById("auth-form");
const authEyebrow = document.getElementById("auth-eyebrow");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
const authSubmitBtn = document.getElementById("auth-submit");
const authSwitchText = document.getElementById("auth-switch");
const authErrorBox = document.getElementById("auth-error");

const authFields = {
  nameWrap: document.getElementById("auth-name-field"),
  nameInput: document.getElementById("auth-name"),
  nameError: document.getElementById("auth-name-error"),
  emailWrap: document.getElementById("auth-email-field"),
  emailInput: document.getElementById("auth-email"),
  emailError: document.getElementById("auth-email-error"),
  phoneWrap: document.getElementById("auth-phone-field"),
  phoneInput: document.getElementById("auth-phone"),
  phoneError: document.getElementById("auth-phone-error"),
  passwordWrap: document.getElementById("auth-password-field"),
  passwordInput: document.getElementById("auth-password"),
  passwordError: document.getElementById("auth-password-error"),
  confirmWrap: document.getElementById("auth-confirm-password-field"),
  confirmInput: document.getElementById("auth-confirm-password"),
  confirmError: document.getElementById("auth-confirm-password-error"),
  avatarPicker: document.getElementById("avatar-picker"),
  avatarError: document.getElementById("auth-avatar-error"),
  loginAppearancePicker: document.getElementById("login-appearance-picker"),
  loginOptions: document.getElementById("login-options"),
};

const passwordToggleBtn = document.getElementById("password-toggle");
const confirmPasswordToggleBtn = document.getElementById(
  "confirm-password-toggle",
);

const themeButtons = document.querySelectorAll(".theme-toggle");
const mainNav = document.getElementById("main-nav");
const navHomeLink = mainNav?.querySelector('[data-view="home"]');
const navSurpriseBtn = document.getElementById("nav-surprise");
const navFavoritesBtn = document.getElementById("nav-favorites");
const navOrdersBtn = document.getElementById("nav-orders");
const navFavCount = document.getElementById("nav-favorites-count");
const navOrdersCount = document.getElementById("nav-orders-count");

const notificationsMenuWrap = document.getElementById("notifications-menu-wrap");
const navNotificationsBtn = document.getElementById("nav-notifications-btn");
const navNotificationsCount = document.getElementById("nav-notifications-count");
const notificationsPanel = document.getElementById("notifications-panel");
const notificationsListEl = document.getElementById("notifications-list");
const notificationsMarkAllBtn = document.getElementById("notifications-mark-all-btn");
const notificationsClearBtn = document.getElementById("notifications-clear-btn");

const navCartBtn = document.getElementById("nav-cart-btn");
const navCartCount = document.getElementById("nav-cart-count");

const mobileNavToggleBtn = document.getElementById("mobile-nav-toggle");
const mobileNavDrawer = document.getElementById("mobile-nav-drawer");
const mobileNavBackdrop = document.getElementById("mobile-nav-backdrop");
const mobileNavCloseBtn = document.getElementById("mobile-nav-close");
const mobileFavCount = document.getElementById("mobile-favorites-count");
const mobileOrdersCount = document.getElementById("mobile-orders-count");
const mobileCartCount = document.getElementById("mobile-cart-count");
const mobileSignoutBtn = document.getElementById("mobile-signout-btn");

const profileMenuWrap = document.getElementById("profile-menu-wrap");
const profileShortcutBtn = document.getElementById("profile-shortcut");
const headerAvatarSlot = document.getElementById("header-avatar-slot");
const profileDropdown = document.getElementById("profile-dropdown");
const dropdownUserAvatar = document.getElementById("dropdown-user-avatar");
const dropdownUserName = document.getElementById("dropdown-user-name");
const dropdownUserEmail = document.getElementById("dropdown-user-email");
const dropdownProfileBtn = document.getElementById("dropdown-profile-btn");
const dropdownSettingsBtn = document.getElementById("dropdown-settings-btn");
const dropdownSignoutBtn = document.getElementById("dropdown-signout-btn");

const homeView = document.getElementById("home-top");
const favoritesView = document.getElementById("favorites-view");
const cartView = document.getElementById("cart-view");
const checkoutView = document.getElementById("checkout-view");
const ordersView = document.getElementById("orders-view");
const profileView = document.getElementById("profile-view");
const settingsView = document.getElementById("settings-view");

const favoritesContent = document.getElementById("favorites-content");
const cartContent = document.getElementById("cart-content");
const checkoutContent = document.getElementById("checkout-content");
const ordersContent = document.getElementById("orders-content");
const profileContent = document.getElementById("profile-content");
const settingsContent = document.getElementById("settings-content");

const collectionsGrid = document.getElementById("collections-grid");
const highlightsGrid = document.getElementById("highlights-grid");
const neighborhoodChipsEl = document.getElementById("neighborhood-chips");
const faqAccordionEl = document.getElementById("faq-accordion");

const searchInput = document.getElementById("global-search");
const clearSearchBtn = document.getElementById("clear-search");
const sortBtn = document.getElementById("sort-button");
const searchResultsInfo = document.getElementById("search-results-info");
const categoryList = document.getElementById("category-list");
const restaurantGrid = document.getElementById("restaurant-grid");
const restaurantEmpty = document.getElementById("restaurant-empty");
const mealGrid = document.getElementById("meal-grid");
const mealEmpty = document.getElementById("meal-empty");
const viewAllRestaurantsBtn = document.getElementById("view-all-restaurants");
const viewAllMealsBtn = document.getElementById("view-all-meals");

// Surprise Me DOM
const surpriseBtn = document.getElementById("surprise-btn");
const surpriseAttemptsText = document.getElementById("surprise-attempts");
const surpriseIndicators = document.getElementById("vault-attempt-indicators");
const surpriseResult = document.getElementById("surprise-result");
const surpriseResultContent = document.getElementById(
  "surprise-result-content",
);
const surpriseBuyNowBtn = document.getElementById("surprise-buy-now-btn");
const surpriseAddCartBtn = document.getElementById("surprise-add-cart-btn");
const exploreSurpriseBtn = document.getElementById("explore-surprise");
const tryAgainBtn = document.getElementById("try-again-btn");

// Modals & Overlays
const appModal = document.getElementById("app-modal");
const modalEyebrow = document.getElementById("modal-eyebrow");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalCloseBtn = document.getElementById("modal-close-btn");

const orderConfirmOverlay = document.getElementById(
  "order-confirmation-overlay",
);
const orderConfirmSummary = document.getElementById("order-confirm-summary");
const orderConfirmViewOrdersBtn = document.getElementById(
  "order-confirm-view-orders",
);
const orderConfirmCloseBtn = document.getElementById("order-confirm-close");

const toastEl = document.getElementById("toast");
const toastStackEl = document.getElementById("toast-stack");

/* ---------------------------------------------------------
   DATA LOOKUPS (RESTAURANT + BASE MEAL + OFFER MODEL)
--------------------------------------------------------- */

function getRestaurantById(id) {
  return RESTAURANTS.find((r) => r.id === id) || null;
}

function getMealById(id) {
  return MEALS.find((m) => m.id === id) || null;
}

function getHydratedOffers() {
  return RESTAURANT_OFFERS.map((offer) => {
    const meal = getMealById(offer.mealId);
    const restaurant = getRestaurantById(offer.restaurantId);
    if (!meal || !restaurant) return null;
    return {
      ...offer,
      mealName: meal.name,
      mealImage: meal.image,
      mealDescription: meal.description || "",
      categories: Array.isArray(meal.categories) ? meal.categories : [],
      restaurantName: restaurant.name,
      restaurantArea: restaurant.area,
      restaurantLogo: restaurant.logo,
      restaurantOrderable: Boolean(restaurant.orderable),
      isOrderable: Boolean(restaurant.orderable && offer.available),
    };
  }).filter(Boolean);
}

function getOffersForRestaurant(restaurantId) {
  return getHydratedOffers().filter((o) => o.restaurantId === restaurantId);
}

/* ---------------------------------------------------------
   TOAST NOTIFICATIONS (Non-blocking + Queued)
--------------------------------------------------------- */

let simpleToastTimer = null;
const toastQueue = [];
let activeToastItem = null;
let activeToastTimer = null;

function clearToastQueue() {
  toastQueue.length = 0;
  window.clearTimeout(activeToastTimer);
  activeToastTimer = null;
  activeToastItem = null;
  if (toastStackEl) {
    toastStackEl.replaceChildren();
  }
}

function flushToastQueue() {
  if (!toastStackEl || activeToastItem || toastQueue.length === 0) return;

  const { message, tone, title, logoSrc } = toastQueue.shift();
  const iconMap = {
    success: "fa-solid fa-circle-check",
    warning: "fa-solid fa-triangle-exclamation",
    error: "fa-solid fa-circle-xmark",
    info: "fa-solid fa-circle-info",
    accent: "fa-solid fa-motorcycle",
  };

  const item = document.createElement("div");
  item.className = `toast-item toast-${tone}`;
  item.dataset.toastMessage = message;
  item.dataset.toastTitle = title;
  item.setAttribute("role", "status");
  item.innerHTML = `
    ${logoSrc ? `<img src="${escapeHTML(logoSrc)}" alt="" class="toast-item-logo" />` : `<span class="toast-icon"><i class="${iconMap[tone] || iconMap.info}" aria-hidden="true"></i></span>`}
    <div class="toast-copy">
      ${title ? `<strong>${escapeHTML(title)}</strong>` : ""}
      <span>${escapeHTML(message)}</span>
    </div>
    <button type="button" class="toast-dismiss" aria-label="Dismiss notification">
      <i class="fa-solid fa-xmark" aria-hidden="true"></i>
    </button>
  `;

  let isDismissed = false;
  const dismiss = () => {
    if (isDismissed) return;
    isDismissed = true;
    window.clearTimeout(activeToastTimer);
    activeToastTimer = null;
    item.classList.remove("show");
    const delay = prefersReducedMotion() ? 20 : 220;
    window.setTimeout(() => {
      item.remove();
      if (activeToastItem === item) {
        activeToastItem = null;
      }
      flushToastQueue();
    }, delay);
  };

  item.querySelector(".toast-dismiss")?.addEventListener("click", dismiss);

  // Enforce a strict single active notification at a time
  toastStackEl.replaceChildren(item);
  activeToastItem = item;
  window.requestAnimationFrame(() => item.classList.add("show"));
  activeToastTimer = window.setTimeout(
    dismiss,
    tone === "accent" ? 3200 : 1800,
  );
}

function showToast(message, tone = "info", title = "", logoSrc = "") {
  if (toastStackEl) {
    const activeMatch =
      activeToastItem &&
      activeToastItem.dataset.toastMessage === message &&
      activeToastItem.dataset.toastTitle === title;
    const queuedMatch = toastQueue.some(
      (entry) => entry.message === message && entry.title === title,
    );
    if (activeMatch || queuedMatch) return;

    while (toastQueue.length >= 3) {
      toastQueue.shift();
    }
    toastQueue.push({ message, tone, title, logoSrc });
    flushToastQueue();
    return;
  }

  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  window.clearTimeout(simpleToastTimer);
  simpleToastTimer = window.setTimeout(() => {
    toastEl.classList.remove("show");
  }, 3600);
}

/* ---------------------------------------------------------
   THEME MANAGEMENT & ANIMATED DAY/NIGHT TOGGLE
--------------------------------------------------------- */

function applyTheme(theme, persist = true) {
  const isDark = theme === "dark";

  document.documentElement.classList.toggle("dark-mode", isDark);
  document.body.classList.toggle("dark-mode", isDark);

  themeButtons.forEach((button) => {
    button.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme",
    );
    button.setAttribute("aria-checked", String(isDark));
    button.setAttribute(
      "title",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );
  });

  document.querySelectorAll(".theme-aware-logo").forEach((logoImg) => {
    const lightSrc = logoImg.dataset.themeLight || BRAND_LOGOS.light;
    const darkSrc = logoImg.dataset.themeDark || BRAND_LOGOS.dark;
    logoImg.src = isDark ? darkSrc : lightSrc;
    logoImg.alt = "FESEKAA";
  });

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", isDark ? "#12100E" : "#FFF9F3");
  }
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.setAttribute("content", isDark ? "dark" : "light");
  }

  if (persist) {
    savePreferenceTheme(isDark ? "dark" : "light");
  }

  // Sync Login Appearance radios without triggering extra writes
  const targetThemeValue = isDark ? "dark" : "light";
  document
    .querySelectorAll('input[name="loginAppearance"]')
    .forEach((radio) => {
      radio.checked = radio.value === targetThemeValue;
    });

  const profileThemeBtn = document.getElementById("profile-theme-toggle");
  if (profileThemeBtn) {
    profileThemeBtn.innerHTML = isDark
      ? '<i class="fa-regular fa-sun" aria-hidden="true"></i> Switch to Light Mode'
      : '<i class="fa-regular fa-moon" aria-hidden="true"></i> Switch to Dark Mode';
  }

  if (appState.currentView === "settings") {
    renderSettingsView();
  }
}

function initializeTheme() {
  applyTheme(readPreferenceTheme(), false);
  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isDark = document.body.classList.contains("dark-mode");
      applyTheme(isDark ? "light" : "dark", true);
    });
  });
}

/* ---------------------------------------------------------
   OPTIONAL NOTIFICATION SOUND (Disabled by Default)
--------------------------------------------------------- */

let sharedAudioContext = null;

function playNotificationChime(forcePreview = false) {
  if (!forcePreview && !readNotificationSoundEnabled()) return;
  if (!appState.hasUserInteracted && !forcePreview) return;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!sharedAudioContext) {
      sharedAudioContext = new AudioCtx();
    }
    if (sharedAudioContext.state === "suspended") {
      sharedAudioContext.resume().catch(() => {});
    }

    const now = sharedAudioContext.currentTime;
    const playNote = (freq, startOffset, duration) => {
      const osc = sharedAudioContext.createOscillator();
      const gain = sharedAudioContext.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.055, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration,
      );
      osc.connect(gain);
      gain.connect(sharedAudioContext.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playNote(587.33, 0, 0.14);
    playNote(880, 0.1, 0.22);
  } catch {
    // Ignore blocked Web Audio playback cleanly
  }
}

/* ---------------------------------------------------------
   WELCOME IMAGE ROTATION (One stable image per visit)
--------------------------------------------------------- */

function revealWelcomeImageWhenReady() {
  if (!welcomeImage) return;
  if (welcomeImage.complete && welcomeImage.naturalWidth > 0) {
    welcomeImage.classList.add("is-loaded");
    return;
  }
  welcomeImage.classList.remove("is-loaded");
  welcomeImage.addEventListener(
    "load",
    () => {
      welcomeImage.classList.add("is-loaded");
    },
    { once: true },
  );
}

function setWelcomeImage(forceRotate = false) {
  if (!welcomeImage || !Array.isArray(WELCOME_IMAGES) || WELCOME_IMAGES.length === 0) {
    return;
  }

  if (appState.welcomeVisitImageSelected && !forceRotate) {
    revealWelcomeImageWhenReady();
    return;
  }

  let previousIndex = -1;
  try {
    const rawPrev = localStorage.getItem(STORAGE_KEYS.WELCOME_IMAGE);
    if (rawPrev !== null && rawPrev !== "") {
      const parsed = Number(rawPrev);
      if (
        Number.isInteger(parsed) &&
        parsed >= 0 &&
        parsed < WELCOME_IMAGES.length
      ) {
        previousIndex = parsed;
      }
    }
  } catch {
    previousIndex = -1;
  }

  const nextIndex =
    previousIndex === -1
      ? 0
      : (previousIndex + 1) % WELCOME_IMAGES.length;

  welcomeImage.classList.remove("is-loaded");
  welcomeImage.src = WELCOME_IMAGES[nextIndex];
  appState.welcomeVisitImageSelected = true;

  try {
    localStorage.setItem(STORAGE_KEYS.WELCOME_IMAGE, String(nextIndex));
  } catch {
    // Ignore storage restriction
  }

  revealWelcomeImageWhenReady();

  welcomeImage.addEventListener(
    "error",
    () => {
      welcomeImage.alt = "Welcome to FESEKAA";
      welcomeImage.classList.add("is-loaded");
    },
    { once: true },
  );
}

/* ---------------------------------------------------------
   ACCESS CONTROL & ROUTING
--------------------------------------------------------- */

function parseHashDestination(hash) {
  const clean = String(hash || "")
    .replace(/^#/, "")
    .trim();
  if (!clean || clean === "welcome") return null;
  if (clean === "signup" || clean === "login") return { authMode: clean };
  if (PROTECTED_VIEWS.includes(clean)) return { view: clean };
  if (HOME_SECTION_IDS.includes(clean)) {
    return { view: "home", sectionId: clean };
  }
  return null;
}

function showWelcomeScreen() {
  closeProfileDropdown();
  setWelcomeImage();
  welcomeScreen?.classList.remove("hidden");
  welcomeScreen?.removeAttribute("hidden");
  authScreen?.classList.add("hidden");
  authScreen?.setAttribute("hidden", "");
  appRoot?.classList.add("hidden");
  appRoot?.setAttribute("hidden", "");
  updateHashSafely("welcome");
}

function openAuthScreen(mode = "signup") {
  closeProfileDropdown();
  setAuthMode(mode);
  welcomeScreen?.classList.add("hidden");
  welcomeScreen?.setAttribute("hidden", "");
  authScreen?.classList.remove("hidden");
  authScreen?.removeAttribute("hidden");
  appRoot?.classList.add("hidden");
  appRoot?.setAttribute("hidden", "");
  updateHashSafely(mode);

  const firstVisibleInput =
    mode === "signup" ? authFields.nameInput : authFields.emailInput;
  window.requestAnimationFrame(() => firstVisibleInput?.focus());
}

function openAuthenticatedApp(destination = null) {
  const user = getActiveSessionUser();
  if (!user) {
    appState.pendingDestination = destination || { view: "home" };
    openAuthScreen("login");
    return;
  }

  appState.currentUser = user;
  loadUserScopedState(user.id);

  welcomeScreen?.classList.add("hidden");
  welcomeScreen?.setAttribute("hidden", "");
  authScreen?.classList.add("hidden");
  authScreen?.setAttribute("hidden", "");
  appRoot?.classList.remove("hidden");
  appRoot?.removeAttribute("hidden");

  updateHeaderProfileControl();
  updateNavBadges();

  const target = destination || appState.pendingDestination || { view: "home" };
  appState.pendingDestination = null;

  navigateToView(target.view || "home", target.sectionId || null);
}

function updateHashSafely(hashName) {
  const targetHash = `#${hashName}`;
  if (window.location.hash !== targetHash) {
    try {
      history.replaceState(null, "", targetHash);
    } catch {
      window.location.hash = targetHash;
    }
  }
}

function handleProtectedNavigationAttempt(destination) {
  if (!getActiveSessionUser()) {
    appState.pendingDestination = destination;
    openAuthScreen("login");
    showToast("Please sign in to access your FESEKAA account.", "info");
    return false;
  }
  return true;
}

window.addEventListener("hashchange", () => {
  const parsed = parseHashDestination(window.location.hash);
  const user = getActiveSessionUser();

  if (!user) {
    if (parsed?.authMode) {
      openAuthScreen(parsed.authMode);
      return;
    }
    if (parsed?.view) {
      appState.pendingDestination = parsed;
      openAuthScreen("login");
      showToast("Authentication is required to access that page.", "warning");
      return;
    }
    showWelcomeScreen();
    return;
  }

  if (parsed?.view) {
    navigateToView(parsed.view, parsed.sectionId || null);
  }
});

/* ---------------------------------------------------------
   AUTHENTICATION UI & VALIDATION
--------------------------------------------------------- */

function clearFieldError(inputEl, errorEl, wrapEl) {
  if (inputEl) inputEl.removeAttribute("aria-invalid");
  if (wrapEl) wrapEl.classList.remove("has-error", "is-valid");
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

function setFieldError(inputEl, errorEl, wrapEl, message) {
  if (inputEl) inputEl.setAttribute("aria-invalid", "true");
  if (wrapEl) {
    wrapEl.classList.add("has-error");
    wrapEl.classList.remove("is-valid");
  }
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
}

function setFieldValid(inputEl, errorEl, wrapEl) {
  if (inputEl) inputEl.setAttribute("aria-invalid", "false");
  if (wrapEl) {
    wrapEl.classList.remove("has-error");
    wrapEl.classList.add("is-valid");
  }
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

function setFormAlert(message = "") {
  if (!authErrorBox) return;
  if (!message) {
    authErrorBox.textContent = "";
    authErrorBox.hidden = true;
    return;
  }
  authErrorBox.innerHTML = `<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> <span>${escapeHTML(message)}</span>`;
  authErrorBox.hidden = false;
}

function resetAuthValidationState() {
  appState.authTouched.clear();
  appState.authSubmitAttempted = false;
  setFormAlert("");

  clearFieldError(
    authFields.nameInput,
    authFields.nameError,
    authFields.nameWrap,
  );
  clearFieldError(
    authFields.emailInput,
    authFields.emailError,
    authFields.emailWrap,
  );
  clearFieldError(
    authFields.phoneInput,
    authFields.phoneError,
    authFields.phoneWrap,
  );
  clearFieldError(
    authFields.passwordInput,
    authFields.passwordError,
    authFields.passwordWrap,
  );
  clearFieldError(
    authFields.confirmInput,
    authFields.confirmError,
    authFields.confirmWrap,
  );
  if (authFields.avatarPicker) {
    authFields.avatarPicker.classList.remove("has-error");
  }
  if (authFields.avatarError) {
    authFields.avatarError.textContent = "";
    authFields.avatarError.hidden = true;
  }
}

function setAuthMode(mode) {
  const isSignup = mode === "signup";
  appState.authMode = isSignup ? "signup" : "login";
  resetAuthValidationState();

  const signupControls = [
    { wrap: authFields.nameWrap, input: authFields.nameInput },
    { wrap: authFields.phoneWrap, input: authFields.phoneInput },
    { wrap: authFields.confirmWrap, input: authFields.confirmInput },
  ];

  signupControls.forEach(({ wrap, input }) => {
    if (wrap) wrap.hidden = !isSignup;
    if (input) {
      input.disabled = !isSignup;
      input.required = isSignup;
    }
  });

  if (authFields.avatarPicker) {
    authFields.avatarPicker.hidden = !isSignup;
    authFields.avatarPicker
      .querySelectorAll('input[name="avatar"]')
      .forEach((radio) => {
        radio.disabled = !isSignup;
      });
  }

  if (authFields.loginAppearancePicker) {
    authFields.loginAppearancePicker.hidden = isSignup;
    const currentTheme = readPreferenceTheme();
    authFields.loginAppearancePicker
      .querySelectorAll('input[name="loginAppearance"]')
      .forEach((radio) => {
        radio.disabled = isSignup;
        radio.checked = radio.value === currentTheme;
      });
  }

  if (authFields.loginOptions) {
    authFields.loginOptions.hidden = isSignup;
  }

  if (authFields.passwordInput) {
    authFields.passwordInput.autocomplete = isSignup
      ? "new-password"
      : "current-password";
    authFields.passwordInput.placeholder = isSignup
      ? "At least 8 characters"
      : "Enter your password";
  }

  if (authEyebrow) {
    authEyebrow.textContent = isSignup
      ? "YOUR NEXT FAVOURITE IS CLOSER"
      : "WELCOME TO FESEKAA";
  }
  if (authTitle) {
    authTitle.textContent = isSignup ? "Create Your Account" : "Welcome Back";
  }
  if (authSubtitle) {
    authSubtitle.textContent = isSignup
      ? "Join FESEKAA and discover your favorite food across Alexandria."
      : "Sign in to continue your FESEKAA experience.";
  }
  if (authSubmitBtn) {
    authSubmitBtn.innerHTML = isSignup
      ? 'Create Account <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>'
      : 'Sign In <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
  }
  if (authSwitchText) {
    authSwitchText.innerHTML = isSignup
      ? 'Already have an account? <button type="button" id="auth-switch-button">Sign In</button>'
      : 'New to FESEKAA? <button type="button" id="auth-switch-button">Create Account</button>';
  }

  if (authFields.passwordInput) authFields.passwordInput.value = "";
  if (authFields.confirmInput) authFields.confirmInput.value = "";
  updateAuthSubmitState();
}

function isAuthFieldCurrentlyValid(fieldName) {
  const isSignup = appState.authMode === "signup";
  if (fieldName === "name" && isSignup) {
    return String(authFields.nameInput?.value || "").trim().length > 0;
  }
  if (fieldName === "email") {
    return isValidEmail(String(authFields.emailInput?.value || "").trim());
  }
  if (fieldName === "phone" && isSignup) {
    return validateEgyptianPhone(authFields.phoneInput?.value || "").valid;
  }
  if (fieldName === "password") {
    const val = String(authFields.passwordInput?.value || "");
    return isSignup
      ? val.length >= AUTH_LIMITS.MIN_PASSWORD_LENGTH
      : val.length > 0;
  }
  if (fieldName === "confirmPassword" && isSignup) {
    const passVal = String(authFields.passwordInput?.value || "");
    const confirmVal = String(authFields.confirmInput?.value || "");
    return confirmVal.length > 0 && confirmVal === passVal;
  }
  if (fieldName === "avatar" && isSignup) {
    return Boolean(authForm?.querySelector('input[name="avatar"]:checked'));
  }
  return true;
}

function updateAuthSubmitState() {
  if (!authSubmitBtn || appState.isAuthSubmitting) return;
  const isSignup = appState.authMode === "signup";
  const fieldsToCheck = isSignup
    ? ["name", "email", "phone", "password", "confirmPassword", "avatar"]
    : ["email", "password"];

  const hasVisibleErrors = fieldsToCheck.some((key) => {
    const isTracked =
      appState.authSubmitAttempted || appState.authTouched.has(key);
    return isTracked && !isAuthFieldCurrentlyValid(key);
  });

  const allValid = fieldsToCheck.every((key) => isAuthFieldCurrentlyValid(key));
  authSubmitBtn.disabled = hasVisibleErrors;
  authSubmitBtn.setAttribute("aria-disabled", String(!allValid));
}

function validateAuthField(fieldName, forceShow = false) {
  const shouldShow =
    forceShow ||
    appState.authSubmitAttempted ||
    appState.authTouched.has(fieldName);

  const isSignup = appState.authMode === "signup";

  // Allow positive green feedback immediately as soon as an untouched field becomes valid
  if (!shouldShow) {
    if (isAuthFieldCurrentlyValid(fieldName)) {
      if (fieldName === "name" && isSignup) {
        setFieldValid(authFields.nameInput, authFields.nameError, authFields.nameWrap);
      } else if (fieldName === "email") {
        setFieldValid(authFields.emailInput, authFields.emailError, authFields.emailWrap);
      } else if (fieldName === "phone" && isSignup) {
        setFieldValid(authFields.phoneInput, authFields.phoneError, authFields.phoneWrap);
      } else if (fieldName === "password") {
        setFieldValid(authFields.passwordInput, authFields.passwordError, authFields.passwordWrap);
      } else if (fieldName === "confirmPassword" && isSignup) {
        setFieldValid(authFields.confirmInput, authFields.confirmError, authFields.confirmWrap);
      }
    }
    return true;
  }

  if (fieldName === "name" && isSignup) {
    const val = String(authFields.nameInput?.value || "").trim();
    if (!val) {
      setFieldError(
        authFields.nameInput,
        authFields.nameError,
        authFields.nameWrap,
        "Full name is required.",
      );
      return false;
    }
    setFieldValid(
      authFields.nameInput,
      authFields.nameError,
      authFields.nameWrap,
    );
    return true;
  }

  if (fieldName === "email") {
    const val = String(authFields.emailInput?.value || "").trim();
    if (!val) {
      setFieldError(
        authFields.emailInput,
        authFields.emailError,
        authFields.emailWrap,
        "Email address is required.",
      );
      return false;
    }
    if (!isValidEmail(val)) {
      setFieldError(
        authFields.emailInput,
        authFields.emailError,
        authFields.emailWrap,
        "Please enter a valid email address.",
      );
      return false;
    }
    setFieldValid(
      authFields.emailInput,
      authFields.emailError,
      authFields.emailWrap,
    );
    return true;
  }

  if (fieldName === "phone" && isSignup) {
    const val = String(authFields.phoneInput?.value || "").trim();
    const phoneResult = validateEgyptianPhone(val);
    if (!phoneResult.valid) {
      setFieldError(
        authFields.phoneInput,
        authFields.phoneError,
        authFields.phoneWrap,
        phoneResult.message,
      );
      return false;
    }
    setFieldValid(
      authFields.phoneInput,
      authFields.phoneError,
      authFields.phoneWrap,
    );
    return true;
  }

  if (fieldName === "password") {
    const val = String(authFields.passwordInput?.value || "");
    if (!val) {
      setFieldError(
        authFields.passwordInput,
        authFields.passwordError,
        authFields.passwordWrap,
        "Password is required.",
      );
      return false;
    }
    if (isSignup && val.length < AUTH_LIMITS.MIN_PASSWORD_LENGTH) {
      setFieldError(
        authFields.passwordInput,
        authFields.passwordError,
        authFields.passwordWrap,
        `Password must be at least ${AUTH_LIMITS.MIN_PASSWORD_LENGTH} characters.`,
      );
      return false;
    }
    setFieldValid(
      authFields.passwordInput,
      authFields.passwordError,
      authFields.passwordWrap,
    );
    return true;
  }

  if (fieldName === "confirmPassword" && isSignup) {
    const passVal = String(authFields.passwordInput?.value || "");
    const confirmVal = String(authFields.confirmInput?.value || "");
    if (!confirmVal) {
      setFieldError(
        authFields.confirmInput,
        authFields.confirmError,
        authFields.confirmWrap,
        "Please confirm your password.",
      );
      return false;
    }
    if (confirmVal !== passVal) {
      setFieldError(
        authFields.confirmInput,
        authFields.confirmError,
        authFields.confirmWrap,
        "Passwords do not match.",
      );
      return false;
    }
    setFieldValid(
      authFields.confirmInput,
      authFields.confirmError,
      authFields.confirmWrap,
    );
    return true;
  }

  if (fieldName === "avatar" && isSignup) {
    const selected = authForm?.querySelector('input[name="avatar"]:checked');
    if (!selected) {
      authFields.avatarPicker?.classList.add("has-error");
      if (authFields.avatarError) {
        authFields.avatarError.textContent =
          "Please select an avatar to complete your profile.";
        authFields.avatarError.hidden = false;
      }
      return false;
    }
    authFields.avatarPicker?.classList.remove("has-error");
    if (authFields.avatarError) {
      authFields.avatarError.textContent = "";
      authFields.avatarError.hidden = true;
    }
    return true;
  }

  return true;
}

function bindPasswordToggle(buttonEl, inputEl, labelBase) {
  buttonEl?.addEventListener("click", () => {
    if (!inputEl) return;
    const isPassword = inputEl.type === "password";
    inputEl.type = isPassword ? "text" : "password";
    const icon = buttonEl.querySelector("i");
    if (icon) {
      icon.className = isPassword
        ? "fa-regular fa-eye-slash"
        : "fa-regular fa-eye";
    }
    buttonEl.setAttribute("aria-pressed", String(isPassword));
    buttonEl.setAttribute(
      "aria-label",
      isPassword ? `Hide ${labelBase}` : `Show ${labelBase}`,
    );
  });
}

function initializeAuthHandlers() {
  createAccountBtn?.addEventListener("click", () => openAuthScreen("signup"));
  signInBtn?.addEventListener("click", () => openAuthScreen("login"));

  authBackBtn?.addEventListener("click", () => {
    appState.pendingDestination = null;
    showWelcomeScreen();
  });

  authBrandLink?.addEventListener("click", (event) => {
    event.preventDefault();
    appState.pendingDestination = null;
    showWelcomeScreen();
  });

  authSwitchText?.addEventListener("click", (event) => {
    const btn = event.target.closest("#auth-switch-button");
    if (!btn) return;
    openAuthScreen(appState.authMode === "signup" ? "login" : "signup");
  });

  bindPasswordToggle(passwordToggleBtn, authFields.passwordInput, "password");
  bindPasswordToggle(
    confirmPasswordToggleBtn,
    authFields.confirmInput,
    "confirm password",
  );

  const fieldBindings = [
    ["name", authFields.nameInput],
    ["email", authFields.emailInput],
    ["phone", authFields.phoneInput],
    ["password", authFields.passwordInput],
    ["confirmPassword", authFields.confirmInput],
  ];

  fieldBindings.forEach(([key, input]) => {
    if (!input) return;
    input.addEventListener("blur", () => {
      appState.authTouched.add(key);
      validateAuthField(key);
      updateAuthSubmitState();
    });
    input.addEventListener("input", () => {
      setFormAlert("");
      const rawVal = String(input.value || "");
      const trimmedVal = rawVal.trim();
      const compactPhone = trimmedVal.replace(/[\s\-().]/g, "");
      const hasInvalidPhonePrefix =
        compactPhone.length >= 2 &&
        (/^0[^01]/.test(compactPhone) ||
          (compactPhone.length >= 3 && /^01[^0125]/.test(compactPhone)) ||
          /^\+[^2]/.test(compactPhone) ||
          /^\+2[^0]/.test(compactPhone));

      // Meaningful real-time interaction triggers immediate live validation
      if (
        (key === "phone" &&
          (/[^\d\s\-().+]/.test(rawVal) ||
            hasInvalidPhonePrefix ||
            trimmedVal.length >= 4)) ||
        (key === "email" && trimmedVal.length >= 3) ||
        (key === "name" && trimmedVal.length >= 2) ||
        (key === "password" && rawVal.length >= 2) ||
        (key === "confirmPassword" && rawVal.length >= 1)
      ) {
        appState.authTouched.add(key);
      }

      validateAuthField(key);

      if (key === "password" && appState.authMode === "signup") {
        const confirmVal = String(authFields.confirmInput?.value || "");
        if (
          confirmVal.length > 0 ||
          appState.authTouched.has("confirmPassword") ||
          appState.authSubmitAttempted
        ) {
          appState.authTouched.add("confirmPassword");
          validateAuthField("confirmPassword");
        }
      }

      updateAuthSubmitState();
    });
  });

  authFields.avatarPicker
    ?.querySelectorAll('input[name="avatar"]')
    .forEach((radio) => {
      radio.addEventListener("change", () => {
        appState.authTouched.add("avatar");
        validateAuthField("avatar");
        updateAuthSubmitState();
      });
    });

  authFields.loginAppearancePicker
    ?.querySelectorAll('input[name="loginAppearance"]')
    .forEach((radio) => {
      radio.addEventListener("change", () => {
        if (radio.checked) {
          applyTheme(radio.value === "dark" ? "dark" : "light", true);
        }
      });
    });

  authForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (appState.isAuthSubmitting) return;

    appState.authSubmitAttempted = true;
    setFormAlert("");

    const isSignup = appState.authMode === "signup";
    const fieldsToCheck = isSignup
      ? ["name", "email", "phone", "password", "confirmPassword", "avatar"]
      : ["email", "password"];

    const results = fieldsToCheck.map((key) => ({
      key,
      valid: validateAuthField(key, true),
    }));

    const firstInvalid = results.find((item) => !item.valid);
    if (firstInvalid) {
      updateAuthSubmitState();
      const focusTargetMap = {
        name: authFields.nameInput,
        email: authFields.emailInput,
        phone: authFields.phoneInput,
        password: authFields.passwordInput,
        confirmPassword: authFields.confirmInput,
        avatar: authFields.avatarPicker?.querySelector('input[name="avatar"]'),
      };
      focusTargetMap[firstInvalid.key]?.focus();
      return;
    }

    appState.isAuthSubmitting = true;
    if (authSubmitBtn) {
      authSubmitBtn.disabled = true;
      authSubmitBtn.innerHTML = isSignup
        ? '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Creating Account...'
        : '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Signing In...';
    }

    try {
      if (isSignup) {
        const selectedAvatar =
          authForm.querySelector('input[name="avatar"]:checked')?.value || "";
        const res = await registerDemoAccount({
          name: authFields.nameInput?.value,
          email: authFields.emailInput?.value,
          phone: authFields.phoneInput?.value,
          password: authFields.passwordInput?.value,
          confirmPassword: authFields.confirmInput?.value,
          avatar: selectedAvatar,
        });

        if (!res.ok) {
          setFormAlert(res.message);
          if (res.field === "email") {
            setFieldError(
              authFields.emailInput,
              authFields.emailError,
              authFields.emailWrap,
              res.message,
            );
            authFields.emailInput?.focus();
          }
          return;
        }

        if (authFields.passwordInput) authFields.passwordInput.value = "";
        if (authFields.confirmInput) authFields.confirmInput.value = "";
        authForm.reset();

        openAuthenticatedApp();
        showToast(
          `Welcome to FESEKAA, ${res.user.name}.`,
          "success",
          "Account Created",
        );
      } else {
        const res = await signInDemoAccount({
          email: authFields.emailInput?.value,
          password: authFields.passwordInput?.value,
        });

        if (!res.ok) {
          setFormAlert(res.message);
          if (res.field === "email") {
            setFieldError(
              authFields.emailInput,
              authFields.emailError,
              authFields.emailWrap,
              res.message,
            );
            authFields.emailInput?.focus();
          } else if (res.field === "password") {
            if (authFields.passwordInput) authFields.passwordInput.value = "";
            setFieldError(
              authFields.passwordInput,
              authFields.passwordError,
              authFields.passwordWrap,
              res.message,
            );
            authFields.passwordInput?.focus();
          }
          return;
        }

        if (authFields.passwordInput) authFields.passwordInput.value = "";
        authForm.reset();

        openAuthenticatedApp();
        showToast(
          `Welcome back, ${res.user.name}.`,
          "success",
          "Signed In",
        );
      }
    } finally {
      appState.isAuthSubmitting = false;
      if (authSubmitBtn) {
        authSubmitBtn.innerHTML =
          appState.authMode === "signup"
            ? 'Create Account <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>'
            : 'Sign In <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
      }
      updateAuthSubmitState();
    }
  });
}

/* ---------------------------------------------------------
   PROFILE AVATAR PILL & ACCOUNT DROPDOWN
--------------------------------------------------------- */

function closeProfileDropdown() {
  if (!profileDropdown || !profileShortcutBtn) return;
  profileDropdown.hidden = true;
  profileShortcutBtn.setAttribute("aria-expanded", "false");
}

function openProfileDropdown() {
  if (!profileDropdown || !profileShortcutBtn) return;
  profileDropdown.hidden = false;
  profileShortcutBtn.setAttribute("aria-expanded", "true");
  dropdownProfileBtn?.focus();
}

function toggleProfileDropdown() {
  if (!profileDropdown) return;
  if (profileDropdown.hidden) {
    openProfileDropdown();
  } else {
    closeProfileDropdown();
  }
}

function updateHeaderProfileControl() {
  const user = appState.currentUser;
  const avatar = user && AVATAR_ASSETS[user.avatar] ? AVATAR_ASSETS[user.avatar] : null;

  // Important: Do NOT display the user's profile avatar directly inside the Navbar.
  if (headerAvatarSlot) {
    headerAvatarSlot.innerHTML =
      '<i class="fa-regular fa-user" aria-hidden="true"></i>';
  }

  if (profileShortcutBtn) {
    profileShortcutBtn.setAttribute(
      "aria-label",
      user ? `${user.name} account menu` : "Open account menu",
    );
  }

  if (dropdownUserAvatar && avatar) {
    dropdownUserAvatar.src = avatar.src;
    dropdownUserAvatar.alt = avatar.alt;
  }
  if (dropdownUserName) {
    dropdownUserName.textContent = user?.name || "";
  }
  if (dropdownUserEmail) {
    dropdownUserEmail.textContent = user?.email || "";
  }
}

function initializeProfileDropdown() {
  profileShortcutBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    closeNotificationsPanel();
    toggleProfileDropdown();
  });

  dropdownProfileBtn?.addEventListener("click", () => {
    closeProfileDropdown();
    navigateToView("profile");
  });

  dropdownSettingsBtn?.addEventListener("click", () => {
    closeProfileDropdown();
    navigateToView("settings");
  });

  dropdownSignoutBtn?.addEventListener("click", () => {
    closeProfileDropdown();
    openSignOutDialog();
  });

  // Keyboard navigation inside dropdown
  profileDropdown?.addEventListener("keydown", (event) => {
    const items = Array.from(profileDropdown.querySelectorAll('[role="menuitem"]'));
    if (!items.length) return;
    const currentIndex = items.indexOf(document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeProfileDropdown();
      profileShortcutBtn?.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!profileDropdown || profileDropdown.hidden) return;
    if (!profileMenuWrap?.contains(event.target)) {
      closeProfileDropdown();
    }
  });
}

/* ---------------------------------------------------------
   USER-SCOPED STATE LOADING & NAV BADGES
--------------------------------------------------------- */

function clearOrderTimers() {
  appState.activeOrderTimers.forEach((timerId) => window.clearTimeout(timerId));
  appState.activeOrderTimers = [];
  if (appState.orderCountdownIntervalId) {
    window.clearInterval(appState.orderCountdownIntervalId);
    appState.orderCountdownIntervalId = null;
  }
}

function syncElapsedOrdersAndNotify(userId) {
  if (!userId) return false;
  const transitions = syncElapsedOrdersForUser(userId);
  if (!transitions.length) return false;

  transitions.forEach(({ order, step }) => {
    const firstMealName = order.items?.[0]?.mealName || "Order";
    emitOrderNotification(userId, {
      orderId: order.id,
      orderNumber: order.orderNumber,
      restaurantName: order.restaurantName,
      restaurantLogo: order.restaurantLogo,
      title: step.label,
      message: `${order.orderNumber} · ${order.restaurantName} (${firstMealName}) — ${step.message}`,
      tone: step.tone,
      statusKey: step.key,
      eventKey: `order:${order.id}:status:${step.key}`,
    });
  });

  if (appState.currentView === "orders") {
    renderOrdersView();
  }
  return true;
}

function getOrderRemainingMs(order) {
  const createdMs = new Date(order.createdAt).getTime();
  const durationMs = Number(order.estimatedDurationMs) || ORDER_TOTAL_DURATION_MS;
  if (!Number.isFinite(createdMs)) return 0;
  return Math.max(0, createdMs + durationMs - Date.now());
}

function updateLiveOrderTimerDisplays() {
  const userId = appState.currentUser?.id;
  if (!userId) return;

  syncElapsedOrdersAndNotify(userId);

  const orders = getUserOrders(userId);
  const timerNodes = document.querySelectorAll("[data-order-timer]");
  timerNodes.forEach((node) => {
    const orderId = node.dataset.orderTimer;
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const remainingMs = getOrderRemainingMs(order);
    const isComplete =
      order.status === ORDER_STATUS_SEQUENCE[ORDER_STATUS_SEQUENCE.length - 1].key ||
      remainingMs <= 0;
    node.classList.toggle("is-complete", isComplete);
    node.innerHTML = isComplete
      ? `<i class="fa-solid fa-circle-check" aria-hidden="true"></i> Completed`
      : `<i class="fa-regular fa-clock" aria-hidden="true"></i> Est. time: ${escapeHTML(formatCountdownMs(remainingMs))}`;
  });
}

function startOrderCountdownTicker() {
  if (appState.orderCountdownIntervalId) {
    window.clearInterval(appState.orderCountdownIntervalId);
  }
  appState.orderCountdownIntervalId = window.setInterval(() => {
    if (!appState.currentUser?.id) return;
    updateLiveOrderTimerDisplays();
  }, 1000);
}

function loadUserScopedState(userId) {
  const surprise = getSurpriseState(userId);
  appState.surpriseAttempts = surprise.attempts;
  appState.surpriseOfferId = surprise.offerId;
  appState.surpriseMealId = surprise.mealId;
  appState.surpriseRestaurantId = surprise.restaurantId;

  syncSurpriseSectionUI();
  renderCategories();
  renderEditorialSections();
  renderRestaurants();
  renderMeals();
  updateSearchResultsInfo();
  renderNotificationsList();
  syncElapsedOrdersAndNotify(userId);
  startOrderCountdownTicker();
}

function updateNavBadges() {
  const userId = appState.currentUser?.id;
  const favs = getUserFavorites(userId);
  const favTotal = favs.restaurants.length + favs.meals.length;
  const orders = getUserOrders(userId);
  const cart = getUserCart(userId);
  const cartTotals = calculateCartTotals(cart.items);
  const notifications = getUserNotifications(userId);
  const unreadCount = notifications.filter((n) => !n.read).length;

  if (navFavCount) {
    navFavCount.textContent = String(favTotal);
    navFavCount.hidden = favTotal === 0;
  }
  if (mobileFavCount) {
    mobileFavCount.textContent = String(favTotal);
    mobileFavCount.hidden = favTotal === 0;
  }
  if (navOrdersCount) {
    navOrdersCount.textContent = String(orders.length);
    navOrdersCount.hidden = orders.length === 0;
  }
  if (mobileOrdersCount) {
    mobileOrdersCount.textContent = String(orders.length);
    mobileOrdersCount.hidden = orders.length === 0;
  }
  if (navCartCount) {
    navCartCount.textContent = String(cartTotals.totalItemCount);
    navCartCount.hidden = cartTotals.totalItemCount === 0;
  }
  if (mobileCartCount) {
    mobileCartCount.textContent = String(cartTotals.totalItemCount);
    mobileCartCount.hidden = cartTotals.totalItemCount === 0;
  }
  if (navNotificationsCount) {
    navNotificationsCount.textContent = String(unreadCount);
    navNotificationsCount.hidden = unreadCount === 0;
  }
}

/* ---------------------------------------------------------
   IN-APP ORDER NOTIFICATIONS UI & MOBILE NAVIGATION DRAWER
--------------------------------------------------------- */

function closeNotificationsPanel() {
  if (!notificationsPanel || !navNotificationsBtn) return;
  notificationsPanel.hidden = true;
  navNotificationsBtn.setAttribute("aria-expanded", "false");
}

function openNotificationsPanel() {
  if (!notificationsPanel || !navNotificationsBtn) return;
  closeProfileDropdown();
  closeMobileNavDrawer();
  renderNotificationsList();
  notificationsPanel.hidden = false;
  navNotificationsBtn.setAttribute("aria-expanded", "true");
}

function toggleNotificationsPanel() {
  if (!notificationsPanel) return;
  if (notificationsPanel.hidden) {
    openNotificationsPanel();
  } else {
    closeNotificationsPanel();
  }
}

function renderNotificationsList() {
  if (!notificationsListEl) return;
  const userId = appState.currentUser?.id;
  const notifications = getUserNotifications(userId);

  if (!notifications.length) {
    notificationsListEl.innerHTML = `
      <div class="notifications-empty">
        <i class="fa-regular fa-bell" aria-hidden="true"></i>
        <p>No order notifications yet. Place an order to receive in-app status updates.</p>
      </div>
    `;
    return;
  }

  notificationsListEl.innerHTML = notifications
    .map(
      (item) => `
      <button
        type="button"
        class="notification-item ${item.read ? "" : "is-unread"}"
        data-notification-id="${escapeHTML(item.id)}"
        data-notification-order="${escapeHTML(item.orderId || "")}"
      >
        ${
          item.restaurantLogo
            ? `<img src="${escapeHTML(item.restaurantLogo)}" alt="" class="notification-item-logo" />`
            : `<span class="toast-icon"><i class="fa-solid fa-receipt" aria-hidden="true"></i></span>`
        }
        <div class="notification-item-copy">
          <div class="notification-item-top">
            <strong>${escapeHTML(item.title || "Order Update")}</strong>
            ${item.read ? "" : '<span class="notification-unread-dot" aria-label="Unread"></span>'}
          </div>
          <p>${escapeHTML(item.message)}</p>
          <span class="notification-item-time">${escapeHTML(formatDateTime(item.createdAt))}</span>
        </div>
      </button>
    `,
    )
    .join("");
}

function emitOrderNotification(userId, payload) {
  if (!userId) return;
  const res = addUserNotification(userId, payload);
  if (!res.added) return;

  updateNavBadges();
  if (notificationsPanel && !notificationsPanel.hidden) {
    renderNotificationsList();
  }
  showToast(
    payload.message,
    payload.tone || "info",
    payload.title || "Order Update",
    payload.restaurantLogo || "",
  );
  playNotificationChime(false);
}

function initializeNotificationsUI() {
  navNotificationsBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleNotificationsPanel();
  });

  notificationsMarkAllBtn?.addEventListener("click", () => {
    const userId = appState.currentUser?.id;
    if (!userId) return;
    markAllNotificationsRead(userId);
    updateNavBadges();
    renderNotificationsList();
  });

  notificationsClearBtn?.addEventListener("click", () => {
    const userId = appState.currentUser?.id;
    if (!userId) return;
    clearUserNotifications(userId);
    updateNavBadges();
    renderNotificationsList();
  });

  notificationsListEl?.addEventListener("click", (event) => {
    const itemBtn = event.target.closest("[data-notification-id]");
    if (!itemBtn) return;
    const userId = appState.currentUser?.id;
    if (!userId) return;
    const notifId = itemBtn.dataset.notificationId;
    const orderId = itemBtn.dataset.notificationOrder;

    markNotificationRead(userId, notifId);
    updateNavBadges();
    closeNotificationsPanel();
    navigateToView("orders");
    if (orderId) {
      openOrderDetailsModal(orderId);
    }
  });

  document.addEventListener("click", (event) => {
    if (!notificationsPanel || notificationsPanel.hidden) return;
    if (!notificationsMenuWrap?.contains(event.target)) {
      closeNotificationsPanel();
    }
  });
}

function closeMobileNavDrawer() {
  if (!mobileNavDrawer || !mobileNavToggleBtn) return;
  mobileNavDrawer.hidden = true;
  if (mobileNavBackdrop) mobileNavBackdrop.hidden = true;
  mobileNavToggleBtn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("modal-open");
}

function openMobileNavDrawer() {
  if (!mobileNavDrawer || !mobileNavToggleBtn) return;
  closeProfileDropdown();
  closeNotificationsPanel();
  if (mobileNavBackdrop) mobileNavBackdrop.hidden = false;
  mobileNavDrawer.hidden = false;
  mobileNavToggleBtn.setAttribute("aria-expanded", "true");
  document.body.classList.add("modal-open");
  mobileNavCloseBtn?.focus();
}

function initializeMobileDrawer() {
  mobileNavToggleBtn?.addEventListener("click", () => {
    if (mobileNavDrawer?.hidden) {
      openMobileNavDrawer();
    } else {
      closeMobileNavDrawer();
    }
  });

  mobileNavCloseBtn?.addEventListener("click", () => {
    closeMobileNavDrawer();
    mobileNavToggleBtn?.focus();
  });

  mobileNavBackdrop?.addEventListener("click", closeMobileNavDrawer);

  mobileNavDrawer?.addEventListener("click", (event) => {
    const linkBtn = event.target.closest("[data-mobile-view]");
    if (!linkBtn) return;
    const view = linkBtn.dataset.mobileView || "home";
    const targetSection = linkBtn.dataset.mobileTarget || null;
    closeMobileNavDrawer();

    if (view === "surprise") {
      navigateToView("home", "surprise-section");
      setActiveNavView("surprise");
      return;
    }
    if (view === "faq") {
      navigateToView("home", "faq-section");
      setActiveNavView("faq");
      return;
    }
    navigateToView(view, targetSection);
  });

  mobileSignoutBtn?.addEventListener("click", () => {
    closeMobileNavDrawer();
    openSignOutDialog();
  });
}

/* ---------------------------------------------------------
   MAIN NAVIGATION & VIEW SWITCHING
--------------------------------------------------------- */

function setActiveNavView(view) {
  const links = mainNav ? Array.from(mainNav.querySelectorAll(".nav-link")) : [];
  links.forEach((link) => {
    const isMatch = link.dataset.view === view;
    link.classList.toggle("active", isMatch);
    if (isMatch) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }

    if (link.id === "nav-favorites") {
      const icon = link.querySelector("i");
      if (icon) {
        icon.className = isMatch ? "fa-solid fa-heart" : "fa-regular fa-heart";
      }
    }
  });

  mobileNavDrawer
    ?.querySelectorAll("[data-mobile-view]")
    .forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mobileView === view);
    });
}

function navigateToView(view, sectionId = null) {
  if (!handleProtectedNavigationAttempt({ view, sectionId })) return;

  closeProfileDropdown();
  closeNotificationsPanel();
  closeMobileNavDrawer();

  if (view !== "cart" && view !== "checkout") {
    appState.previousBrowsingView = view;
  }

  appState.currentView = view;
  const activeNavKey =
    view === "home" && sectionId === "surprise-section"
      ? "surprise"
      : view === "home" && sectionId === "faq-section"
        ? "faq"
        : view;
  setActiveNavView(activeNavKey);

  homeView?.classList.toggle("hidden", view !== "home");
  favoritesView?.classList.toggle("hidden", view !== "favorites");
  cartView?.classList.toggle("hidden", view !== "cart");
  checkoutView?.classList.toggle("hidden", view !== "checkout");
  ordersView?.classList.toggle("hidden", view !== "orders");
  profileView?.classList.toggle("hidden", view !== "profile");
  settingsView?.classList.toggle("hidden", view !== "settings");

  if (view === "home") {
    renderRestaurants();
    renderMeals();
    updateSearchResultsInfo();
    syncSurpriseSectionUI();

    if (sectionId && document.getElementById(sectionId)) {
      updateHashSafely(sectionId);
      document.getElementById(sectionId).scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    } else {
      updateHashSafely("home");
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  } else if (view === "favorites") {
    updateHashSafely("favorites");
    renderFavoritesView();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "cart") {
    updateHashSafely("cart");
    renderCartView();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "checkout") {
    updateHashSafely("checkout");
    renderCheckoutView();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "orders") {
    updateHashSafely("orders");
    renderOrdersView();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "profile") {
    updateHashSafely("profile");
    renderProfileView();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "settings") {
    updateHashSafely("settings");
    renderSettingsView();
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

function initializeNavigation() {
  navHomeLink?.addEventListener("click", (event) => {
    event.preventDefault();
    navigateToView("home", "hero-section");
  });

  navSurpriseBtn?.addEventListener("click", () => {
    navigateToView("home", "surprise-section");
  });

  document.getElementById("home-brand")?.addEventListener("click", (event) => {
    event.preventDefault();
    navigateToView("home", "hero-section");
  });

  navFavoritesBtn?.addEventListener("click", () => navigateToView("favorites"));
  navOrdersBtn?.addEventListener("click", () => navigateToView("orders"));
  navCartBtn?.addEventListener("click", () => navigateToView("cart"));

  document
    .getElementById("checkout-back-cart-btn")
    ?.addEventListener("click", () => navigateToView("cart"));

  document.querySelectorAll("[data-go-home]").forEach((btn) => {
    btn.addEventListener("click", () => navigateToView("home", "hero-section"));
  });

  document.querySelectorAll("[data-footer-view]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigateToView(link.dataset.footerView || "home");
    });
  });

  document.querySelectorAll("[data-footer-section]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigateToView("home", link.dataset.footerSection || "hero-section");
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    if (
      anchor.hasAttribute("data-view") ||
      anchor.hasAttribute("data-footer-view") ||
      anchor.hasAttribute("data-footer-section") ||
      anchor.id === "home-brand" ||
      anchor.id === "auth-brand-link" ||
      anchor.classList.contains("welcome-brand")
    ) {
      return;
    }
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href")?.slice(1);
      if (!targetId) return;
      const el = document.getElementById(targetId);
      if (!el) return;
      event.preventDefault();
      if (appState.currentView !== "home") {
        navigateToView("home", targetId);
      } else {
        if (targetId === "surprise-section") setActiveNavView("surprise");
        if (targetId === "faq-section") setActiveNavView("faq");
        el.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  });
}

/* ---------------------------------------------------------
   CATEGORIES, SEARCH & SORTING
--------------------------------------------------------- */

function renderCategories() {
  if (!categoryList) return;
  const allOffers = getHydratedOffers();
  const populatedCategories = MEAL_CATEGORIES.filter((cat) => {
    if (cat === "All") return true;
    return allOffers.some((offer) =>
      offer.categories.some((c) => normalizeText(c) === normalizeText(cat)),
    );
  });

  categoryList.innerHTML = populatedCategories
    .map((cat) => {
      const isActive =
        normalizeText(appState.category) === normalizeText(cat);
      return `
        <button
          class="category-chip ${isActive ? "active" : ""}"
          type="button"
          data-category="${escapeHTML(cat)}"
          aria-pressed="${isActive}"
        >
          ${escapeHTML(cat)}
        </button>
      `;
    })
    .join("");
}

function matchesSearchRestaurant(restaurant, query) {
  if (!query) return true;
  if (
    normalizeText(restaurant.name).includes(query) ||
    normalizeText(restaurant.area).includes(query) ||
    normalizeText(restaurant.type).includes(query)
  ) {
    return true;
  }
  return getOffersForRestaurant(restaurant.id).some(
    (offer) =>
      normalizeText(offer.mealName).includes(query) ||
      offer.categories.some((c) => normalizeText(c).includes(query)),
  );
}

function matchesSearchOffer(offer, query) {
  if (!query) return true;
  return (
    normalizeText(offer.mealName).includes(query) ||
    normalizeText(offer.restaurantName).includes(query) ||
    normalizeText(offer.restaurantArea).includes(query) ||
    offer.categories.some((c) => normalizeText(c).includes(query))
  );
}

function matchesCategoryOffer(offer) {
  if (appState.category === "All") return true;
  return offer.categories.some(
    (c) => normalizeText(c) === normalizeText(appState.category),
  );
}

function matchesCategoryRestaurant(restaurant) {
  if (appState.category === "All") return true;
  return getOffersForRestaurant(restaurant.id).some((offer) =>
    matchesCategoryOffer(offer),
  );
}

function getFilteredRestaurants() {
  const query = normalizeText(appState.search);
  const filtered = RESTAURANTS.filter(
    (r) =>
      matchesSearchRestaurant(r, query) && matchesCategoryRestaurant(r),
  );
  const sortKey = SORT_MODES[appState.sortModeIndex]?.key || "featured";
  if (sortKey === "featured") {
    return filtered;
  }
  const ascending = sortKey !== "name-desc";
  return [...filtered].sort((a, b) =>
    ascending
      ? normalizeText(a.name).localeCompare(normalizeText(b.name))
      : normalizeText(b.name).localeCompare(normalizeText(a.name)),
  );
}

function getFilteredOffers() {
  const query = normalizeText(appState.search);
  const filtered = getHydratedOffers().filter(
    (o) => matchesSearchOffer(o, query) && matchesCategoryOffer(o),
  );
  const sortKey = SORT_MODES[appState.sortModeIndex]?.key || "featured";

  if (sortKey === "featured") {
    return buildVariedOfferOrder(filtered);
  }

  return [...filtered].sort((a, b) => {
    if (sortKey === "name-desc") {
      return normalizeText(b.mealName).localeCompare(normalizeText(a.mealName));
    }
    if (sortKey === "price-asc") {
      return a.price - b.price || a.mealName.localeCompare(b.mealName);
    }
    if (sortKey === "price-desc") {
      return b.price - a.price || a.mealName.localeCompare(b.mealName);
    }
    return normalizeText(a.mealName).localeCompare(normalizeText(b.mealName));
  });
}

function updateSearchResultsInfo() {
  if (!searchResultsInfo) return;
  const query = normalizeText(appState.search);
  const restaurantCount = getFilteredRestaurants().length;
  const offerCount = getFilteredOffers().length;

  if (!query && appState.category === "All") {
    searchResultsInfo.textContent = "";
    return;
  }

  searchResultsInfo.textContent = `${restaurantCount} ${restaurantCount === 1 ? "restaurant" : "restaurants"} and ${offerCount} ${offerCount === 1 ? "meal offer" : "meal offers"} match your selection.`;
}

function resetDiscoveryFilters() {
  appState.search = "";
  appState.category = "All";
  if (searchInput) searchInput.value = "";
  clearSearchBtn?.classList.add("hidden");

  renderCategories();
  renderRestaurants();
  renderMeals();
  updateSearchResultsInfo();
}

function initializeDiscoveryControls() {
  const handleSearch = () => {
    appState.search = searchInput?.value || "";
    clearSearchBtn?.classList.toggle("hidden", appState.search.length === 0);
    renderRestaurants();
    renderMeals();
    updateSearchResultsInfo();
  };

  searchInput?.addEventListener("input", handleSearch);

  clearSearchBtn?.addEventListener("click", () => {
    if (!searchInput) return;
    searchInput.value = "";
    appState.search = "";
    handleSearch();
    searchInput.focus();
  });

  categoryList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    appState.category = button.dataset.category || "All";
    renderCategories();
    renderRestaurants();
    renderMeals();
    updateSearchResultsInfo();
  });

  sortBtn?.addEventListener("click", () => {
    appState.sortModeIndex = (appState.sortModeIndex + 1) % SORT_MODES.length;
    const mode = SORT_MODES[appState.sortModeIndex];
    const label = sortBtn.querySelector("span");
    const icon = sortBtn.querySelector("i");

    if (label) label.textContent = mode.label;
    if (icon) {
      icon.className =
        mode.key === "name-desc" || mode.key === "price-desc"
          ? "fa-solid fa-arrow-up-wide-short"
          : "fa-solid fa-arrow-down-wide-short";
    }
    sortBtn.setAttribute("aria-pressed", String(appState.sortModeIndex > 0));

    renderRestaurants();
    renderMeals();
  });

  if (sortBtn) {
    const initialMode = SORT_MODES[appState.sortModeIndex];
    const label = sortBtn.querySelector("span");
    if (label && initialMode) label.textContent = initialMode.label;
  }

  document.querySelectorAll("[data-reset-discovery]").forEach((btn) => {
    btn.addEventListener("click", resetDiscoveryFilters);
  });
}

/* ---------------------------------------------------------
   CARD RENDERING (Restaurants + Meal Offers)
--------------------------------------------------------- */

function createRestaurantCardHTML(restaurant) {
  const safeId = escapeHTML(restaurant.id);
  const safeName = escapeHTML(restaurant.name);
  const safeType = escapeHTML(restaurant.type);
  const safeArea = escapeHTML(restaurant.area);
  const safeLogo = escapeHTML(restaurant.logo);
  const isFav = isFavoriteItem(
    appState.currentUser?.id,
    "restaurant",
    restaurant.id,
  );

  const statusMarkup = !restaurant.orderable
    ? `<span class="restaurant-status unavailable"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Ordering unavailable</span>`
    : restaurant.menuStatus === "pending"
      ? `<span class="restaurant-status pending"><i class="fa-regular fa-clock" aria-hidden="true"></i> Menu pending</span>`
      : `<span class="restaurant-status"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Available for ordering</span>`;

  return `
    <article class="restaurant-card" data-restaurant-id="${safeId}" tabindex="0" role="button" aria-label="Open ${safeName} menu and details">
      <div class="restaurant-card-top">
        <button
          type="button"
          class="fav-icon-btn ${isFav ? "is-favorite" : ""}"
          data-fav-type="restaurant"
          data-fav-id="${safeId}"
          aria-label="${isFav ? `Remove ${safeName} from favorites` : `Add ${safeName} to favorites`}"
          aria-pressed="${isFav}"
        >
          <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        </button>
        <img
          src="${safeLogo}"
          alt="${safeName} logo"
          loading="lazy"
          onerror="this.classList.add('img-broken')"
        />
      </div>

      <div class="restaurant-card-body">
        <span class="restaurant-type-tag">${safeType}</span>
        <h3>${safeName}</h3>

        <p class="restaurant-location">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          ${safeArea}
        </p>

        ${statusMarkup}

        <div class="restaurant-card-footer">
          <span>${restaurant.orderable ? "View menu" : "Browse details"}</span>
          <span class="card-arrow" aria-hidden="true">
            <i class="fa-solid fa-arrow-right"></i>
          </span>
        </div>
      </div>
    </article>
  `;
}

function createOfferCardHTML(offer) {
  const safeOfferId = escapeHTML(offer.offerId);
  const safeMealId = escapeHTML(offer.mealId);
  const safeMealName = escapeHTML(offer.mealName);
  const safeRestaurant = escapeHTML(offer.restaurantName);
  const safeLogo = escapeHTML(offer.restaurantLogo);
  const safeImage = escapeHTML(offer.mealImage);
  const safePrice = escapeHTML(formatPriceEGP(offer.price));
  const isFav = isFavoriteItem(appState.currentUser?.id, "meal", offer.mealId);

  const categoriesMarkup = offer.categories
    .map((cat) => `<span class="meal-category">${escapeHTML(cat)}</span>`)
    .join("");

  return `
    <article class="meal-card" data-offer-id="${safeOfferId}" tabindex="0" role="button" aria-label="Inspect ${safeMealName} from ${safeRestaurant} at ${safePrice}">
      <div class="meal-image">
        <button
          type="button"
          class="fav-icon-btn ${isFav ? "is-favorite" : ""}"
          data-fav-type="meal"
          data-fav-id="${safeMealId}"
          aria-label="${isFav ? `Remove ${safeMealName} from favorites` : `Add ${safeMealName} to favorites`}"
          aria-pressed="${isFav}"
        >
          <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        </button>
        <img
          src="${safeImage}"
          alt="${safeMealName} from ${safeRestaurant}"
          loading="lazy"
          onerror="this.classList.add('img-broken')"
        />
      </div>

      <div class="meal-card-body">
        <div class="meal-title-row">
          <h3>${safeMealName}</h3>
          <span class="meal-price">${safePrice}</span>
        </div>

        <div class="meal-restaurant-row">
          <img src="${safeLogo}" alt="${safeRestaurant} logo" class="meal-restaurant-logo" loading="lazy" />
          <span class="meal-restaurant">${safeRestaurant}</span>
        </div>

        ${offer.mealDescription ? `<p class="meal-description-snippet">${escapeHTML(offer.mealDescription)}</p>` : ""}

        <div class="meal-categories-wrap">${categoriesMarkup}</div>

        <div class="meal-card-bottom">
          ${
            offer.isOrderable
              ? `<div class="meal-card-actions">
                  <button type="button" class="button button-primary button-sm" data-buy-offer="${safeOfferId}">
                    <i class="fa-solid fa-bolt" aria-hidden="true"></i>
                    Buy Now
                  </button>
                  <button type="button" class="button button-outline button-sm" data-add-offer="${safeOfferId}">
                    <i class="fa-solid fa-cart-plus" aria-hidden="true"></i>
                    Add to Cart
                  </button>
                </div>`
              : ""
          }
          <div class="meal-card-meta-row">
            ${
              offer.isOrderable
                ? `<span class="status-badge status-success"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Available</span>`
                : `<span class="status-badge status-error"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Unavailable</span>`
            }
            <span class="meal-open-label">
              Details
              <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </span>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderRestaurants() {
  if (!restaurantGrid) return;

  const hasFilter =
    Boolean(normalizeText(appState.search)) || appState.category !== "All";
  const allFiltered = getFilteredRestaurants();
  const visible =
    hasFilter || appState.showAllRestaurants
      ? allFiltered
      : allFiltered.slice(0, 4);

  restaurantGrid.innerHTML = visible.map(createRestaurantCardHTML).join("");
  restaurantEmpty?.classList.toggle("hidden", allFiltered.length > 0);

  if (viewAllRestaurantsBtn) {
    const labelSpan = viewAllRestaurantsBtn.querySelector("span");
    const nextText = appState.showAllRestaurants
      ? "Show Featured"
      : `View All Restaurants (${allFiltered.length})`;
    if (labelSpan) labelSpan.textContent = nextText;
    viewAllRestaurantsBtn.hidden = hasFilter || allFiltered.length <= 4;
  }
}

function renderMeals() {
  if (!mealGrid) return;

  const hasFilter =
    Boolean(normalizeText(appState.search)) || appState.category !== "All";
  const allFiltered = getFilteredOffers();
  const visible =
    hasFilter || appState.showAllMeals ? allFiltered : allFiltered.slice(0, 6);

  mealGrid.innerHTML = visible.map(createOfferCardHTML).join("");
  mealEmpty?.classList.toggle("hidden", allFiltered.length > 0);

  if (viewAllMealsBtn) {
    const labelSpan = viewAllMealsBtn.querySelector("span");
    const nextText = appState.showAllMeals
      ? "Show Fewer Meals"
      : `View All Meals (${allFiltered.length})`;
    if (labelSpan) labelSpan.textContent = nextText;
    viewAllMealsBtn.hidden = hasFilter || allFiltered.length <= 6;
  }
}

/* ---------------------------------------------------------
   MULTI-RESTAURANT CART ADDITION & BUY NOW HANDLERS
--------------------------------------------------------- */

function handleAddOfferToCart(offerId, quantity = 1) {
  const userId = appState.currentUser?.id;
  if (!userId) return;

  const res = addOfferToCart(userId, offerId, quantity);

  if (!res.ok) {
    showToast(res.message || "This item is currently unavailable.", "warning");
    return;
  }

  updateNavBadges();
  const rec = res.addedItem;
  showToast(
    `${rec.meal.name} (${rec.restaurant.name}) added to your cart.`,
    "success",
    "Added to Cart",
    rec.restaurant.logo,
  );
}

function handleBuyNowOffer(offerId, quantity = 1) {
  const userId = appState.currentUser?.id;
  if (!userId) return;

  const res = addOfferToCart(userId, offerId, quantity);

  if (!res.ok) {
    showToast(res.message || "This item is currently unavailable.", "warning");
    return;
  }

  updateNavBadges();
  navigateToView("checkout");
}

/* ---------------------------------------------------------
   FAVORITES TOGGLING & SYNC
--------------------------------------------------------- */

function handleFavoriteToggle(type, id) {
  const userId = appState.currentUser?.id;
  if (!userId) return;

  const { added } = toggleUserFavorite(userId, type, id);
  const item = type === "restaurant" ? getRestaurantById(id) : getMealById(id);
  const itemName = item ? item.name : "Item";

  updateNavBadges();
  renderRestaurants();
  renderMeals();
  if (appState.currentView === "favorites") renderFavoritesView();
  if (appState.currentView === "profile") renderProfileView();

  document
    .querySelectorAll(`[data-fav-type="${type}"][data-fav-id="${id}"]`)
    .forEach((btn) => {
      btn.classList.toggle("is-favorite", added);
      btn.setAttribute("aria-pressed", String(added));
      const icon = btn.querySelector("i");
      if (icon) {
        icon.className = added ? "fa-solid fa-heart" : "fa-regular fa-heart";
      }
      const labelText = btn.querySelector(".fav-btn-label");
      if (labelText) {
        labelText.textContent = added
          ? "Saved in Favorites"
          : "Save to Favorites";
      }
    });

  showToast(
    added
      ? `${itemName} saved to your favorites.`
      : `${itemName} removed from your favorites.`,
    "success",
  );
}

/* ---------------------------------------------------------
   CARD INTERACTION DELEGATION
--------------------------------------------------------- */

function attachCardDelegation(containerEl) {
  if (!containerEl) return;

  const handleActivate = (target) => {
    const favBtn = target.closest("[data-fav-type][data-fav-id]");
    if (favBtn) {
      handleFavoriteToggle(favBtn.dataset.favType, favBtn.dataset.favId);
      return;
    }

    const buyBtn = target.closest("[data-buy-offer]");
    if (buyBtn) {
      handleBuyNowOffer(buyBtn.dataset.buyOffer, 1);
      return;
    }

    const addBtn = target.closest("[data-add-offer]");
    if (addBtn) {
      handleAddOfferToCart(addBtn.dataset.addOffer, 1);
      return;
    }

    const restaurantCard = target.closest("[data-restaurant-id]");
    if (restaurantCard) {
      openRestaurantDetailModal(restaurantCard.dataset.restaurantId);
      return;
    }

    const offerCard = target.closest("[data-offer-id]");
    if (offerCard) {
      openOfferDetailModal(offerCard.dataset.offerId);
    }
  };

  containerEl.addEventListener("click", (event) => handleActivate(event.target));

  containerEl.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (event.target.closest("button")) return;
    const card = event.target.closest("[data-restaurant-id], [data-offer-id]");
    if (!card) return;
    event.preventDefault();
    handleActivate(card);
  });
}

/* ---------------------------------------------------------
   MODALS: RESTAURANT PROFILE & MEAL OFFER DETAILS
--------------------------------------------------------- */

function openModal({ eyebrow = "FESEKAA", title = "Details", bodyHTML = "" }) {
  if (!appModal || !modalBody) return;
  appState.lastFocusedElement = document.activeElement;
  if (modalEyebrow) modalEyebrow.textContent = eyebrow;
  if (modalTitle) modalTitle.textContent = title;
  modalBody.innerHTML = bodyHTML;

  appModal.hidden = false;
  document.body.classList.add("modal-open");
  modalCloseBtn?.focus();
}

function closeModal() {
  if (!appModal) return;
  appModal.hidden = true;
  if (modalBody) modalBody.innerHTML = "";
  document.body.classList.remove("modal-open");
  if (appState.lastFocusedElement instanceof HTMLElement) {
    appState.lastFocusedElement.focus();
  }
}

modalCloseBtn?.addEventListener("click", closeModal);
appModal?.addEventListener("click", (event) => {
  if (event.target === appModal) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (mobileNavDrawer && !mobileNavDrawer.hidden) {
    closeMobileNavDrawer();
    mobileNavToggleBtn?.focus();
    return;
  }
  if (notificationsPanel && !notificationsPanel.hidden) {
    closeNotificationsPanel();
    navNotificationsBtn?.focus();
    return;
  }
  if (profileDropdown && !profileDropdown.hidden) {
    closeProfileDropdown();
    profileShortcutBtn?.focus();
    return;
  }
  if (orderConfirmOverlay && !orderConfirmOverlay.hidden) {
    closeOrderConfirmation();
    return;
  }
  if (appModal && !appModal.hidden) {
    closeModal();
  }
});

function openRestaurantDetailModal(restaurantId) {
  const restaurant = getRestaurantById(restaurantId);
  if (!restaurant) return;

  const offers = getOffersForRestaurant(restaurant.id);
  const isFav = isFavoriteItem(
    appState.currentUser?.id,
    "restaurant",
    restaurant.id,
  );

  const menuMarkup = offers.length
    ? `<div class="modal-meal-list">
        ${offers
          .map(
            (offer) => `
          <div class="modal-meal-row">
            <img src="${escapeHTML(offer.mealImage)}" alt="${escapeHTML(offer.mealName)}" />
            <div class="modal-meal-info">
              <strong>${escapeHTML(offer.mealName)}</strong>
              <span>${escapeHTML(offer.categories.join(" · "))}</span>
            </div>
            <span class="modal-offer-price">${escapeHTML(formatPriceEGP(offer.price))}</span>
            <button type="button" class="button button-outline button-sm" data-modal-offer="${escapeHTML(offer.offerId)}">
              Details
            </button>
            ${
              offer.isOrderable
                ? `<button type="button" class="button button-primary button-sm" data-modal-add="${escapeHTML(offer.offerId)}">Add</button>`
                : `<button type="button" class="button button-sm status-error" disabled><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Unavailable</button>`
            }
          </div>
        `,
          )
          .join("")}
      </div>`
    : `<div class="modal-empty-note">
        <i class="fa-solid fa-utensils" aria-hidden="true"></i>
        <p>Menu items for ${escapeHTML(restaurant.name)} are pending verification and will appear once confirmed.</p>
      </div>`;

  const statusBadgeHTML = !restaurant.orderable
    ? `<span class="status-badge status-error"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Ordering unavailable</span>`
    : restaurant.menuStatus === "pending"
      ? `<span class="status-badge status-warning"><i class="fa-regular fa-clock" aria-hidden="true"></i> Menu pending</span>`
      : `<span class="status-badge status-success"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Available for ordering</span>`;

  const pendingBadgeHTML =
    !restaurant.orderable && restaurant.menuStatus === "pending"
      ? `<span class="status-badge status-warning"><i class="fa-regular fa-clock" aria-hidden="true"></i> Menu pending</span>`
      : "";

  const bodyHTML = `
    <div class="detail-hero">
      <div class="detail-logo-wrap">
        <img src="${escapeHTML(restaurant.logo)}" alt="${escapeHTML(restaurant.name)} logo" />
      </div>
      <div class="detail-meta">
        <span class="restaurant-type-tag">${escapeHTML(restaurant.type)}</span>
        <p class="detail-area">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          ${escapeHTML(restaurant.area)}, Alexandria
        </p>
        <div class="detail-badges">
          ${statusBadgeHTML}
          ${pendingBadgeHTML}
        </div>
      </div>
    </div>

    ${
      !restaurant.orderable
        ? `<div class="notice-box notice-neutral">
            <i class="fa-solid fa-store-slash" aria-hidden="true"></i>
            <div>
              <strong>Browse menu only</strong>
              <p>Ordering is currently disabled for ${escapeHTML(restaurant.name)}. You can explore its listing and save it to Favorites.</p>
            </div>
          </div>`
        : ""
    }

    <div class="notice-box notice-info">
      <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
      <div>
        <strong>${escapeHTML(t("restaurantInfoHeading", "Restaurant Information"))}</strong>
        <p>${escapeHTML(t("restaurantInfoBody", "Looking for the latest updates? Please contact the restaurant directly."))}</p>
      </div>
    </div>

    <div class="detail-section">
      <h3>Restaurant Menu (${offers.length})</h3>
      ${menuMarkup}
    </div>

    <div class="detail-actions">
      <button
        type="button"
        class="button button-outline ${isFav ? "is-favorite" : ""}"
        data-fav-type="restaurant"
        data-fav-id="${escapeHTML(restaurant.id)}"
        aria-pressed="${isFav}"
      >
        <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        <span class="fav-btn-label">${isFav ? "Saved in Favorites" : "Save to Favorites"}</span>
      </button>
    </div>
  `;

  openModal({
    eyebrow: "RESTAURANT PROFILE",
    title: restaurant.name,
    bodyHTML,
  });
}

function openOfferDetailModal(offerId) {
  const rec = getOfferRecord(offerId);
  if (!rec) return;
  const { offer, meal, restaurant } = rec;
  const orderable = Boolean(restaurant.orderable && offer.available);
  const isFav = isFavoriteItem(appState.currentUser?.id, "meal", meal.id);

  let selectedQty = 1;

  const bodyHTML = `
    <div class="meal-detail-media">
      <img src="${escapeHTML(meal.image)}" alt="${escapeHTML(meal.name)}" />
      <div class="meal-detail-badges">
        ${meal.categories.map((cat) => `<span class="meal-category">${escapeHTML(cat)}</span>`).join("")}
        ${!orderable ? `<span class="status-badge status-error"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Unavailable</span>` : ""}
      </div>
    </div>

    ${meal.description ? `<p class="meal-detail-description">${escapeHTML(meal.description)}</p>` : ""}

    <div class="meal-detail-restaurant">
      <img src="${escapeHTML(restaurant.logo)}" alt="${escapeHTML(restaurant.name)} logo" />
      <div>
        <strong>${escapeHTML(restaurant.name)}</strong>
        <span>${escapeHTML(restaurant.area)}, Alexandria</span>
      </div>
      <span class="meal-detail-price">${escapeHTML(formatPriceEGP(offer.price))}</span>
    </div>

    <div class="notice-box notice-warning">
      <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
      <div>
        <strong>${escapeHTML(t("allergyInfoHeading", "Allergy Information"))}</strong>
        <p>${
          meal.allergyInfo
            ? escapeHTML(meal.allergyInfo)
            : `Verified allergen details are not listed for ${escapeHTML(meal.name)}. Please contact ${escapeHTML(restaurant.name)} directly to confirm ingredients and preparation methods before ordering.`
        }</p>
      </div>
    </div>

    ${
      orderable
        ? `<div class="order-quantity-row">
            <span>Quantity</span>
            <div class="qty-stepper" role="group" aria-label="Meal quantity">
              <button type="button" id="modal-qty-minus" class="qty-btn" aria-label="Decrease quantity" disabled>
                <i class="fa-solid fa-minus" aria-hidden="true"></i>
              </button>
              <span id="modal-qty-value" class="qty-value">1</span>
              <button type="button" id="modal-qty-plus" class="qty-btn" aria-label="Increase quantity">
                <i class="fa-solid fa-plus" aria-hidden="true"></i>
              </button>
            </div>
          </div>`
        : ""
    }

    <div class="detail-actions">
      <button
        type="button"
        class="button button-primary"
        id="modal-buy-now-btn"
        ${orderable ? "" : "disabled"}
      >
        <i class="fa-solid fa-bolt" aria-hidden="true"></i>
        Buy Now · ${escapeHTML(formatPriceEGP(offer.price))}
      </button>
      <button
        type="button"
        class="button button-outline"
        id="modal-add-to-cart-btn"
        ${orderable ? "" : "disabled"}
      >
        <i class="fa-solid fa-cart-plus" aria-hidden="true"></i>
        Add to Cart · ${escapeHTML(formatPriceEGP(offer.price))}
      </button>
      <button
        type="button"
        class="button button-outline"
        data-modal-restaurant="${escapeHTML(restaurant.id)}"
      >
        <i class="fa-solid fa-store" aria-hidden="true"></i>
        View Restaurant
      </button>
      <button
        type="button"
        class="button button-outline ${isFav ? "is-favorite" : ""}"
        data-fav-type="meal"
        data-fav-id="${escapeHTML(meal.id)}"
        aria-pressed="${isFav}"
      >
        <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        <span class="fav-btn-label">${isFav ? "Saved in Favorites" : "Save to Favorites"}</span>
      </button>
    </div>

    ${
      !orderable
        ? `<p class="disabled-reason-note">Ordering is currently unavailable for ${escapeHTML(restaurant.name)}.</p>`
        : ""
    }
  `;

  openModal({
    eyebrow: "MEAL OFFER DETAILS",
    title: meal.name,
    bodyHTML,
  });

  const qtyValEl = document.getElementById("modal-qty-value");
  const minusEl = document.getElementById("modal-qty-minus");
  const plusEl = document.getElementById("modal-qty-plus");
  const buyNowBtn = document.getElementById("modal-buy-now-btn");
  const addBtn = document.getElementById("modal-add-to-cart-btn");

  const syncModalQty = () => {
    if (qtyValEl) qtyValEl.textContent = String(selectedQty);
    if (minusEl) minusEl.disabled = selectedQty <= MIN_ITEM_QTY;
    if (plusEl) plusEl.disabled = selectedQty >= MAX_ITEM_QTY;
    if (buyNowBtn && orderable) {
      buyNowBtn.innerHTML = `<i class="fa-solid fa-bolt" aria-hidden="true"></i> Buy Now · ${escapeHTML(formatPriceEGP(offer.price * selectedQty))}`;
    }
    if (addBtn && orderable) {
      addBtn.innerHTML = `<i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Add to Cart · ${escapeHTML(formatPriceEGP(offer.price * selectedQty))}`;
    }
  };

  minusEl?.addEventListener("click", () => {
    if (selectedQty > MIN_ITEM_QTY) {
      selectedQty -= 1;
      syncModalQty();
    }
  });

  plusEl?.addEventListener("click", () => {
    if (selectedQty < MAX_ITEM_QTY) {
      selectedQty += 1;
      syncModalQty();
    }
  });

  buyNowBtn?.addEventListener("click", () => {
    if (!orderable) return;
    closeModal();
    handleBuyNowOffer(offer.offerId, selectedQty);
  });

  addBtn?.addEventListener("click", () => {
    if (!orderable) return;
    closeModal();
    handleAddOfferToCart(offer.offerId, selectedQty);
  });
}

modalBody?.addEventListener("click", (event) => {
  const favBtn = event.target.closest("[data-fav-type][data-fav-id]");
  if (favBtn) {
    handleFavoriteToggle(favBtn.dataset.favType, favBtn.dataset.favId);
    return;
  }

  const offerTrigger = event.target.closest("[data-modal-offer]");
  if (offerTrigger) {
    openOfferDetailModal(offerTrigger.dataset.modalOffer);
    return;
  }

  const addTrigger = event.target.closest("[data-modal-add]");
  if (addTrigger) {
    handleAddOfferToCart(addTrigger.dataset.modalAdd, 1);
    return;
  }

  const restaurantTrigger = event.target.closest("[data-modal-restaurant]");
  if (restaurantTrigger) {
    openRestaurantDetailModal(restaurantTrigger.dataset.modalRestaurant);
    return;
  }

  if (event.target.closest("[data-modal-close]")) {
    closeModal();
  }
});

/* ---------------------------------------------------------
   SURPRISE ME (Connected to Real Available RestaurantOffers)
--------------------------------------------------------- */

function getEligibleSurpriseOffers() {
  return getHydratedOffers().filter((offer) => {
    if (!offer.isOrderable) return false;
    const lowerCats = offer.categories.map((c) => normalizeText(c));
    return (
      !lowerCats.includes("drinks") &&
      !lowerCats.includes("desserts") &&
      !lowerCats.includes("drink") &&
      !lowerCats.includes("dessert")
    );
  });
}

function syncSurpriseSectionUI() {
  const attemptsUsed = appState.surpriseAttempts;
  const remaining = Math.max(0, MAX_SURPRISE_ATTEMPTS - attemptsUsed);
  const isFinished = attemptsUsed >= MAX_SURPRISE_ATTEMPTS;

  if (surpriseAttemptsText) {
    surpriseAttemptsText.textContent =
      remaining === MAX_SURPRISE_ATTEMPTS
        ? "You have 3 chances to discover something unexpected."
        : remaining > 0
          ? `${remaining} ${remaining === 1 ? "chance" : "chances"} remaining.`
          : "All 3 mystery reveals used. Enjoy your final discovery.";
  }

  if (surpriseIndicators) {
    surpriseIndicators
      .querySelectorAll(".vault-attempt")
      .forEach((dot, idx) => {
        const isAvailable = idx >= attemptsUsed;
        dot.classList.toggle("active", isAvailable);
        dot.classList.toggle("used", !isAvailable);
      });
    surpriseIndicators.setAttribute(
      "aria-label",
      `${remaining} of ${MAX_SURPRISE_ATTEMPTS} Surprise Me attempts remaining`,
    );
  }

  if (surpriseBtn) {
    surpriseBtn.disabled = isFinished;
    surpriseBtn.hidden = isFinished;
    surpriseBtn.classList.toggle("hidden", isFinished);
  }
  if (tryAgainBtn) {
    tryAgainBtn.hidden = isFinished;
    tryAgainBtn.classList.toggle("hidden", isFinished);
  }

  if (appState.surpriseOfferId) {
    const rec = getOfferRecord(appState.surpriseOfferId);
    if (rec) {
      renderSurpriseResult(rec.offer, rec.meal, rec.restaurant, false);
      return;
    }
  }
  surpriseResult?.classList.add("hidden");
}

function chooseSurprise() {
  if (appState.surpriseAttempts >= MAX_SURPRISE_ATTEMPTS) return;

  const eligibleOffers = getEligibleSurpriseOffers();
  if (eligibleOffers.length === 0) {
    showToast(
      "No eligible meal offers are available for a surprise right now.",
      "info",
    );
    return;
  }

  const previousOfferId = appState.surpriseOfferId;
  let pool = eligibleOffers.filter((o) => o.offerId !== previousOfferId);
  if (pool.length === 0) pool = eligibleOffers;

  const selected = pool[Math.floor(Math.random() * pool.length)];
  const rec = getOfferRecord(selected.offerId);
  if (!rec) return;

  appState.surpriseAttempts += 1;
  appState.surpriseOfferId = rec.offer.offerId;
  appState.surpriseMealId = rec.meal.id;
  appState.surpriseRestaurantId = rec.restaurant.id;

  saveSurpriseState(appState.currentUser?.id, {
    attempts: appState.surpriseAttempts,
    offerId: appState.surpriseOfferId,
    mealId: appState.surpriseMealId,
    restaurantId: appState.surpriseRestaurantId,
  });

  renderSurpriseResult(rec.offer, rec.meal, rec.restaurant, true);
  syncSurpriseSectionUI();
}

function renderSurpriseResult(offer, meal, restaurant, animate = true) {
  if (!surpriseResult || !surpriseResultContent) return;

  surpriseResult.classList.remove("hidden");
  surpriseResultContent.innerHTML = `
    <div class="surprise-reveal-content">
      <div class="surprise-reveal-media">
        <img src="${escapeHTML(meal.image)}" alt="${escapeHTML(meal.name)}" />
      </div>
      <div class="surprise-reveal-meta">
        <span class="surprise-reveal-eyebrow">YOUR DISCOVERY</span>
        <h3>${escapeHTML(meal.name)}</h3>
        <div class="surprise-restaurant-line">
          <img src="${escapeHTML(restaurant.logo)}" alt="${escapeHTML(restaurant.name)} logo" />
          <span>From <strong>${escapeHTML(restaurant.name)}</strong> · ${escapeHTML(restaurant.area)}</span>
        </div>
        <div class="surprise-reveal-badges">
          <span class="surprise-offer-price">${escapeHTML(formatPriceEGP(offer.price))}</span>
          ${meal.categories.map((cat) => `<span class="surprise-result-category">${escapeHTML(cat)}</span>`).join("")}
        </div>
      </div>
    </div>
  `;

  if (surpriseBuyNowBtn) {
    surpriseBuyNowBtn.disabled = !(restaurant.orderable && offer.available);
  }
  if (surpriseAddCartBtn) {
    surpriseAddCartBtn.disabled = !(restaurant.orderable && offer.available);
  }

  if (animate && !prefersReducedMotion()) {
    surpriseResult.classList.remove("is-revealing");
    void surpriseResult.offsetWidth;
    surpriseResult.classList.add("is-revealing");
  }
}

function initializeSurpriseMe() {
  surpriseBtn?.addEventListener("click", chooseSurprise);
  tryAgainBtn?.addEventListener("click", () => {
    if (appState.surpriseAttempts >= MAX_SURPRISE_ATTEMPTS) return;
    chooseSurprise();
  });

  surpriseBuyNowBtn?.addEventListener("click", () => {
    if (!appState.surpriseOfferId) return;
    handleBuyNowOffer(appState.surpriseOfferId, 1);
  });

  surpriseAddCartBtn?.addEventListener("click", () => {
    if (!appState.surpriseOfferId) return;
    handleAddOfferToCart(appState.surpriseOfferId, 1);
  });

  exploreSurpriseBtn?.addEventListener("click", () => {
    if (!appState.surpriseOfferId) return;
    openOfferDetailModal(appState.surpriseOfferId);
  });
}

/* ---------------------------------------------------------
   EDITORIAL SECTIONS (Collections, Highlights, Neighborhoods, FAQ)
--------------------------------------------------------- */

function renderEditorialSections() {
  if (collectionsGrid) {
    collectionsGrid.innerHTML = FEATURED_COLLECTIONS.map(
      (col) => `
      <button
        type="button"
        class="collection-card"
        data-collection-category="${escapeHTML(col.category)}"
      >
        <img src="${escapeHTML(col.image)}" alt="${escapeHTML(col.title)}" loading="lazy" />
        <div class="collection-card-overlay" aria-hidden="true"></div>
        <div class="collection-card-copy">
          <h3>${escapeHTML(col.title)}</h3>
          <span>${escapeHTML(col.subtitle)}</span>
        </div>
      </button>
    `,
    ).join("");
  }

  if (highlightsGrid) {
    highlightsGrid.innerHTML = MARKETPLACE_HIGHLIGHTS.map(
      (item) => `
      <article class="highlight-card">
        <div class="highlight-icon">
          <i class="${escapeHTML(item.icon)}" aria-hidden="true"></i>
        </div>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description)}</p>
      </article>
    `,
    ).join("");
  }

  if (neighborhoodChipsEl) {
    neighborhoodChipsEl.innerHTML = ALEXANDRIA_NEIGHBORHOODS.map(
      (area) => `
      <button
        type="button"
        class="neighborhood-chip"
        data-neighborhood-query="${escapeHTML(area.query)}"
      >
        <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
        ${escapeHTML(area.name)}
      </button>
    `,
    ).join("");
  }

  if (faqAccordionEl) {
    faqAccordionEl.innerHTML = FAQ_ITEMS.map((item, idx) => {
      const isOpen = idx === 0;
      const panelId = `${item.id}-panel`;
      const btnId = `${item.id}-btn`;
      return `
        <div class="faq-item ${isOpen ? "is-open" : ""}" data-faq-item>
          <button
            type="button"
            class="faq-trigger"
            id="${escapeHTML(btnId)}"
            aria-expanded="${isOpen}"
            aria-controls="${escapeHTML(panelId)}"
          >
            <span>${escapeHTML(item.question)}</span>
            <i class="fa-solid fa-chevron-right faq-chevron" aria-hidden="true"></i>
          </button>
          <div
            class="faq-panel"
            id="${escapeHTML(panelId)}"
            role="region"
            aria-labelledby="${escapeHTML(btnId)}"
          >
            <div class="faq-panel-inner">
              <p>${escapeHTML(item.answer)}</p>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }
}

function initializeEditorialInteractions() {
  collectionsGrid?.addEventListener("click", (event) => {
    const card = event.target.closest("[data-collection-category]");
    if (!card) return;
    appState.category = card.dataset.collectionCategory || "All";
    renderCategories();
    renderRestaurants();
    renderMeals();
    updateSearchResultsInfo();
    document
      .getElementById("meals-section")
      ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  neighborhoodChipsEl?.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-neighborhood-query]");
    if (!chip) return;
    const query = chip.dataset.neighborhoodQuery || "";
    appState.search = query;
    if (searchInput) searchInput.value = query;
    clearSearchBtn?.classList.toggle("hidden", query.length === 0);
    renderRestaurants();
    renderMeals();
    updateSearchResultsInfo();
    document
      .getElementById("restaurants-section")
      ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  faqAccordionEl?.addEventListener("click", (event) => {
    const trigger = event.target.closest(".faq-trigger");
    if (!trigger) return;
    const item = trigger.closest("[data-faq-item]");
    if (!item) return;
    const wasOpen = item.classList.contains("is-open");

    faqAccordionEl.querySelectorAll("[data-faq-item]").forEach((el) => {
      el.classList.remove("is-open");
      el.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
    });

    if (!wasOpen) {
      item.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });

  faqAccordionEl?.addEventListener("keydown", (event) => {
    const triggers = Array.from(faqAccordionEl.querySelectorAll(".faq-trigger"));
    if (!triggers.length) return;
    const currentIdx = triggers.indexOf(document.activeElement);
    if (currentIdx === -1) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      triggers[(currentIdx + 1) % triggers.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      triggers[(currentIdx - 1 + triggers.length) % triggers.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      triggers[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      triggers[triggers.length - 1]?.focus();
    }
  });
}

/* ---------------------------------------------------------
   FAVORITES VIEW
--------------------------------------------------------- */

function renderFavoritesView() {
  if (!favoritesContent) return;
  const favs = getUserFavorites(appState.currentUser?.id);

  // Resolve favorited base meals to their matching RestaurantOffer records
  const hydratedOffers = getHydratedOffers();
  const favOffers = hydratedOffers.filter((o) => favs.meals.includes(o.mealId));
  const favRestaurants = favs.restaurants.map(getRestaurantById).filter(Boolean);

  const tab = appState.favoritesTab;
  const showMeals = tab === "all" || tab === "meals";
  const showRestaurants = tab === "all" || tab === "restaurants";

  const hasAny =
    (showMeals && favOffers.length > 0) ||
    (showRestaurants && favRestaurants.length > 0);

  if (!hasAny) {
    favoritesContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-regular fa-heart" aria-hidden="true"></i>
        <h3>No saved favorites yet</h3>
        <p>Tap the heart icon on any restaurant or meal to save it here for quick access.</p>
        <button type="button" class="button button-primary" data-go-home>
          Discover Food in Alexandria
        </button>
      </div>
    `;
    favoritesContent
      .querySelector("[data-go-home]")
      ?.addEventListener("click", () => navigateToView("home", "hero-section"));
    return;
  }

  let html = "";
  if (showMeals) {
    html += `
      <div class="favorites-group">
        <h2>Saved Meal Offers (${favOffers.length})</h2>
        ${
          favOffers.length
            ? `<div class="meal-grid">${favOffers.map(createOfferCardHTML).join("")}</div>`
            : `<p class="favorites-empty-line">No saved meals yet.</p>`
        }
      </div>
    `;
  }
  if (showRestaurants) {
    html += `
      <div class="favorites-group">
        <h2>Saved Restaurants (${favRestaurants.length})</h2>
        ${
          favRestaurants.length
            ? `<div class="restaurant-grid">${favRestaurants.map(createRestaurantCardHTML).join("")}</div>`
            : `<p class="favorites-empty-line">No saved restaurants yet.</p>`
        }
      </div>
    `;
  }

  favoritesContent.innerHTML = html;
}

function initializeFavoritesView() {
  favoritesView?.addEventListener("click", (event) => {
    const tabBtn = event.target.closest("[data-fav-tab]");
    if (!tabBtn) return;
    appState.favoritesTab = tabBtn.dataset.favTab || "all";
    favoritesView.querySelectorAll("[data-fav-tab]").forEach((btn) => {
      const isSelected = btn.dataset.favTab === appState.favoritesTab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });
    renderFavoritesView();
  });

  attachCardDelegation(favoritesContent);
}

/* ---------------------------------------------------------
   DEDICATED MULTI-RESTAURANT CART VIEW
--------------------------------------------------------- */

function renderCartView() {
  if (!cartContent) return;
  const userId = appState.currentUser?.id;
  const cart = getUserCart(userId);
  const totals = calculateCartTotals(cart.items);

  if (!totals.groups.length) {
    cartContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>
        <h3>Your cart is empty</h3>
        <p>Browse our Alexandria restaurants and add your favourite dishes to get started.</p>
        <button type="button" class="button button-primary" id="cart-browse-btn">
          Browse Restaurants
        </button>
      </div>
    `;
    document
      .getElementById("cart-browse-btn")
      ?.addEventListener("click", () =>
        navigateToView("home", "restaurants-section"),
      );
    return;
  }

  const groupsHTML = totals.groups
    .map((group) => {
      const linesHTML = group.items
        .map(
          (line) => `
          <article class="cart-line-card" data-cart-offer="${escapeHTML(line.offerId)}">
            <img src="${escapeHTML(line.mealImage)}" alt="${escapeHTML(line.mealName)}" class="cart-line-img" />
            <div class="cart-line-info">
              <h3>${escapeHTML(line.mealName)}</h3>
              <span class="cart-unit-price">Unit price: ${escapeHTML(formatPriceEGP(line.unitPrice))}</span>
            </div>
            <div class="cart-line-controls">
              <div class="qty-stepper" role="group" aria-label="Quantity for ${escapeHTML(line.mealName)}">
                <button
                  type="button"
                  class="qty-btn"
                  data-cart-dec="${escapeHTML(line.offerId)}"
                  aria-label="Decrease quantity of ${escapeHTML(line.mealName)}"
                  ${line.quantity <= MIN_ITEM_QTY ? "disabled" : ""}
                >
                  <i class="fa-solid fa-minus" aria-hidden="true"></i>
                </button>
                <span class="qty-value">${line.quantity}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-cart-inc="${escapeHTML(line.offerId)}"
                  aria-label="Increase quantity of ${escapeHTML(line.mealName)}"
                  ${line.quantity >= MAX_ITEM_QTY ? "disabled" : ""}
                >
                  <i class="fa-solid fa-plus" aria-hidden="true"></i>
                </button>
              </div>
              <span class="cart-line-subtotal">${escapeHTML(formatPriceEGP(line.lineSubtotal))}</span>
              <button
                type="button"
                class="cart-remove-btn"
                data-cart-remove="${escapeHTML(line.offerId)}"
                aria-label="Remove ${escapeHTML(line.mealName)} from cart"
              >
                <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
              </button>
            </div>
          </article>
        `,
        )
        .join("");

      return `
        <section class="cart-restaurant-group" aria-label="${escapeHTML(group.restaurantName)} cart items">
          <div class="cart-restaurant-banner">
            <div class="cart-restaurant-id">
              <img src="${escapeHTML(group.restaurantLogo)}" alt="${escapeHTML(group.restaurantName)} logo" />
              <div>
                <strong>${escapeHTML(group.restaurantName)}</strong>
                <span>${escapeHTML(group.restaurantArea)}, Alexandria</span>
              </div>
            </div>
            <button
              type="button"
              class="button button-outline button-sm"
              data-cart-clear-group="${escapeHTML(group.restaurantId)}"
            >
              Remove Restaurant
            </button>
          </div>

          <div class="cart-items-list">${linesHTML}</div>

          <div class="cart-group-footer">
            <span>Subtotal (${group.totalItemCount} ${group.totalItemCount === 1 ? "item" : "items"}): <strong>${escapeHTML(formatPriceEGP(group.itemsSubtotal))}</strong></span>
            <span>Delivery: <strong>${escapeHTML(formatPriceEGP(group.deliveryFee))}</strong></span>
            <span>Order Total: <strong>${escapeHTML(formatPriceEGP(group.orderTotal))}</strong></span>
          </div>
        </section>
      `;
    })
    .join("");

  const groupRowsHTML = totals.groups
    .map(
      (group) => `
      <div class="summary-row">
        <span>${escapeHTML(group.restaurantName)} (${group.totalItemCount})</span>
        <strong>${escapeHTML(formatPriceEGP(group.itemsSubtotal))}</strong>
      </div>
    `,
    )
    .join("");

  cartContent.innerHTML = `
    <div class="cart-layout">
      <div>
        <div class="cart-groups-stack">${groupsHTML}</div>
      </div>

      <aside class="summary-card">
        <h2>Cart Summary</h2>
        ${
          totals.groupCount > 1
            ? `<div class="notice-box notice-info" style="margin-bottom:14px;">
                <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
                <div>
                  <strong>${totals.groupCount} Separate Orders</strong>
                  <p>Checkout creates ${totals.groupCount} independent restaurant orders, each with its own ${escapeHTML(formatPriceEGP(FIXED_DELIVERY_FEE))} delivery fee.</p>
                </div>
              </div>`
            : ""
        }
        ${groupRowsHTML}
        <div class="summary-row">
          <span>Combined Items Subtotal (${totals.totalItemCount})</span>
          <strong>${escapeHTML(formatPriceEGP(totals.itemsSubtotal))}</strong>
        </div>
        <div class="summary-row">
          <span>Delivery Fees (${totals.groupCount} × ${escapeHTML(formatPriceEGP(FIXED_DELIVERY_FEE))})</span>
          <strong>${escapeHTML(formatPriceEGP(totals.deliveryFee))}</strong>
        </div>
        <div class="summary-total">
          <span>Overall Total</span>
          <strong>${escapeHTML(formatPriceEGP(totals.finalTotal))}</strong>
        </div>

        <div class="summary-actions">
          <button type="button" class="button button-primary" id="cart-proceed-checkout-btn">
            Proceed to Checkout
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
          <button type="button" class="button button-outline" id="cart-clear-btn">
            Clear Entire Cart
          </button>
        </div>
      </aside>
    </div>
  `;
}

function initializeCartView() {
  cartContent?.addEventListener("click", (event) => {
    const userId = appState.currentUser?.id;
    if (!userId) return;

    const decBtn = event.target.closest("[data-cart-dec]");
    if (decBtn) {
      const offerId = decBtn.dataset.cartDec;
      const cart = getUserCart(userId);
      const item = cart.items.find((i) => i.offerId === offerId);
      if (item && item.quantity > MIN_ITEM_QTY) {
        updateCartItemQuantity(userId, offerId, item.quantity - 1);
        updateNavBadges();
        renderCartView();
      }
      return;
    }

    const incBtn = event.target.closest("[data-cart-inc]");
    if (incBtn) {
      const offerId = incBtn.dataset.cartInc;
      const cart = getUserCart(userId);
      const item = cart.items.find((i) => i.offerId === offerId);
      if (item && item.quantity < MAX_ITEM_QTY) {
        updateCartItemQuantity(userId, offerId, item.quantity + 1);
        updateNavBadges();
        renderCartView();
      }
      return;
    }

    const removeBtn = event.target.closest("[data-cart-remove]");
    if (removeBtn) {
      const offerId = removeBtn.dataset.cartRemove;
      const rec = getOfferRecord(offerId);
      removeCartItem(userId, offerId);
      updateNavBadges();
      renderCartView();
      showToast(
        `${rec?.meal.name || "Item"} removed from your cart.`,
        "success",
      );
      return;
    }

    const clearGroupBtn = event.target.closest("[data-cart-clear-group]");
    if (clearGroupBtn) {
      const restId = clearGroupBtn.dataset.cartClearGroup;
      const rest = getRestaurantById(restId);
      clearRestaurantFromCart(userId, restId);
      updateNavBadges();
      renderCartView();
      showToast(
        `Removed ${rest?.name || "restaurant"} items from your cart.`,
        "info",
      );
      return;
    }

    if (event.target.closest("#cart-clear-btn")) {
      openModal({
        eyebrow: "CART",
        title: "Clear your cart?",
        bodyHTML: `
          <p class="confirm-dialog-copy">Removing all items will empty your entire basket across all restaurants.</p>
          <div class="detail-actions">
            <button type="button" class="button button-primary" id="confirm-clear-cart-btn">Clear Cart</button>
            <button type="button" class="button button-outline" data-modal-close>Cancel</button>
          </div>
        `,
      });
      document
        .getElementById("confirm-clear-cart-btn")
        ?.addEventListener("click", () => {
          closeModal();
          clearUserCart(userId);
          updateNavBadges();
          renderCartView();
          showToast("Your cart has been cleared.", "success");
        });
      return;
    }

    if (event.target.closest("#cart-proceed-checkout-btn")) {
      navigateToView("checkout");
    }
  });
}

/* ---------------------------------------------------------
   DEDICATED MULTI-RESTAURANT CHECKOUT VIEW
--------------------------------------------------------- */

function renderCheckoutView() {
  if (!checkoutContent) return;
  const user = appState.currentUser;
  const cart = getUserCart(user?.id);
  const totals = calculateCartTotals(cart.items);
  const hasUnavailableGroup = totals.groups.some(
    (group) => !group.orderable || group.items.some((item) => !item.available),
  );

  if (!cart.items.length || !totals.groups.length || hasUnavailableGroup) {
    checkoutContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>
        <h3>No eligible items for checkout</h3>
        <p>Add available dishes from an orderable restaurant before checking out.</p>
        <button type="button" class="button button-primary" data-go-home>
          Browse Restaurants
        </button>
      </div>
    `;
    checkoutContent
      .querySelector("[data-go-home]")
      ?.addEventListener("click", () =>
        navigateToView("home", "restaurants-section"),
      );
    return;
  }

  const savedAddr = getSavedCheckoutAddress(user.id) || {};

  const groupSummariesHTML = totals.groups
    .map((group) => {
      const itemsHTML = group.items
        .map(
          (line) => `
          <div class="summary-line-item">
            <span>${escapeHTML(line.mealName)} × ${line.quantity} (${escapeHTML(formatPriceEGP(line.unitPrice))})</span>
            <strong>${escapeHTML(formatPriceEGP(line.lineSubtotal))}</strong>
          </div>
        `,
        )
        .join("");

      return `
        <div class="checkout-group-card">
          <div class="checkout-group-head">
            <img src="${escapeHTML(group.restaurantLogo)}" alt="${escapeHTML(group.restaurantName)} logo" />
            <div>
              <strong>${escapeHTML(group.restaurantName)}</strong>
            </div>
          </div>
          ${itemsHTML}
          <div class="checkout-group-subrow">
            <span>Items Subtotal</span>
            <span>${escapeHTML(formatPriceEGP(group.itemsSubtotal))}</span>
          </div>
          <div class="checkout-group-subrow">
            <span>Delivery Fee</span>
            <span>${escapeHTML(formatPriceEGP(group.deliveryFee))}</span>
          </div>
          <div class="checkout-group-total">
            <span>Order Total</span>
            <span>${escapeHTML(formatPriceEGP(group.orderTotal))}</span>
          </div>
        </div>
      `;
    })
    .join("");

  const orderCountLabel =
    totals.groupCount > 1 ? `Place ${totals.groupCount} Orders` : "Place Order";

  checkoutContent.innerHTML = `
    <div class="checkout-layout">
      <form id="checkout-form" class="checkout-form-card" novalidate>
        <h2>Delivery Details</h2>
        ${
          totals.groupCount > 1
            ? `<div class="notice-box notice-info" style="margin-bottom:16px;">
                <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
                <div>
                  <strong>${totals.groupCount} Independent Restaurant Orders</strong>
                  <p>Your basket contains items from ${totals.groupCount} restaurants. Placing checkout creates ${totals.groupCount} separate orders, each billed with its own ${escapeHTML(formatPriceEGP(FIXED_DELIVERY_FEE))} delivery fee.</p>
                </div>
              </div>`
            : ""
        }
        <div class="checkout-form-stack">
          <div class="checkout-grid-2">
            <label class="auth-field" id="co-fullname-field" for="co-fullname">
              <span>Full Name *</span>
              <input id="co-fullname" name="fullName" type="text" required aria-describedby="co-fullname-error" value="${escapeHTML(savedAddr.fullName || user.name || "")}" />
              <span class="field-error-text" id="co-fullname-error" hidden></span>
            </label>
            <label class="auth-field" id="co-phone-field" for="co-phone">
              <span>Phone Number (Egyptian Mobile) *</span>
              <input id="co-phone" name="phone" type="tel" inputmode="tel" required placeholder="e.g. 01012345678 or +20 1012345678" aria-describedby="co-phone-error" value="${escapeHTML(savedAddr.phone || user.phone || "")}" />
              <span class="field-error-text" id="co-phone-error" hidden></span>
            </label>
          </div>

          <div class="checkout-grid-2">
            <label class="auth-field" id="co-city-field" for="co-city">
              <span>City / Governorate *</span>
              <input id="co-city" name="city" type="text" required aria-describedby="co-city-error" value="${escapeHTML(savedAddr.city || "Alexandria")}" />
              <span class="field-error-text" id="co-city-error" hidden></span>
            </label>
            <label class="auth-field" id="co-area-field" for="co-area">
              <span>Area / District *</span>
              <input id="co-area" name="area" type="text" required placeholder="e.g. Smouha, Sporting, Stanley" aria-describedby="co-area-error" value="${escapeHTML(savedAddr.area || "")}" />
              <span class="field-error-text" id="co-area-error" hidden></span>
            </label>
          </div>

          <label class="auth-field" id="co-street-field" for="co-street">
            <span>Street Address *</span>
            <input id="co-street" name="street" type="text" required placeholder="Street name and landmark" aria-describedby="co-street-error" value="${escapeHTML(savedAddr.street || "")}" />
            <span class="field-error-text" id="co-street-error" hidden></span>
          </label>

          <div class="checkout-grid-2">
            <label class="auth-field" id="co-building-field" for="co-building">
              <span>Building Number *</span>
              <input id="co-building" name="building" type="text" required placeholder="Building no." aria-describedby="co-building-error" value="${escapeHTML(savedAddr.building || "")}" />
              <span class="field-error-text" id="co-building-error" hidden></span>
            </label>
            <label class="auth-field" for="co-apartment">
              <span>Apartment / Floor (Optional)</span>
              <input id="co-apartment" name="apartment" type="text" placeholder="Floor & apt no." value="${escapeHTML(savedAddr.apartment || "")}" />
            </label>
          </div>

          <label class="auth-field" for="co-notes">
            <span>Additional Notes (Optional)</span>
            <input id="co-notes" name="notes" type="text" placeholder="Delivery instructions" />
          </label>

          <div class="payment-method-box">
            <span class="payment-label">Payment Method</span>
            <label class="payment-option selected">
              <input type="radio" name="paymentMethod" value="cod" checked />
              <i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i>
              <span>Cash on Delivery</span>
            </label>
            <label class="payment-option is-disabled">
              <input type="radio" name="paymentMethod" value="card" disabled />
              <i class="fa-regular fa-credit-card" aria-hidden="true"></i>
              <span>Card Payment</span>
              <span class="status-badge status-info payment-soon-badge">Coming Soon</span>
            </label>
            <p class="disabled-reason-note">Online card payment is coming soon. Cash on Delivery is ready for your order.</p>
          </div>

          <div class="field-error-text" id="checkout-error" hidden role="alert"></div>

          <button type="submit" class="button button-primary" id="place-order-submit">
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
            ${orderCountLabel} · ${escapeHTML(formatPriceEGP(totals.finalTotal))}
          </button>
        </div>
      </form>

      <aside class="summary-card">
        <h2>Checkout Summary</h2>
        <div class="checkout-group-list">${groupSummariesHTML}</div>
        <div class="summary-row">
          <span>Combined Items Subtotal</span>
          <strong>${escapeHTML(formatPriceEGP(totals.itemsSubtotal))}</strong>
        </div>
        <div class="summary-row">
          <span>Delivery Fees (${totals.groupCount} ${totals.groupCount === 1 ? "order" : "orders"})</span>
          <strong>${escapeHTML(formatPriceEGP(totals.deliveryFee))}</strong>
        </div>
        <div class="summary-total">
          <span>Overall Checkout Total</span>
          <strong>${escapeHTML(formatPriceEGP(totals.finalTotal))}</strong>
        </div>
      </aside>
    </div>
  `;

  const form = document.getElementById("checkout-form");
  const errorBox = document.getElementById("checkout-error");
  const submitBtn = document.getElementById("place-order-submit");
  const coTouched = new Set();
  let coSubmitAttempted = false;

  const coFieldMeta = {
    fullName: {
      input: document.getElementById("co-fullname"),
      wrap: document.getElementById("co-fullname-field"),
      error: document.getElementById("co-fullname-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: "Full name is required." },
    },
    phone: {
      input: document.getElementById("co-phone"),
      wrap: document.getElementById("co-phone-field"),
      error: document.getElementById("co-phone-error"),
      validate: (val) => validateEgyptianPhone(val),
    },
    city: {
      input: document.getElementById("co-city"),
      wrap: document.getElementById("co-city-field"),
      error: document.getElementById("co-city-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: "City / Governorate is required." },
    },
    area: {
      input: document.getElementById("co-area"),
      wrap: document.getElementById("co-area-field"),
      error: document.getElementById("co-area-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: "Area / District is required." },
    },
    street: {
      input: document.getElementById("co-street"),
      wrap: document.getElementById("co-street-field"),
      error: document.getElementById("co-street-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: "Street address is required." },
    },
    building: {
      input: document.getElementById("co-building"),
      wrap: document.getElementById("co-building-field"),
      error: document.getElementById("co-building-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: "Building number is required." },
    },
  };

  const syncCheckoutSubmitState = () => {
    if (!submitBtn || appState.isOrderSubmitting) return;
    const keys = Object.keys(coFieldMeta);
    const hasVisibleErrors = keys.some((key) => {
      const tracked = coSubmitAttempted || coTouched.has(key);
      return tracked && !coFieldMeta[key].validate(coFieldMeta[key].input?.value || "").valid;
    });
    const allValid = keys.every(
      (key) => coFieldMeta[key].validate(coFieldMeta[key].input?.value || "").valid,
    );
    submitBtn.disabled = hasVisibleErrors;
    submitBtn.setAttribute("aria-disabled", String(!allValid));
  };

  const validateCheckoutField = (key, forceShow = false) => {
    const meta = coFieldMeta[key];
    if (!meta || !meta.input) return true;
    const res = meta.validate(meta.input.value || "");
    const shouldShow = forceShow || coSubmitAttempted || coTouched.has(key);

    if (!shouldShow) {
      if (res.valid) {
        setFieldValid(meta.input, meta.error, meta.wrap);
      } else {
        clearFieldError(meta.input, meta.error, meta.wrap);
      }
      return res.valid;
    }

    if (!res.valid) {
      setFieldError(meta.input, meta.error, meta.wrap, res.message);
      return false;
    }
    setFieldValid(meta.input, meta.error, meta.wrap);
    return true;
  };

  Object.entries(coFieldMeta).forEach(([key, meta]) => {
    if (!meta.input) return;
    if (String(meta.input.value || "").trim()) {
      validateCheckoutField(key, false);
    }
    meta.input.addEventListener("blur", () => {
      coTouched.add(key);
      validateCheckoutField(key);
      syncCheckoutSubmitState();
    });
    meta.input.addEventListener("input", () => {
      if (errorBox) errorBox.hidden = true;
      const rawVal = String(meta.input.value || "");
      const trimmedVal = rawVal.trim();
      const compactPhone = trimmedVal.replace(/[\s\-().]/g, "");
      const hasInvalidPhonePrefix =
        compactPhone.length >= 2 &&
        (/^0[^01]/.test(compactPhone) ||
          (compactPhone.length >= 3 && /^01[^0125]/.test(compactPhone)) ||
          /^\+[^2]/.test(compactPhone) ||
          /^\+2[^0]/.test(compactPhone));

      if (
        (key === "phone" &&
          (/[^\d\s\-().+]/.test(rawVal) ||
            hasInvalidPhonePrefix ||
            trimmedVal.length >= 4)) ||
        (key !== "phone" && trimmedVal.length >= 1) ||
        coTouched.has(key)
      ) {
        coTouched.add(key);
      }
      validateCheckoutField(key);
      syncCheckoutSubmitState();
    });
  });
  syncCheckoutSubmitState();

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (appState.isOrderSubmitting) return;

    coSubmitAttempted = true;
    if (errorBox) {
      errorBox.textContent = "";
      errorBox.hidden = true;
    }

    const checks = Object.keys(coFieldMeta).map((key) => ({
      key,
      valid: validateCheckoutField(key, true),
    }));
    const firstInvalid = checks.find((item) => !item.valid);
    if (firstInvalid) {
      syncCheckoutSubmitState();
      coFieldMeta[firstInvalid.key]?.input?.focus();
      return;
    }

    const fullName = coFieldMeta.fullName.input?.value.trim();
    const phone = coFieldMeta.phone.input?.value.trim();
    const city = coFieldMeta.city.input?.value.trim();
    const area = coFieldMeta.area.input?.value.trim();
    const street = coFieldMeta.street.input?.value.trim();
    const building = coFieldMeta.building.input?.value.trim();
    const apartment = document.getElementById("co-apartment")?.value.trim();
    const notes = document.getElementById("co-notes")?.value.trim();
    const phoneCheck = validateEgyptianPhone(phone);

    const showErr = (msg, focusId) => {
      if (errorBox) {
        errorBox.textContent = msg;
        errorBox.hidden = false;
      }
      document.getElementById(focusId)?.focus();
    };

    // Re-validate cart availability right before placement
    const latestCart = getUserCart(user.id);
    if (
      !latestCart.items.length ||
      latestCart.items.some((item) => !item.available)
    ) {
      return showErr(
        "One or more items in your cart became unavailable. Please review your cart.",
        "co-fullname",
      );
    }

    appState.isOrderSubmitting = true;
    if (submitBtn) submitBtn.disabled = true;

    try {
      const result = createOrdersFromCart(user.id, {
        cartItems: latestCart.items,
        fullName,
        phone: phoneCheck.normalized,
        city,
        area,
        street,
        building,
        apartment,
        notes,
      });

      if (!result || !result.orders?.length) {
        showErr("Could not complete your order. Please verify your cart items.", "co-fullname");
        return;
      }

      clearUserCart(user.id);
      updateNavBadges();

      const placedStep = ORDER_STATUS_SEQUENCE[0];
      result.orders.forEach((order) => {
        emitOrderNotification(user.id, {
          orderId: order.id,
          orderNumber: order.orderNumber,
          restaurantName: order.restaurantName,
          restaurantLogo: order.restaurantLogo,
          title: placedStep.label,
          message: `${order.orderNumber} · ${order.restaurantName} — ${placedStep.message}`,
          tone: placedStep.tone,
          statusKey: placedStep.key,
          eventKey: `order:${order.id}:status:${placedStep.key}`,
        });
        scheduleOrderLifecycle(order);
      });

      startOrderCountdownTicker();
      showOrderConfirmation(result.orders, result.overallTotal);
    } finally {
      appState.isOrderSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function showOrderConfirmation(orders, overallTotal) {
  if (!orderConfirmOverlay || !orderConfirmSummary) return;
  const orderList = Array.isArray(orders) ? orders : [orders].filter(Boolean);
  const titleEl = document.getElementById("order-confirm-title");
  if (titleEl) {
    titleEl.textContent =
      orderList.length > 1
        ? `${orderList.length} Separate Orders Placed!`
        : "Your order has been placed!";
  }

  if (orderList.length === 1) {
    const order = orderList[0];
    const mealsText = order.items
      .map((item) => `${item.mealName} × ${item.quantity}`)
      .join(", ");

    orderConfirmSummary.innerHTML = `
      <div class="confirm-row">
        <span>Order Number</span>
        <strong>${escapeHTML(order.orderNumber)}</strong>
      </div>
      <div class="confirm-row">
        <span>Restaurant</span>
        <strong>${escapeHTML(order.restaurantName)}</strong>
      </div>
      <div class="confirm-row">
        <span>Meals</span>
        <strong>${escapeHTML(mealsText)}</strong>
      </div>
      <div class="confirm-row">
        <span>Items Subtotal</span>
        <strong>${escapeHTML(formatPriceEGP(order.itemsSubtotal))}</strong>
      </div>
      <div class="confirm-row">
        <span>Delivery Fee</span>
        <strong>${escapeHTML(formatPriceEGP(order.deliveryFee))}</strong>
      </div>
      <div class="confirm-row">
        <span>Final Total</span>
        <strong>${escapeHTML(formatPriceEGP(order.finalTotal))}</strong>
      </div>
      <div class="confirm-row">
        <span>Payment</span>
        <strong>${escapeHTML(order.paymentMethod)}</strong>
      </div>
    `;
  } else {
    const cardsHTML = orderList
      .map((order) => {
        const mealsText = order.items
          .map((item) => `${item.mealName} × ${item.quantity}`)
          .join(", ");
        return `
          <div class="order-confirm-group-card">
            <div class="order-confirm-group-head">
              <strong>${escapeHTML(order.orderNumber)} · ${escapeHTML(order.restaurantName)}</strong>
              <strong>${escapeHTML(formatPriceEGP(order.finalTotal))}</strong>
            </div>
            <p class="disabled-reason-note" style="margin-top:0;">${escapeHTML(mealsText)}</p>
            <p class="disabled-reason-note">Subtotal ${escapeHTML(formatPriceEGP(order.itemsSubtotal))} + ${escapeHTML(formatPriceEGP(order.deliveryFee))} delivery</p>
          </div>
        `;
      })
      .join("");

    orderConfirmSummary.innerHTML = `
      <div class="order-confirm-list">${cardsHTML}</div>
      <div class="confirm-row" style="margin-top:10px;">
        <span>Overall Checkout Total (${orderList.length} Orders)</span>
        <strong>${escapeHTML(formatPriceEGP(overallTotal))}</strong>
      </div>
    `;
  }

  orderConfirmOverlay.hidden = false;
  document.body.classList.add("modal-open");
  orderConfirmViewOrdersBtn?.focus();
}

function closeOrderConfirmation() {
  if (!orderConfirmOverlay) return;
  orderConfirmOverlay.hidden = true;
  document.body.classList.remove("modal-open");
  navigateToView(appState.previousBrowsingView || "home");
}

orderConfirmCloseBtn?.addEventListener("click", closeOrderConfirmation);
orderConfirmViewOrdersBtn?.addEventListener("click", () => {
  if (orderConfirmOverlay) orderConfirmOverlay.hidden = true;
  document.body.classList.remove("modal-open");
  navigateToView("orders");
});
orderConfirmOverlay?.addEventListener("click", (event) => {
  if (event.target === orderConfirmOverlay) closeOrderConfirmation();
});

function scheduleOrderLifecycle(order) {
  const userId = appState.currentUser?.id;
  if (!userId) return;

  ORDER_STATUS_SEQUENCE.slice(1).forEach((step) => {
    const remainingForStep = Math.max(
      0,
      new Date(order.createdAt).getTime() + step.delayMs - Date.now(),
    );
    const timerId = window.setTimeout(() => {
      if (!appState.currentUser || appState.currentUser.id !== userId) return;
      syncElapsedOrdersAndNotify(userId);
    }, remainingForStep + 50);
    appState.activeOrderTimers.push(timerId);
  });
}

/* ---------------------------------------------------------
   MY ORDERS VIEW (Simplified Status + Automatic Time Display)
--------------------------------------------------------- */

function getOrderStatusMeta(statusKey) {
  return (
    ORDER_STATUS_SEQUENCE.find((s) => s.key === statusKey) ||
    ORDER_STATUS_SEQUENCE[0]
  );
}

function renderOrderTimerPillHTML(order) {
  const remainingMs = getOrderRemainingMs(order);
  const completedKey =
    ORDER_STATUS_SEQUENCE[ORDER_STATUS_SEQUENCE.length - 1].key;
  const isComplete = order.status === completedKey || remainingMs <= 0;
  return `
    <span class="order-timer-pill ${isComplete ? "is-complete" : ""}" data-order-timer="${escapeHTML(order.id)}">
      <i class="${isComplete ? "fa-solid fa-circle-check" : "fa-regular fa-clock"}" aria-hidden="true"></i>
      ${isComplete ? "Completed" : `Est. time: ${escapeHTML(formatCountdownMs(remainingMs))}`}
    </span>
  `;
}

function renderOrdersView() {
  if (!ordersContent) return;
  const userId = appState.currentUser?.id;
  syncElapsedOrdersAndNotify(userId);
  const orders = getUserOrders(userId);

  if (!orders.length) {
    ordersContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-receipt" aria-hidden="true"></i>
        <h3>No orders yet</h3>
        <p>Explore Alexandria’s restaurants and add a meal to place your first order.</p>
        <button type="button" class="button button-primary" data-go-home>
          Browse Restaurants
        </button>
      </div>
    `;
    ordersContent
      .querySelector("[data-go-home]")
      ?.addEventListener("click", () =>
        navigateToView("home", "restaurants-section"),
      );
    return;
  }

  ordersContent.innerHTML = `
    <div class="orders-list">
      ${orders
        .map((order) => {
          const meta = getOrderStatusMeta(order.status);
          const itemsList = Array.isArray(order.items) ? order.items : [];

          return `
            <article class="order-card" data-order-id="${escapeHTML(order.id)}">
              <div class="order-card-top">
                <div class="order-restaurant-info">
                  <img src="${escapeHTML(order.restaurantLogo)}" alt="${escapeHTML(order.restaurantName)} logo" />
                  <div>
                    <span class="order-number">${escapeHTML(order.orderNumber)} · ${escapeHTML(formatDateTime(order.createdAt))}</span>
                    <h3>${escapeHTML(order.restaurantName)}</h3>
                  </div>
                </div>
                <div class="order-card-status-row">
                  <span class="status-badge status-${escapeHTML(meta.tone)}">
                    <i class="${escapeHTML(meta.icon)}" aria-hidden="true"></i>
                    ${escapeHTML(meta.label)}
                  </span>
                  ${renderOrderTimerPillHTML(order)}
                </div>
              </div>

              <div class="order-card-body">
                <div class="order-items-preview">
                  ${itemsList
                    .map(
                      (item) => `
                    <div class="order-meal-line">
                      <div class="order-meal-left">
                        <img src="${escapeHTML(item.mealImage)}" alt="${escapeHTML(item.mealName)}" />
                        <span>${escapeHTML(item.mealName)} × ${item.quantity}</span>
                      </div>
                      <strong>${escapeHTML(formatPriceEGP(item.lineSubtotal))}</strong>
                    </div>
                  `,
                    )
                    .join("")}
                </div>
                <div class="order-meta-footer">
                  <span>Deliver to: ${escapeHTML(order.deliveryAddress)}</span>
                  <span>Total (incl. ${escapeHTML(formatPriceEGP(order.deliveryFee ?? FIXED_DELIVERY_FEE))} delivery): <strong>${escapeHTML(formatPriceEGP(order.finalTotal))}</strong></span>
                </div>
              </div>

              <div class="order-card-footer">
                <button type="button" class="button button-outline button-sm" data-view-order="${escapeHTML(order.id)}">
                  View Receipt
                </button>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function openOrderDetailsModal(orderId) {
  const userId = appState.currentUser?.id;
  syncElapsedOrdersAndNotify(userId);
  const orders = getUserOrders(userId);
  const order = orders.find((o) => o.id === orderId);
  if (!order) return;

  const currentIdx = ORDER_STATUS_SEQUENCE.findIndex(
    (s) => s.key === order.status,
  );
  const meta = getOrderStatusMeta(order.status);

  const timelineHTML = ORDER_STATUS_SEQUENCE.map((step, idx) => {
    const done = idx <= currentIdx;
    return `
      <div class="timeline-step ${done ? "is-done" : ""}">
        <span class="timeline-dot"><i class="${escapeHTML(step.icon)}" aria-hidden="true"></i></span>
        <span>${escapeHTML(step.label)}</span>
      </div>
    `;
  }).join("");

  const itemsHTML = (order.items || [])
    .map(
      (item) => `
      <div>
        <span>${escapeHTML(item.mealName)} × ${item.quantity} (${escapeHTML(formatPriceEGP(item.unitPrice))})</span>
        <strong>${escapeHTML(formatPriceEGP(item.lineSubtotal))}</strong>
      </div>
    `,
    )
    .join("");

  openModal({
    eyebrow: "ORDER RECEIPT",
    title: `${order.orderNumber} — ${order.restaurantName}`,
    bodyHTML: `
      <div class="order-detail-header">
        <div class="order-card-status-row">
          <span class="status-badge status-${escapeHTML(meta.tone)}">
            <i class="${escapeHTML(meta.icon)}" aria-hidden="true"></i>
            ${escapeHTML(meta.label)}
          </span>
          ${renderOrderTimerPillHTML(order)}
        </div>
        <span class="order-date-label">${escapeHTML(formatDateTime(order.createdAt))}</span>
      </div>

      <div class="order-timeline">${timelineHTML}</div>

      <div class="order-detail-rows">
        ${itemsHTML}
        <div><span>Items Subtotal</span><strong>${escapeHTML(formatPriceEGP(order.itemsSubtotal))}</strong></div>
        <div><span>Delivery Fee</span><strong>${escapeHTML(formatPriceEGP(order.deliveryFee ?? FIXED_DELIVERY_FEE))}</strong></div>
        <div><span>Final Total</span><strong>${escapeHTML(formatPriceEGP(order.finalTotal))}</strong></div>
      </div>

      <div class="order-detail-rows">
        <div><span>Recipient</span><strong>${escapeHTML(order.customerName)}</strong></div>
        <div><span>Phone</span><strong>${escapeHTML(order.customerPhone)}</strong></div>
        <div><span>Address</span><strong>${escapeHTML(order.deliveryAddress)}</strong></div>
        ${order.notes ? `<div><span>Notes</span><strong>${escapeHTML(order.notes)}</strong></div>` : ""}
        <div><span>Payment</span><strong>${escapeHTML(order.paymentMethod)}</strong></div>
      </div>

      <div class="detail-actions">
        <button type="button" class="button button-outline print-visual-btn" id="print-receipt-btn" aria-disabled="true">
          <i class="fa-solid fa-print" aria-hidden="true"></i>
          Print Receipt
        </button>
        <button type="button" class="button button-primary" data-modal-close>Close</button>
      </div>
    `,
  });
}

function initializeOrdersView() {
  ordersContent?.addEventListener("click", (event) => {
    const detailBtn = event.target.closest("[data-view-order]");
    if (detailBtn) {
      openOrderDetailsModal(detailBtn.dataset.viewOrder);
    }
  });
}

/* ---------------------------------------------------------
   PROFILE VIEW & SIGN OUT CONFIRMATION
--------------------------------------------------------- */

function renderProfileView() {
  if (!profileContent || !appState.currentUser) return;

  const user = appState.currentUser;
  const avatar = AVATAR_ASSETS[user.avatar] || AVATAR_ASSETS.avatar_male;
  const favs = getUserFavorites(user.id);
  const orders = getUserOrders(user.id);
  const isDark = document.body.classList.contains("dark-mode");

  profileContent.innerHTML = `
    <div class="profile-grid">
      <div class="profile-card">
        <div class="profile-identity">
          <img src="${escapeHTML(avatar.src)}" alt="${escapeHTML(avatar.alt)}" class="profile-avatar" />
          <div>
            <h2>${escapeHTML(user.name)}</h2>
            <span class="profile-member-since">Member since ${escapeHTML(formatShortDate(user.createdAt))}</span>
          </div>
        </div>

        <dl class="profile-details-list">
          <div>
            <dt><i class="fa-regular fa-envelope" aria-hidden="true"></i> Email Address</dt>
            <dd>${escapeHTML(user.email)}</dd>
          </div>
          <div>
            <dt><i class="fa-solid fa-phone" aria-hidden="true"></i> Phone Number</dt>
            <dd>${escapeHTML(user.phone)}</dd>
          </div>
        </dl>

        <div class="notice-box notice-info">
          <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
          <div>
            <strong>Local Browser Storage</strong>
            <p>Your account, favorites, cart, and order history stay saved in this browser. Signing out ends only your active session.</p>
          </div>
        </div>
      </div>

      <div class="profile-side-stack">
        <div class="profile-card">
          <h3>Activity Summary</h3>
          <div class="profile-stats">
            <div class="profile-stat">
              <strong>${favs.meals.length + favs.restaurants.length}</strong>
              <span>Saved Favorites</span>
            </div>
            <div class="profile-stat">
              <strong>${orders.length}</strong>
              <span>Orders Placed</span>
            </div>
          </div>
        </div>

        <div class="profile-card">
          <h3>Display &amp; Session</h3>
          <div class="profile-actions-stack">
            <button type="button" class="button button-outline" id="profile-theme-toggle">
              ${
                isDark
                  ? '<i class="fa-regular fa-sun" aria-hidden="true"></i> Switch to Light Mode'
                  : '<i class="fa-regular fa-moon" aria-hidden="true"></i> Switch to Dark Mode'
              }
            </button>
            <button type="button" class="button button-outline" id="profile-open-settings-btn">
              <i class="fa-solid fa-sliders" aria-hidden="true"></i>
              Open Settings
            </button>
            <button type="button" class="button button-primary" id="profile-signout-btn">
              <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---------------------------------------------------------
   SETTINGS VIEW (Appearance, Notification Sound, Language Prep)
--------------------------------------------------------- */

function renderSettingsView() {
  if (!settingsContent) return;

  const isDark = document.body.classList.contains("dark-mode");
  const soundEnabled = readNotificationSoundEnabled();
  const activeLang = readLanguagePreference();

  const languageRowsHTML = SUPPORTED_LANGUAGES.map((lang) => {
    const isActive = lang.code === activeLang && lang.active;
    return `
      <div class="settings-language-item ${isActive ? "is-active" : ""}">
        <span class="settings-language-name">${escapeHTML(lang.name)}</span>
        <span class="status-badge ${isActive ? "status-success" : "status-neutral"}">
          ${escapeHTML(lang.statusLabel)}
        </span>
      </div>
    `;
  }).join("");

  settingsContent.innerHTML = `
    <div class="settings-grid">
      <section class="settings-card" aria-labelledby="settings-appearance-heading">
        <div class="settings-card-header">
          <span class="settings-card-icon"><i class="fa-regular fa-sun" aria-hidden="true"></i></span>
          <div>
            <h2 id="settings-appearance-heading">${escapeHTML(t("settingsAppearance", "Appearance"))}</h2>
            <p>Choose Light or Dark theme for your FESEKAA experience.</p>
          </div>
        </div>

        <div class="settings-segmented" role="group" aria-label="Appearance mode">
          <button
            type="button"
            class="settings-option-btn ${!isDark ? "is-selected" : ""}"
            data-settings-theme="light"
            aria-pressed="${!isDark}"
          >
            <i class="fa-regular fa-sun" aria-hidden="true"></i>
            ${escapeHTML(t("settingsLight", "Light"))}
          </button>
          <button
            type="button"
            class="settings-option-btn ${isDark ? "is-selected" : ""}"
            data-settings-theme="dark"
            aria-pressed="${isDark}"
          >
            <i class="fa-regular fa-moon" aria-hidden="true"></i>
            ${escapeHTML(t("settingsDark", "Dark"))}
          </button>
        </div>
      </section>

      <section class="settings-card" aria-labelledby="settings-sound-heading">
        <div class="settings-card-header">
          <span class="settings-card-icon"><i class="fa-solid fa-volume-high" aria-hidden="true"></i></span>
          <div>
            <h2 id="settings-sound-heading">${escapeHTML(t("settingsSound", "Notification Sound"))}</h2>
            <p>Play a subtle in-app chime when order notifications arrive. Disabled by default.</p>
          </div>
        </div>

        <div class="settings-segmented" role="group" aria-label="Notification sound preference">
          <button
            type="button"
            class="settings-option-btn ${soundEnabled ? "is-selected" : ""}"
            data-settings-sound="on"
            aria-pressed="${soundEnabled}"
          >
            <i class="fa-solid fa-volume-high" aria-hidden="true"></i>
            ${escapeHTML(t("settingsSoundEnable", "Enable sound"))}
          </button>
          <button
            type="button"
            class="settings-option-btn ${!soundEnabled ? "is-selected" : ""}"
            data-settings-sound="off"
            aria-pressed="${!soundEnabled}"
          >
            <i class="fa-solid fa-volume-xmark" aria-hidden="true"></i>
            ${escapeHTML(t("settingsSoundDisable", "Disable sound"))}
          </button>
        </div>

        <div class="settings-sound-footer">
          <span class="disabled-reason-note">
            ${soundEnabled ? "Sound enabled for new order notifications after interaction." : "Notification sound is currently disabled."}
          </span>
          ${
            soundEnabled
              ? `<button type="button" class="button button-outline button-sm" id="settings-test-sound-btn">
                  <i class="fa-solid fa-play" aria-hidden="true"></i>
                  Preview Chime
                </button>`
              : ""
          }
        </div>
      </section>

      <section class="settings-card settings-card-full" aria-labelledby="settings-language-heading">
        <div class="settings-card-header">
          <span class="settings-card-icon"><i class="fa-solid fa-language" aria-hidden="true"></i></span>
          <div>
            <h2 id="settings-language-heading">${escapeHTML(t("settingsLanguage", "Language"))}</h2>
            <p>${escapeHTML(t("settingsLanguageNote", "English is currently active. Eskandarani localization and right-to-left layout support are planned for a future update."))}</p>
          </div>
        </div>

        <div class="settings-language-list">${languageRowsHTML}</div>
      </section>
    </div>
  `;
}

function initializeSettingsView() {
  settingsContent?.addEventListener("click", (event) => {
    const themeBtn = event.target.closest("[data-settings-theme]");
    if (themeBtn) {
      const nextTheme = themeBtn.dataset.settingsTheme === "dark" ? "dark" : "light";
      applyTheme(nextTheme, true);
      renderSettingsView();
      showToast(
        `Appearance switched to ${nextTheme === "dark" ? "Dark" : "Light"} mode.`,
        "success",
      );
      return;
    }

    const soundBtn = event.target.closest("[data-settings-sound]");
    if (soundBtn) {
      const enabled = soundBtn.dataset.settingsSound === "on";
      saveNotificationSoundEnabled(enabled);
      renderSettingsView();
      if (enabled) {
        appState.hasUserInteracted = true;
        playNotificationChime(true);
      }
      showToast(
        enabled ? "Notification sound enabled." : "Notification sound disabled.",
        "success",
      );
      return;
    }

    if (event.target.closest("#settings-test-sound-btn")) {
      appState.hasUserInteracted = true;
      playNotificationChime(true);
    }
  });
}

function openSignOutDialog() {
  openModal({
    eyebrow: "SESSION",
    title: "Sign out of FESEKAA?",
    bodyHTML: `
      <p class="confirm-dialog-copy">
        Your registered account, saved favorites, cart, and order history will stay safely stored on this browser. You can sign back in anytime.
      </p>
      <div class="detail-actions">
        <button type="button" class="button button-primary" id="confirm-signout-btn">
          <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
          Sign Out
        </button>
        <button type="button" class="button button-outline" data-modal-close>
          Cancel
        </button>
      </div>
    `,
  });

  document
    .getElementById("confirm-signout-btn")
    ?.addEventListener("click", () => {
      closeModal();
      closeProfileDropdown();
      closeNotificationsPanel();
      closeMobileNavDrawer();
      clearOrderTimers();
      clearToastQueue();
      signOutDemoAccount();
      appState.currentUser = null;
      appState.pendingDestination = null;
      appState.favoritesTab = "all";
      appState.surpriseAttempts = 0;
      appState.surpriseOfferId = null;
      appState.surpriseMealId = null;
      appState.surpriseRestaurantId = null;
      appState.welcomeVisitImageSelected = false;
      if (favoritesContent) favoritesContent.innerHTML = "";
      if (cartContent) cartContent.innerHTML = "";
      if (checkoutContent) checkoutContent.innerHTML = "";
      if (ordersContent) ordersContent.innerHTML = "";
      if (profileContent) profileContent.innerHTML = "";
      if (settingsContent) settingsContent.innerHTML = "";
      if (notificationsListEl) notificationsListEl.innerHTML = "";
      showWelcomeScreen();
      showToast("You have signed out.", "info");
    });
}

function initializeProfileView() {
  profileContent?.addEventListener("click", (event) => {
    if (event.target.closest("#profile-theme-toggle")) {
      const isDark = document.body.classList.contains("dark-mode");
      applyTheme(isDark ? "light" : "dark", true);
      return;
    }
    if (event.target.closest("#profile-open-settings-btn")) {
      navigateToView("settings");
      return;
    }
    if (event.target.closest("#profile-signout-btn")) {
      openSignOutDialog();
    }
  });
}

/* ---------------------------------------------------------
   INITIALIZATION
--------------------------------------------------------- */

function initializeApp() {
  if (window.__FESEKAA_BOOTED__) return;
  window.__FESEKAA_BOOTED__ = true;

  applyDocumentDirection(readLanguagePreference());
  setWelcomeImage();
  initializeTheme();

  const markInteracted = () => {
    appState.hasUserInteracted = true;
  };
  document.addEventListener("pointerdown", markInteracted, { once: true });
  document.addEventListener("keydown", markInteracted, { once: true });

  const currentYear = document.getElementById("current-year");
  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  initializeAuthHandlers();
  initializeProfileDropdown();
  initializeNotificationsUI();
  initializeMobileDrawer();
  initializeNavigation();
  initializeDiscoveryControls();
  initializeSurpriseMe();
  initializeEditorialInteractions();
  initializeFavoritesView();
  initializeCartView();
  initializeOrdersView();
  initializeProfileView();
  initializeSettingsView();

  attachCardDelegation(restaurantGrid);
  attachCardDelegation(mealGrid);

  viewAllRestaurantsBtn?.addEventListener("click", () => {
    appState.showAllRestaurants = !appState.showAllRestaurants;
    renderRestaurants();
    if (appState.showAllRestaurants) {
      document
        .getElementById("restaurants-section")
        ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  });

  viewAllMealsBtn?.addEventListener("click", () => {
    appState.showAllMeals = !appState.showAllMeals;
    renderMeals();
    if (appState.showAllMeals) {
      document
        .getElementById("meals-section")
        ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  });

  const requested = parseHashDestination(window.location.hash);
  const existingUser = getActiveSessionUser();

  if (existingUser) {
    openAuthenticatedApp(requested?.view ? requested : { view: "home" });
  } else if (requested?.view) {
    appState.pendingDestination = requested;
    openAuthScreen("login");
    showToast("Please sign in to view that page.", "info");
  } else if (requested?.authMode) {
    openAuthScreen(requested.authMode);
  } else {
    showWelcomeScreen();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp, { once: true });
} else {
  initializeApp();
}

})();
