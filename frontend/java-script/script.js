// FESEKAA main application controller (Phase 2 — Fetch API & MongoDB-backed) - Start

import {
  applyDocumentDirection,
  t,
  tf,
} from "./i18n/localization.js";
import {
  AUTH_LIMITS,
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
  requestSurpriseMeal,
  updateUserProfile,
} from "./services/authService.js";
import {
  addToCart,
  clearCart,
  fetchCart,
  FIXED_DELIVERY_FEE,
  MAX_ITEM_QTY,
  MIN_ITEM_QTY,
  removeCartItem,
  removeRestaurantFromCart,
  updateCartItemQuantity,
} from "./services/cartService.js";
import {
  fetchFavorites,
  toggleFavorite,
} from "./services/favoriteService.js";
import {
  createMeal,
  deleteMeal,
  fetchMealById,
  fetchMeals,
  updateMeal,
} from "./services/mealService.js";
import {
  clearNotifications,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./services/notificationService.js";
import {
  createOrderFromCart,
  fetchOrderById,
  fetchOrders,
} from "./services/orderService.js";
import {
  createRestaurant,
  deleteRestaurant,
  fetchRestaurantById,
  fetchRestaurants,
  updateRestaurant,
} from "./services/restaurantService.js";
import {
  fetchReviews,
  submitReview,
} from "./services/reviewService.js";
import { runInitialSplash } from "./services/splash.js";
import {
  applyTheme as applyThemeState,
  initializeTheme as initializeThemeControls,
  readPreferenceTheme,
} from "./services/theme.js";
import {
  escapeHTML,
  formatDateTime,
  formatPriceEGP,
  formatShortDate,
  isValidEmail,
  normalizeText,
  prefersReducedMotion,
  splitFullNameParts,
  validateEgyptianPhone,
  validateNumericAddressField,
  validatePersonName,
} from "./utils/helpers.js";
import {
  ALEXANDRIA_NEIGHBORHOODS,
  AVATAR_ASSETS,
  FAQ_ITEMS,
  FEATURED_COLLECTIONS,
  LOCAL_IMAGE_OPTIONS,
  MARKETPLACE_HIGHLIGHTS,
  MEAL_CATEGORIES,
  ORDER_STATUS_SEQUENCE,
  WELCOME_IMAGES,
} from "./utils/uiConfig.js";

// APPLICATION STATE

const ALL_APP_VIEWS = [
  "home",
  "favorites",
  "cart",
  "checkout",
  "orders",
  "profile",
  "settings",
  "manage",
];

const HOME_SECTION_IDS = [
  "hero-section",
  "about-section",
  "highlights-section",
  "faq-section",
  "testimonials-section",
  "neighborhoods-section",
  "surprise-section",
  "search-section",
  "categories-section",
  "restaurants-section",
  "meals-section",
];

const SORT_MODES = [
  { key: "featured", labelKey: "sortCurated" },
  { key: "name-asc", labelKey: "sortNameAsc" },
  { key: "name-desc", labelKey: "sortNameDesc" },
  { key: "price-asc", labelKey: "sortPriceAsc" },
  { key: "price-desc", labelKey: "sortPriceDesc" },
];

const MAX_SURPRISE_ATTEMPTS = 3;

const appState = {
  language: "en",
  currentUser: null,
  currentView: "home",
  previousBrowsingView: "home",
  pendingDestination: null,
  authMode: "signup",
  authTouched: new Set(),
  authSubmitAttempted: false,
  isAuthSubmitting: false,
  isOrderSubmitting: false,
  notificationSoundEnabled: true,

  // Server-backed catalog state
  allRestaurants: [],
  restaurants: [],
  meals: [],
  reviews: [],
  availableCategories: new Set(["All"]),
  isLoadingCatalog: false,
  catalogError: "",

  // Server-backed user state
  cart: {
    items: [],
    groups: [],
    totals: {
      groupCount: 0,
      itemsSubtotal: 0,
      deliveryFee: 0,
      finalTotal: 0,
      totalItemCount: 0,
    },
  },
  favorites: { restaurants: [], meals: [], items: [] },
  orders: [],
  notifications: [],

  // Discovery state
  search: "",
  category: "All",
  showAllRestaurants: false,
  showAllMeals: false,
  sortModeIndex: 0,
  favoritesTab: "all",

  // Manage CRUD state
  manageTab: "restaurants",
  manageFilter: "",
  editingRestaurantId: null,
  editingMealId: null,
  manageMealsCache: [],

  // Surprise Me (server-backed)
  surpriseAttempts: 0,
  surpriseMeal: null,

  // Welcome rotation state
  welcomeHeroIndex: 0,
  welcomeVisitImageSelected: false,

  // Interaction & UI timers
  hasUserInteracted: false,
  lastFocusedElement: null,
  activeOrderTimers: [],
  scheduledOrderSteps: new Set(),
  searchDebounceTimer: null,
};

// LOCALIZATION & ORDER ICON HELPERS

const LEGACY_ORDER_STATUS_MAP = {
  "In Progress": "Preparing",
  Completed: "Delivered",
};

function normalizeOrderStatusKey(statusKey) {
  return LEGACY_ORDER_STATUS_MAP[statusKey] || statusKey;
}

function getOrderStageIconSVG(iconKey) {
  switch (iconKey) {
    case "placed":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1.5"/><path d="m9 14 2 2 4-4"/></svg>';
    case "preparing":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0"/><circle cx="12" cy="8.5" r="1.25"/><path d="M4 20h16"/></svg>';
    case "ontheway":
      return '<svg class="order-stage-directional-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 17h4V5H3v12h3"/><path d="M14 8h4l3 3v6h-2"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg>';
    case "delivered":
    default:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg>';
  }
}

function tr(key, fallback = "") {
  return t(key, fallback, appState.language);
}

function trf(key, vars = {}, fallback = "") {
  return tf(key, vars, appState.language, fallback);
}

function money(amount) {
  return formatPriceEGP(amount, appState.language);
}

function getOrderStatusMeta(statusKey) {
  const normalizedKey = normalizeOrderStatusKey(statusKey);
  const step =
    ORDER_STATUS_SEQUENCE.find((s) => s.key === normalizedKey) ||
    ORDER_STATUS_SEQUENCE[0];
  return {
    ...step,
    displayLabel: step.label,
    displayMessage: step.message,
  };
}

function getLocalizedAddressNumberError(code) {
  const map = {
    required: "valBuildingRequired",
    digits_only: "valAddressDigitsOnly",
    invalid_number: "valAddressInvalidNumber",
    too_long: "valAddressTooLong",
  };
  return tr(map[code] || "valAddressInvalidNumber");
}

function getLocalizedNameError(code, role = "firstName") {
  const map = {
    required: role === "lastName" ? "valLastNameRequired" : "valFirstNameRequired",
    min_length: role === "lastName" ? "valLastNameMin" : "valFirstNameMin",
    max_length: "valNameMax",
    invalid_chars: "valNameInvalid",
  };
  return tr(map[code] || "valNameInvalid", "Please enter a valid name.");
}

function getLocalizedPhoneError(code) {
  const map = {
    required: "valPhoneRequired",
    incomplete: "valPhoneIncomplete",
    too_long: "valPhoneTooLong",
  };
  return tr(
    map[code] || "valPhoneInvalid",
    "Enter a valid Egyptian mobile number.",
  );
}

// DOM REFERENCES

const welcomeScreen = document.getElementById("welcome-screen");
const authScreen = document.getElementById("auth-screen");
const appRoot = document.getElementById("app");
const welcomeImage = document.getElementById("welcome-food-image");
const welcomeSupportImgs = [
  document.getElementById("welcome-support-1"),
  document.getElementById("welcome-support-2"),
  document.getElementById("welcome-support-3"),
];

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
const authEmailLabel = document.getElementById("auth-email-label");
const authPasswordLabel = document.getElementById("auth-password-label");

const authFields = {
  nameGrid: document.getElementById("auth-name-grid"),
  firstNameWrap: document.getElementById("auth-first-name-field"),
  firstNameInput: document.getElementById("auth-first-name"),
  firstNameError: document.getElementById("auth-first-name-error"),
  lastNameWrap: document.getElementById("auth-last-name-field"),
  lastNameInput: document.getElementById("auth-last-name"),
  lastNameError: document.getElementById("auth-last-name-error"),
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
  signupPrefsPicker: document.getElementById("signup-preferences-picker"),
  loginAppearancePicker: document.getElementById("login-appearance-picker"),
  loginOptions: document.getElementById("login-options"),
};

const passwordToggleBtn = document.getElementById("password-toggle");
const confirmPasswordToggleBtn = document.getElementById("confirm-password-toggle");

const themeButtons = document.querySelectorAll(".theme-toggle");
const mainNav = document.getElementById("main-nav");
const navFavoritesBtn = document.getElementById("nav-favorites");
const navOrdersBtn = document.getElementById("nav-orders");
const navFavCount = document.getElementById("nav-favorites-count");
const navOrdersCount = document.getElementById("nav-orders-count");

const mobileBottomNav = document.getElementById("mobile-bottom-nav");
const bottomFavCount = document.getElementById("bottom-favorites-count");
const bottomOrdersCount = document.getElementById("bottom-orders-count");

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
const dropdownManageBtn = document.getElementById("dropdown-manage-btn");
const dropdownSignoutBtn = document.getElementById("dropdown-signout-btn");

const homeView = document.getElementById("home-top");
const favoritesView = document.getElementById("favorites-view");
const cartView = document.getElementById("cart-view");
const checkoutView = document.getElementById("checkout-view");
const ordersView = document.getElementById("orders-view");
const profileView = document.getElementById("profile-view");
const settingsView = document.getElementById("settings-view");
const manageView = document.getElementById("manage-view");

const favoritesContent = document.getElementById("favorites-content");
const cartContent = document.getElementById("cart-content");
const checkoutContent = document.getElementById("checkout-content");
const ordersContent = document.getElementById("orders-content");
const profileContent = document.getElementById("profile-content");
const settingsContent = document.getElementById("settings-content");
const manageContent = document.getElementById("manage-content");

const collectionsGrid = document.getElementById("collections-grid");
const highlightsGrid = document.getElementById("highlights-grid");
const neighborhoodChipsEl = document.getElementById("neighborhood-chips");
const faqAccordionEl = document.getElementById("faq-accordion");
const faqViewAllBtn = document.getElementById("faq-view-all-btn");

const testimonialsCarouselEl = document.getElementById("testimonials-carousel");
const testimonialsTrackEl = document.getElementById("testimonials-track");
const testimonialsDotsEl = document.getElementById("testimonials-dots");
const testimonialsPrevBtn = document.getElementById("testimonials-prev");
const testimonialsNextBtn = document.getElementById("testimonials-next");
const testimonialsStatusEl = document.getElementById("testimonials-status");

// Review Form DOM
const reviewForm = document.getElementById("review-form");
const revNameInput = document.getElementById("rev-name");
const revNameError = document.getElementById("rev-name-error");
const revRestaurantSelect = document.getElementById("rev-restaurant");
const revRestaurantError = document.getElementById("rev-restaurant-error");
const revRoleInput = document.getElementById("rev-role");
const revRatingSelect = document.getElementById("rev-rating");
const revTextInput = document.getElementById("rev-text");
const revTextError = document.getElementById("rev-text-error");
const reviewFormError = document.getElementById("review-form-error");
const reviewSubmitBtn = document.getElementById("review-submit-btn");
const reviewsTotalPill = document.getElementById("reviews-total-pill");
const communityReviewsSection = document.getElementById("community-reviews-section");
const communityReviewsListEl = document.getElementById("community-reviews-list");
const communityReviewsCountEl = document.getElementById("community-reviews-count");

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
const openManageShortcutBtn = document.getElementById("open-manage-shortcut");

// Surprise Me DOM
const surpriseBtn = document.getElementById("surprise-btn");
const surpriseAttemptsText = document.getElementById("surprise-attempts");
const surpriseIndicators = document.getElementById("vault-attempt-indicators");
const surpriseResult = document.getElementById("surprise-result");
const surpriseResultContent = document.getElementById("surprise-result-content");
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

const orderConfirmOverlay = document.getElementById("order-confirmation-overlay");
const orderConfirmSummary = document.getElementById("order-confirm-summary");
const orderConfirmViewOrdersBtn = document.getElementById("order-confirm-view-orders");
const orderConfirmCloseBtn = document.getElementById("order-confirm-close");

const toastEl = document.getElementById("toast");
const toastStackEl = document.getElementById("toast-stack");

// DATA NORMALIZATION HELPERS (MongoDB API -> UI Shape)

function normalizeRestaurant(rest) {
  if (!rest) return null;
  const id = String(rest.id || rest._id || "");
  return {
    ...rest,
    id,
    type: rest.type || rest.cuisine || "Restaurant",
    cuisine: rest.cuisine || rest.type || "Restaurant",
    area: rest.area || "Alexandria",
    logo: rest.logo || "./images/3m_samir.jfif",
    orderable: Boolean(rest.orderable),
    menuStatus: rest.menuStatus || "verified",
    rating: Number(rest.rating) || 4.5,
    deliveryFee: Number.isFinite(Number(rest.deliveryFee)) ? Number(rest.deliveryFee) : FIXED_DELIVERY_FEE,
    deliveryTime: rest.deliveryTime || "30-45 mins",
  };
}

function normalizeMealOffer(meal) {
  if (!meal) return null;
  const id = String(meal.id || meal._id || "");
  const rest = meal.restaurant && typeof meal.restaurant === "object"
    ? normalizeRestaurant(meal.restaurant)
    : appState.allRestaurants.find((r) => r.id === String(meal.restaurant || "")) || null;
  const categories = Array.isArray(meal.categories) && meal.categories.length
    ? meal.categories
    : meal.category
      ? [meal.category]
      : ["Other"];
  const restaurantOrderable = Boolean(rest?.orderable);
  const available = Boolean(meal.available);

  return {
    ...meal,
    id,
    offerId: id,
    mealId: id,
    mealName: meal.name,
    mealImage: meal.image || "./images/classic_beef_burger.avif",
    mealDescription: meal.description || "",
    categories,
    displayCategories: categories,
    category: meal.category || categories[0],
    price: Number(meal.price) || 0,
    restaurantId: rest?.id || String(meal.restaurant || ""),
    restaurantName: rest?.name || "Restaurant",
    restaurantArea: rest?.area || "Alexandria",
    restaurantLogo: rest?.logo || "./images/3m_samir.jfif",
    restaurantOrderable,
    available,
    isOrderable: Boolean(restaurantOrderable && available),
    restaurant: rest,
  };
}

function getRestaurantById(id) {
  return appState.allRestaurants.find((r) => r.id === String(id)) || null;
}

function isFavoriteItem(type, id) {
  const target = String(id || "");
  if (!target) return false;
  return type === "restaurant"
    ? appState.favorites.restaurants.includes(target)
    : appState.favorites.meals.includes(target);
}

// SERVER DATA LOADING (Fetch API)

async function loadCatalogFromServer({ syncFilters = false } = {}) {
  appState.isLoadingCatalog = true;
  appState.catalogError = "";

  if (syncFilters && restaurantGrid && mealGrid) {
    renderDiscoveryLoadingState();
  }

  const sortKey = SORT_MODES[appState.sortModeIndex]?.key || "featured";
  const restSort =
    sortKey === "name-asc" || sortKey === "name-desc" ? sortKey : "featured";

  const [allRestRes, restRes, mealRes] = await Promise.all([
    appState.allRestaurants.length && syncFilters
      ? Promise.resolve({ ok: true, restaurants: appState.allRestaurants })
      : fetchRestaurants(),
    fetchRestaurants({
      search: appState.search,
      category: appState.category,
      sort: restSort,
    }),
    fetchMeals({
      search: appState.search,
      category: appState.category,
      sort: sortKey,
    }),
  ]);

  appState.isLoadingCatalog = false;

  if (!restRes.ok || !mealRes.ok) {
    appState.catalogError =
      restRes.message || mealRes.message || "Could not load catalog from server.";
    showToast(appState.catalogError, "error");
    renderRestaurants();
    renderMeals();
    return;
  }

  if (allRestRes.ok && Array.isArray(allRestRes.restaurants)) {
    appState.allRestaurants = allRestRes.restaurants.map(normalizeRestaurant);
    populateReviewRestaurantOptions();
    updatePartnerCountBadges();
  }

  appState.restaurants = (restRes.restaurants || []).map(normalizeRestaurant);
  appState.meals = (mealRes.meals || []).map(normalizeMealOffer);

  // Compute populated categories across unfiltered or current meals
  if (!syncFilters || appState.availableCategories.size <= 1) {
    const cats = new Set(["All"]);
    appState.meals.forEach((m) => {
      m.categories.forEach((c) => cats.add(c));
    });
    appState.availableCategories = cats;
  }

  renderCategories();
  renderRestaurants();
  renderMeals();
  updateSearchResultsInfo();
}

function updatePartnerCountBadges() {
  const count = appState.allRestaurants.length;
  if (!count) return;
  const aboutNum = document.querySelector(".about-frame-number");
  if (aboutNum) aboutNum.textContent = String(count);
  const pillarCount = document.querySelector(".welcome-pillars strong");
  if (pillarCount) pillarCount.textContent = String(count);
}

function isTeamPortraitTestimonial(review) {
  if (!review) return false;
  const img = String(review.reviewerImage || review.image || "").trim().toLowerCase();
  if (!img || img.includes("avatar_male") || img.includes("avatar_female")) {
    return false;
  }
  if (review.slug && !String(review.slug).startsWith("client-")) {
    return false;
  }
  return Boolean(review.slug && String(review.slug).startsWith("client-"));
}

function getReviewerInitials(name) {
  const parts = String(name || "A")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function renderCommunityReviewsList() {
  if (!communityReviewsSection || !communityReviewsListEl) return;
  const visitorReviews = appState.reviews.filter((r) => !isTeamPortraitTestimonial(r));
  communityReviewsSection.hidden = visitorReviews.length === 0;
  if (communityReviewsCountEl) {
    communityReviewsCountEl.textContent = `${visitorReviews.length} ${visitorReviews.length === 1 ? "review" : "reviews"}`;
  }
  if (!visitorReviews.length) {
    communityReviewsListEl.innerHTML = "";
    return;
  }

  communityReviewsListEl.innerHTML = visitorReviews
    .map((rev) => {
      const name = rev.reviewerName || "Alexandria Diner";
      const role = rev.reviewerRole || "Alexandria Diner";
      const restName =
        rev.restaurant && typeof rev.restaurant === "object" ? rev.restaurant.name : "";
      const rating = Math.max(1, Math.min(5, Number(rev.rating) || 5));
      const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
      return `
        <article class="community-review-card">
          <div class="community-review-top">
            <span class="community-review-initials" aria-hidden="true">${escapeHTML(getReviewerInitials(name))}</span>
            <div class="community-review-meta">
              <strong>${escapeHTML(name)}</strong>
              <span>${escapeHTML(role)}${restName ? ` · ${escapeHTML(restName)}` : ""}</span>
            </div>
          </div>
          <div class="community-review-stars" aria-label="${rating} out of 5 stars">${stars}</div>
          <p class="community-review-quote">${escapeHTML(rev.reviewText || "")}</p>
        </article>
      `;
    })
    .join("");
}

async function loadReviewsFromServer() {
  const res = await fetchReviews();
  if (!res.ok) {
    showToast(res.message || "Could not load reviews.", "warning");
    return;
  }
  appState.reviews = Array.isArray(res.reviews) ? res.reviews : [];
  if (reviewsTotalPill) {
    reviewsTotalPill.textContent = `${appState.reviews.length} verified reviews`;
  }
  renderTestimonialsCarousel();
  renderCommunityReviewsList();
}

async function loadAuthenticatedUserData() {
  if (!appState.currentUser) return;

  const [cartRes, favRes, ordersRes, notifRes] = await Promise.all([
    fetchCart(),
    fetchFavorites(),
    fetchOrders(),
    fetchNotifications(),
  ]);

  if (cartRes.ok) {
    appState.cart = {
      items: cartRes.items || [],
      groups: cartRes.groups || [],
      totals: cartRes.totals || appState.cart.totals,
    };
  }
  if (favRes.ok) {
    appState.favorites = {
      restaurants: favRes.restaurants || [],
      meals: favRes.meals || [],
      items: favRes.items || [],
    };
  }
  if (ordersRes.ok) {
    appState.orders = ordersRes.orders || [];
  }
  if (notifRes.ok) {
    appState.notifications = notifRes.notifications || [];
  }

  // Hydrate Surprise Me state from user profile in MongoDB
  const surprise = appState.currentUser.surpriseState || {};
  appState.surpriseAttempts = Math.max(0, Math.min(MAX_SURPRISE_ATTEMPTS, Number(surprise.attempts) || 0));
  if (surprise.mealId) {
    const existingMeal = appState.meals.find((m) => m.id === String(surprise.mealId));
    if (existingMeal) {
      appState.surpriseMeal = existingMeal;
    } else {
      const mealDetail = await fetchMealById(String(surprise.mealId));
      if (mealDetail.ok && mealDetail.meal) {
        appState.surpriseMeal = normalizeMealOffer(mealDetail.meal);
      }
    }
  } else {
    appState.surpriseMeal = null;
  }

  // Apply user's saved theme & sound preference from MongoDB
  if (appState.currentUser.preferences) {
    const savedTheme = appState.currentUser.preferences.theme;
    if (savedTheme === "dark" || savedTheme === "light") {
      applyTheme(savedTheme, true, false);
    }
    if (typeof appState.currentUser.preferences.notificationSound === "boolean") {
      appState.notificationSoundEnabled = appState.currentUser.preferences.notificationSound;
    }
  }

  // Prefill review name if empty
  if (revNameInput && !revNameInput.value.trim() && appState.currentUser?.name) {
    revNameInput.value = appState.currentUser.name;
  }

  updateNavBadges();
  renderNotificationsList();
  syncSurpriseSectionUI();
  renderRestaurants();
  renderMeals();

  // Schedule periodic order status sync while active orders exist
  clearOrderTimers();
  const completedKey = ORDER_STATUS_SEQUENCE[ORDER_STATUS_SEQUENCE.length - 1].key;
  appState.orders
    .filter((o) => normalizeOrderStatusKey(o.status) !== completedKey)
    .forEach((o) => scheduleOrderLifecycle(o));
}

// TOAST NOTIFICATIONS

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
    accent: "fa-solid fa-receipt",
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
    <button type="button" class="toast-dismiss" aria-label="${escapeHTML(tr("closeBtn", "Close"))}">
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
      if (activeToastItem === item) activeToastItem = null;
      flushToastQueue();
    }, delay);
  };

  item.querySelector(".toast-dismiss")?.addEventListener("click", dismiss);

  toastStackEl.replaceChildren(item);
  activeToastItem = item;
  window.requestAnimationFrame(() => item.classList.add("show"));
  activeToastTimer = window.setTimeout(dismiss, tone === "accent" ? 3200 : 2100);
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

    while (toastQueue.length >= 3) toastQueue.shift();
    toastQueue.push({ message, tone, title, logoSrc });
    flushToastQueue();
    return;
  }

  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  window.clearTimeout(simpleToastTimer);
  simpleToastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 3400);
}

// I18N & THEME SYNC

function syncStaticTranslations() {
  document.title = "FESEKAA";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    const val = tr(key, el.textContent);
    if (val) el.textContent = val;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (!key) return;
    const val = tr(key, "");
    if (val) el.setAttribute("placeholder", val);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (!key) return;
    const val = tr(key, "");
    if (val) el.setAttribute("aria-label", val);
  });

  if (welcomeImage) {
    welcomeImage.alt = tr("welcomeGalleryAlt", "Curated dish from Alexandria's food scene");
  }
}

function syncSortButtonLabel() {
  if (!sortBtn) return;
  const mode = SORT_MODES[appState.sortModeIndex] || SORT_MODES[0];
  const labelSpan = sortBtn.querySelector("span");
  const icon = sortBtn.querySelector("i");
  if (labelSpan) labelSpan.textContent = tr(mode.labelKey, "Sort");
  if (icon) {
    icon.className =
      mode.key === "name-desc" || mode.key === "price-desc"
        ? "fa-solid fa-arrow-up-wide-short"
        : "fa-solid fa-arrow-down-wide-short";
  }
  sortBtn.setAttribute("aria-pressed", String(appState.sortModeIndex > 0));
}

function applyTheme(theme, persist = true, syncServer = true) {
  applyThemeState(theme, persist, {
    language: appState.language,
    themeButtons,
    onAfterApply: (appliedTheme) => {
      if (syncServer && appState.currentUser) {
        appState.currentUser.preferences = {
          ...(appState.currentUser.preferences || {}),
          theme: appliedTheme,
        };
        updateUserProfile({ preferences: { theme: appliedTheme } });
      }
      if (appState.currentView === "settings") {
        renderSettingsView();
      }
    },
  });
}

function initializeTheme() {
  initializeThemeControls({
    themeButtons,
    getLanguage: () => appState.language,
    onAfterApply: (appliedTheme, wasPersisted) => {
      if (wasPersisted && appState.currentUser) {
        appState.currentUser.preferences = {
          ...(appState.currentUser.preferences || {}),
          theme: appliedTheme,
        };
        updateUserProfile({ preferences: { theme: appliedTheme } });
      }
      if (appState.currentView === "settings") {
        renderSettingsView();
      }
    },
  });
}

// IN-APP NOTIFICATION SOUND

let sharedAudioContext = null;

function playNotificationChime(forcePreview = false) {
  if (!forcePreview && !appState.notificationSoundEnabled) return false;
  if (!appState.hasUserInteracted && !forcePreview) return false;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;

  try {
    if (!sharedAudioContext) sharedAudioContext = new AudioCtx();
    if (sharedAudioContext.state === "suspended") {
      sharedAudioContext.resume().catch(() => {});
      if (!forcePreview && sharedAudioContext.state === "suspended") return false;
    }

    const now = sharedAudioContext.currentTime;
    const playNote = (freq, startOffset, duration) => {
      const osc = sharedAudioContext.createOscillator();
      const gain = sharedAudioContext.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.055, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(sharedAudioContext.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playNote(587.33, 0, 0.14);
    playNote(880, 0.1, 0.22);
    return true;
  } catch {
    return false;
  }
}

// WELCOME GALLERY

function revealWelcomeImageWhenReady() {
  if (!welcomeImage) return;
  if (welcomeImage.complete && welcomeImage.naturalWidth > 0) {
    welcomeImage.classList.add("is-loaded");
    return;
  }
  welcomeImage.classList.remove("is-loaded");
  welcomeImage.addEventListener("load", () => welcomeImage.classList.add("is-loaded"), {
    once: true,
  });
}

function populateSupportingWelcomeImages(heroIndex) {
  const others = WELCOME_IMAGES.filter((_, idx) => idx !== heroIndex);
  welcomeSupportImgs.forEach((imgEl, idx) => {
    if (!imgEl || !others[idx]) return;
    imgEl.src = others[idx];
  });
}

function setWelcomeImage(forceRotate = false) {
  if (!welcomeImage || !WELCOME_IMAGES.length) return;
  if (appState.welcomeVisitImageSelected && !forceRotate) {
    populateSupportingWelcomeImages(appState.welcomeHeroIndex);
    revealWelcomeImageWhenReady();
    return;
  }

  const nextIndex = forceRotate
    ? (appState.welcomeHeroIndex + 1) % WELCOME_IMAGES.length
    : Math.floor(Math.random() * WELCOME_IMAGES.length);

  appState.welcomeHeroIndex = nextIndex;
  welcomeImage.classList.remove("is-loaded");
  welcomeImage.src = WELCOME_IMAGES[nextIndex];
  populateSupportingWelcomeImages(nextIndex);
  appState.welcomeVisitImageSelected = true;
  revealWelcomeImageWhenReady();
}

// ACCESS CONTROL & ROUTING

function parseHashDestination(hash) {
  const clean = String(hash || "").replace(/^#/, "").trim();
  if (!clean || clean === "welcome") return null;
  if (clean === "signup" || clean === "login") return { authMode: clean };
  if (clean.startsWith("restaurant/")) {
    return { view: "home", restaurantId: clean.slice("restaurant/".length) };
  }
  if (clean.startsWith("meal/")) {
    return { view: "home", mealId: clean.slice("meal/".length) };
  }
  if (ALL_APP_VIEWS.includes(clean)) return { view: clean };
  if (HOME_SECTION_IDS.includes(clean)) return { view: "home", sectionId: clean };
  return null;
}

function updateGuestAuthChrome() {
  const isAuthed = Boolean(appState.currentUser);
  const isAdmin = appState.currentUser?.role === "admin";
  if (profileMenuWrap) profileMenuWrap.hidden = !isAuthed;
  if (notificationsMenuWrap) notificationsMenuWrap.hidden = !isAuthed;
  if (mobileSignoutBtn) mobileSignoutBtn.hidden = !isAuthed;
  document.querySelectorAll('[data-admin-only="true"]').forEach((el) => {
    el.hidden = !isAdmin;
  });
}

function getAuthPromptMessage(destination) {
  if (destination?.sectionId === "restaurants-section") {
    return tr("guestExploreRestaurantsPrompt");
  }
  if (destination?.sectionId === "meals-section") {
    return tr("guestBrowseMealsPrompt");
  }
  return tr("guestGateToast", "Please sign in first.");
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

function showWelcomeScreen() {
  closeProfileDropdown();
  closeNotificationsPanel();
  closeMobileNavDrawer();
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
  closeNotificationsPanel();
  closeMobileNavDrawer();
  setAuthMode(mode);
  welcomeScreen?.classList.add("hidden");
  welcomeScreen?.setAttribute("hidden", "");
  authScreen?.classList.remove("hidden");
  authScreen?.removeAttribute("hidden");
  appRoot?.classList.add("hidden");
  appRoot?.setAttribute("hidden", "");
  updateHashSafely(mode);

  const firstVisibleInput =
    mode === "signup" ? authFields.firstNameInput : authFields.emailInput;
  window.requestAnimationFrame(() => firstVisibleInput?.focus());
}

async function openAuthenticatedApp(destination = null) {
  if (!appState.currentUser) {
    const sessionUser = await fetchCurrentUser();
    if (!sessionUser) {
      const requested = destination || { view: "home" };
      appState.pendingDestination = requested;
      openAuthScreen("login");
      showToast(getAuthPromptMessage(requested), "info");
      return;
    }
    appState.currentUser = sessionUser;
  }

  welcomeScreen?.classList.add("hidden");
  welcomeScreen?.setAttribute("hidden", "");
  authScreen?.classList.add("hidden");
  authScreen?.setAttribute("hidden", "");
  appRoot?.classList.remove("hidden");
  appRoot?.removeAttribute("hidden");

  updateGuestAuthChrome();
  updateHeaderProfileControl();

  const target = destination || appState.pendingDestination || { view: "home" };
  appState.pendingDestination = null;

  await Promise.all([
    loadCatalogFromServer({ syncFilters: false }),
    loadReviewsFromServer(),
    loadAuthenticatedUserData(),
  ]);

  navigateToView(target.view || "home", target.sectionId || null);

  if (target.restaurantId) {
    openRestaurantDetailModal(target.restaurantId);
  } else if (target.mealId) {
    openOfferDetailModal(target.mealId);
  }
}

function handleProtectedNavigationAttempt(destination) {
  if (appState.currentUser) return true;
  appState.pendingDestination = destination || { view: "home" };
  openAuthScreen("login");
  showToast(getAuthPromptMessage(destination), "info");
  return false;
}

window.addEventListener("hashchange", async () => {
  const parsed = parseHashDestination(window.location.hash);
  if (!appState.currentUser) {
    appState.currentUser = await fetchCurrentUser();
  }
  const user = appState.currentUser;

  if (parsed?.authMode) {
    if (!user) openAuthScreen(parsed.authMode);
    else openAuthenticatedApp({ view: "home" });
    return;
  }

  if (parsed?.view) {
    if (!user) {
      appState.pendingDestination = parsed;
      openAuthScreen("login");
      showToast(getAuthPromptMessage(parsed), "info");
      return;
    }
    if (appRoot?.classList.contains("hidden")) {
      openAuthenticatedApp(parsed);
    } else {
      navigateToView(parsed.view, parsed.sectionId || null);
      if (parsed.restaurantId) openRestaurantDetailModal(parsed.restaurantId);
      if (parsed.mealId) openOfferDetailModal(parsed.mealId);
    }
    return;
  }

  if (user) openAuthenticatedApp({ view: "home" });
  else showWelcomeScreen();
});

// FORM VALIDATION HELPERS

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

function isPhoneInputMeaningful(rawVal) {
  const trimmed = String(rawVal || "").trim();
  const compact = trimmed.replace(/[\s\-().]/g, "");
  if (!trimmed) return false;
  if (/[^\d\s\-().+]/.test(trimmed) || trimmed.indexOf("+", 1) !== -1) return true;
  const hasInvalidPrefix =
    compact.length >= 2 &&
    (/^0[^01]/.test(compact) ||
      (compact.length >= 3 && /^01[^0125]/.test(compact)) ||
      /^\+[^2]/.test(compact) ||
      /^\+2[^0]/.test(compact) ||
      (compact.length >= 4 && /^\+20[^1]/.test(compact)));
  return hasInvalidPrefix || trimmed.length >= 11;
}

// AUTHENTICATION UI & VALIDATION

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

  clearFieldError(authFields.firstNameInput, authFields.firstNameError, authFields.firstNameWrap);
  clearFieldError(authFields.lastNameInput, authFields.lastNameError, authFields.lastNameWrap);
  clearFieldError(authFields.emailInput, authFields.emailError, authFields.emailWrap);
  clearFieldError(authFields.phoneInput, authFields.phoneError, authFields.phoneWrap);
  clearFieldError(authFields.passwordInput, authFields.passwordError, authFields.passwordWrap);
  clearFieldError(authFields.confirmInput, authFields.confirmError, authFields.confirmWrap);
  if (authFields.avatarPicker) authFields.avatarPicker.classList.remove("has-error");
  if (authFields.avatarError) {
    authFields.avatarError.textContent = "";
    authFields.avatarError.hidden = true;
  }
}

function applyAuthModeCopy(mode, clearPasswordValues = false) {
  const isSignup = mode === "signup";
  appState.authMode = isSignup ? "signup" : "login";

  const signupControls = [
    { wrap: authFields.firstNameWrap, input: authFields.firstNameInput },
    { wrap: authFields.lastNameWrap, input: authFields.lastNameInput },
    { wrap: authFields.phoneWrap, input: authFields.phoneInput },
    { wrap: authFields.confirmWrap, input: authFields.confirmInput },
  ];

  if (authFields.nameGrid) authFields.nameGrid.hidden = !isSignup;

  signupControls.forEach(({ wrap, input }) => {
    if (wrap) wrap.hidden = !isSignup;
    if (input) {
      input.disabled = !isSignup;
      input.required = isSignup;
    }
  });

  if (authFields.avatarPicker) {
    authFields.avatarPicker.hidden = !isSignup;
    authFields.avatarPicker.querySelectorAll('input[name="avatar"]').forEach((radio) => {
      radio.disabled = !isSignup;
    });
  }

  if (authFields.signupPrefsPicker) {
    authFields.signupPrefsPicker.hidden = !isSignup;
    authFields.signupPrefsPicker.querySelectorAll("input").forEach((radio) => {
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

  if (authFields.loginOptions) authFields.loginOptions.hidden = isSignup;
  if (authFields.firstNameInput) authFields.firstNameInput.placeholder = tr("signupFirstNamePlaceholder");
  if (authFields.lastNameInput) authFields.lastNameInput.placeholder = tr("signupLastNamePlaceholder");
  if (authEmailLabel) {
    authEmailLabel.textContent = isSignup
      ? tr("signupEmailLabel", "Email Address")
      : tr("loginEmailLabel", "Email Address");
  }
  if (authFields.emailInput) {
    authFields.emailInput.placeholder = isSignup
      ? tr("signupEmailPlaceholder")
      : tr("loginEmailPlaceholder");
  }
  if (authFields.phoneInput) authFields.phoneInput.placeholder = tr("signupPhonePlaceholder");
  if (authPasswordLabel) {
    authPasswordLabel.textContent = isSignup
      ? tr("signupPasswordLabel", "Password")
      : tr("loginPasswordLabel", "Password");
  }
  if (authFields.passwordInput) {
    authFields.passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
    authFields.passwordInput.placeholder = isSignup
      ? tr("signupPasswordPlaceholder")
      : tr("loginPasswordPlaceholder");
  }
  if (authFields.confirmInput) authFields.confirmInput.placeholder = tr("signupConfirmPlaceholder");
  if (authEyebrow) authEyebrow.textContent = isSignup ? tr("signupEyebrow") : tr("loginEyebrow");
  if (authTitle) authTitle.textContent = isSignup ? tr("signupTitle") : tr("loginTitle");
  if (authSubtitle) authSubtitle.textContent = isSignup ? tr("signupSubtitle") : tr("loginSubtitle");
  if (authSubmitBtn && !appState.isAuthSubmitting) {
    const label = isSignup ? tr("signupSubmit") : tr("loginSubmit");
    authSubmitBtn.innerHTML = `${escapeHTML(label)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>`;
  }
  if (authSwitchText) {
    const prompt = isSignup ? tr("signupSwitchPrompt") : tr("loginSwitchPrompt");
    const action = isSignup ? tr("signupSwitchAction") : tr("loginSwitchAction");
    authSwitchText.innerHTML = `${escapeHTML(prompt)} <button type="button" id="auth-switch-button">${escapeHTML(action)}</button>`;
  }

  if (clearPasswordValues) {
    if (authFields.passwordInput) authFields.passwordInput.value = "";
    if (authFields.confirmInput) authFields.confirmInput.value = "";
  }
}

function setAuthMode(mode) {
  resetAuthValidationState();
  applyAuthModeCopy(mode, true);
  updateAuthSubmitState();
}

function getAuthFieldValidation(fieldName) {
  const isSignup = appState.authMode === "signup";
  if (fieldName === "firstName" && isSignup) {
    const check = validatePersonName(authFields.firstNameInput?.value || "");
    return check.valid
      ? { valid: true, message: "" }
      : { valid: false, message: getLocalizedNameError(check.code, "firstName") };
  }
  if (fieldName === "lastName" && isSignup) {
    const check = validatePersonName(authFields.lastNameInput?.value || "");
    return check.valid
      ? { valid: true, message: "" }
      : { valid: false, message: getLocalizedNameError(check.code, "lastName") };
  }
  if (fieldName === "email") {
    const val = String(authFields.emailInput?.value || "").trim();
    if (!val) return { valid: false, message: tr("valEmailRequired") };
    if (!isValidEmail(val)) return { valid: false, message: tr("valEmailInvalid") };
    return { valid: true, message: "" };
  }
  if (fieldName === "phone" && isSignup) {
    const check = validateEgyptianPhone(authFields.phoneInput?.value || "");
    return check.valid
      ? { valid: true, message: "" }
      : { valid: false, message: getLocalizedPhoneError(check.code) };
  }
  if (fieldName === "password") {
    const val = String(authFields.passwordInput?.value || "");
    if (!val) {
      return {
        valid: false,
        message: isSignup ? tr("valPasswordRequired") : tr("valLoginPasswordRequired"),
      };
    }
    if (isSignup && val.length < AUTH_LIMITS.MIN_PASSWORD_LENGTH) {
      return { valid: false, message: tr("valPasswordMin") };
    }
    return { valid: true, message: "" };
  }
  if (fieldName === "confirmPassword" && isSignup) {
    const passVal = String(authFields.passwordInput?.value || "");
    const confirmVal = String(authFields.confirmInput?.value || "");
    if (!confirmVal) return { valid: false, message: tr("valConfirmRequired") };
    if (confirmVal !== passVal) return { valid: false, message: tr("valConfirmMismatch") };
    return { valid: true, message: "" };
  }
  if (fieldName === "avatar" && isSignup) {
    const selected = authForm?.querySelector('input[name="avatar"]:checked');
    return selected
      ? { valid: true, message: "" }
      : { valid: false, message: tr("valAvatarRequired") };
  }
  return { valid: true, message: "" };
}

function updateAuthSubmitState() {
  if (!authSubmitBtn || appState.isAuthSubmitting) return;
  // Keep button enabled and accessible unless actively submitting so validation highlights clearly
  authSubmitBtn.disabled = false;
  authSubmitBtn.removeAttribute("aria-disabled");
}

function validateAuthField(fieldName, forceShow = false) {
  const isSignup = appState.authMode === "signup";
  if (
    !isSignup &&
    ["firstName", "lastName", "phone", "confirmPassword", "avatar"].includes(fieldName)
  ) {
    return true;
  }

  const refMap = {
    firstName: [authFields.firstNameInput, authFields.firstNameError, authFields.firstNameWrap],
    lastName: [authFields.lastNameInput, authFields.lastNameError, authFields.lastNameWrap],
    email: [authFields.emailInput, authFields.emailError, authFields.emailWrap],
    phone: [authFields.phoneInput, authFields.phoneError, authFields.phoneWrap],
    password: [authFields.passwordInput, authFields.passwordError, authFields.passwordWrap],
    confirmPassword: [authFields.confirmInput, authFields.confirmError, authFields.confirmWrap],
  };

  const result = getAuthFieldValidation(fieldName);
  const shouldShow =
    forceShow || appState.authSubmitAttempted || appState.authTouched.has(fieldName);

  if (fieldName === "avatar") {
    if (!shouldShow) return true;
    if (!result.valid) {
      authFields.avatarPicker?.classList.add("has-error");
      if (authFields.avatarError) {
        authFields.avatarError.textContent = result.message;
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

  const [inputEl, errorEl, wrapEl] = refMap[fieldName] || [];
  if (!shouldShow) {
    if (result.valid) {
      appState.authTouched.add(fieldName);
      setFieldValid(inputEl, errorEl, wrapEl);
    } else {
      clearFieldError(inputEl, errorEl, wrapEl);
    }
    return result.valid;
  }

  if (!result.valid) {
    setFieldError(inputEl, errorEl, wrapEl, result.message);
    return false;
  }
  setFieldValid(inputEl, errorEl, wrapEl);
  return true;
}

function bindPasswordToggle(buttonEl, inputEl, kind) {
  buttonEl?.addEventListener("click", () => {
    if (!inputEl) return;
    const isPassword = inputEl.type === "password";
    inputEl.type = isPassword ? "text" : "password";
    const icon = buttonEl.querySelector("i");
    if (icon) {
      icon.className = isPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
    }
    buttonEl.setAttribute("aria-pressed", String(isPassword));
    const ariaKey =
      kind === "confirm"
        ? isPassword
          ? "hideConfirmPassword"
          : "showConfirmPassword"
        : isPassword
          ? "hidePassword"
          : "showPassword";
    buttonEl.setAttribute("aria-label", tr(ariaKey));
  });
}

function initializeAuthHandlers() {
  createAccountBtn?.addEventListener("click", () => {
    appState.pendingDestination = null;
    openAuthScreen("signup");
  });
  signInBtn?.addEventListener("click", () => {
    appState.pendingDestination = null;
    openAuthScreen("login");
  });

  authBackBtn?.addEventListener("click", () => {
    appState.pendingDestination = null;
    if (appState.currentUser) openAuthenticatedApp({ view: "home" });
    else showWelcomeScreen();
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
  bindPasswordToggle(confirmPasswordToggleBtn, authFields.confirmInput, "confirm");

  const fieldBindings = [
    ["firstName", authFields.firstNameInput],
    ["lastName", authFields.lastNameInput],
    ["email", authFields.emailInput],
    ["phone", authFields.phoneInput],
    ["password", authFields.passwordInput],
    ["confirmPassword", authFields.confirmInput],
  ];

  fieldBindings.forEach(([key, input]) => {
    if (!input) return;
    input.addEventListener("blur", () => {
      if (
        String(input.value || "").trim().length > 0 ||
        appState.authTouched.has(key) ||
        appState.authSubmitAttempted
      ) {
        appState.authTouched.add(key);
        validateAuthField(key);
        updateAuthSubmitState();
      }
    });
    input.addEventListener("input", () => {
      setFormAlert("");
      const rawVal = String(input.value || "");
      const trimmedVal = rawVal.trim();

      if (
        (key === "phone" && isPhoneInputMeaningful(rawVal)) ||
        ((key === "firstName" || key === "lastName") && trimmedVal.length >= 2) ||
        (key === "email" && trimmedVal.length >= 4 && trimmedVal.includes("@")) ||
        (key === "password" && rawVal.length >= 3) ||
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

  authFields.avatarPicker?.querySelectorAll('input[name="avatar"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      appState.authTouched.add("avatar");
      validateAuthField("avatar");
      updateAuthSubmitState();
    });
  });

  document
    .querySelectorAll('input[name="loginAppearance"], input[name="signupAppearance"]')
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
      ? ["firstName", "lastName", "email", "phone", "password", "confirmPassword", "avatar"]
      : ["email", "password"];

    const results = fieldsToCheck.map((key) => ({
      key,
      valid: validateAuthField(key, true),
    }));

    const firstInvalid = results.find((item) => !item.valid);
    if (firstInvalid) {
      updateAuthSubmitState();
      const firstErrMsg = getAuthFieldValidation(firstInvalid.key)?.message;
      if (firstErrMsg) setFormAlert(firstErrMsg);
      const focusTargetMap = {
        firstName: authFields.firstNameInput,
        lastName: authFields.lastNameInput,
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
      const busyText = isSignup ? tr("signupSubmitting") : tr("loginSubmitting");
      authSubmitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> ${escapeHTML(busyText)}`;
    }

    try {
      if (isSignup) {
        const selectedAvatar =
          authForm.querySelector('input[name="avatar"]:checked')?.value || "";
        const chosenTheme =
          authForm.querySelector('input[name="signupAppearance"]:checked')?.value ||
          readPreferenceTheme();

        const res = await registerAccount({
          firstName: authFields.firstNameInput?.value,
          lastName: authFields.lastNameInput?.value,
          email: authFields.emailInput?.value,
          phone: authFields.phoneInput?.value,
          password: authFields.passwordInput?.value,
          confirmPassword: authFields.confirmInput?.value,
          avatar: selectedAvatar,
          preferences: { theme: chosenTheme, notificationSound: true },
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

        appState.currentUser = res.user;
        applyTheme(chosenTheme, true, false);
        if (authFields.passwordInput) authFields.passwordInput.value = "";
        if (authFields.confirmInput) authFields.confirmInput.value = "";
        authForm.reset();

        await openAuthenticatedApp();
        showToast(
          trf("toastAccountCreated", { name: res.user.firstName || res.user.name }),
          "success",
        );
      } else {
        const res = await loginAccount({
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

        appState.currentUser = res.user;
        if (authFields.passwordInput) authFields.passwordInput.value = "";
        authForm.reset();

        await openAuthenticatedApp();
        showToast(
          trf("toastSignedIn", { name: res.user.firstName || res.user.name }),
          "success",
        );
      }
    } finally {
      appState.isAuthSubmitting = false;
      if (authSubmitBtn) {
        const doneText =
          appState.authMode === "signup" ? tr("signupSubmit") : tr("loginSubmit");
        authSubmitBtn.innerHTML = `${escapeHTML(doneText)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>`;
      }
      updateAuthSubmitState();
    }
  });
}

// PROFILE DROPDOWN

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
  if (profileDropdown.hidden) openProfileDropdown();
  else closeProfileDropdown();
}

function updateHeaderProfileControl() {
  const user = appState.currentUser;
  const avatar = user && AVATAR_ASSETS[user.avatar] ? AVATAR_ASSETS[user.avatar] : null;

  if (headerAvatarSlot) {
    headerAvatarSlot.innerHTML = '<i class="fa-regular fa-user" aria-hidden="true"></i>';
  }
  if (profileShortcutBtn) {
    profileShortcutBtn.setAttribute(
      "aria-label",
      user ? `${user.name}` : tr("navAccountMenu", "Open account menu"),
    );
  }
  if (dropdownUserAvatar && avatar) {
    dropdownUserAvatar.src = avatar.src;
    dropdownUserAvatar.alt = avatar.alt;
  }
  if (dropdownUserName) dropdownUserName.textContent = user?.name || "";
  if (dropdownUserEmail) dropdownUserEmail.textContent = user?.email || "";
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

  dropdownManageBtn?.addEventListener("click", () => {
    closeProfileDropdown();
    navigateToView("manage");
  });

  dropdownSignoutBtn?.addEventListener("click", () => {
    closeProfileDropdown();
    openSignOutDialog();
  });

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
    if (!profileMenuWrap?.contains(event.target)) closeProfileDropdown();
  });
}

// ORDER LIFECYCLE SYNC & NAV BADGES

function clearOrderTimers() {
  appState.activeOrderTimers.forEach((timerId) => window.clearTimeout(timerId));
  appState.activeOrderTimers = [];
  appState.scheduledOrderSteps.clear();
}

async function syncOrdersAndNotificationsFromServer() {
  if (!appState.currentUser) return;
  const prevIds = new Set(appState.notifications.map((n) => n.id));
  const [ordersRes, notifRes] = await Promise.all([fetchOrders(), fetchNotifications()]);
  if (ordersRes.ok) {
    appState.orders = ordersRes.orders || [];
  }
  if (notifRes.ok) {
    const nextNotifs = notifRes.notifications || [];
    const newlyArrived = nextNotifs.filter((n) => !prevIds.has(n.id));
    appState.notifications = nextNotifs;
    newlyArrived.forEach((n) => {
      showToast(n.message, n.tone || "info", n.title, n.restaurantLogo || "");
      playNotificationChime(false);
    });
  }
  updateNavBadges();
  if (notificationsPanel && !notificationsPanel.hidden) renderNotificationsList();
  if (appState.currentView === "orders") renderOrdersView();
}

function scheduleOrderLifecycle(order) {
  const userId = appState.currentUser?.id;
  const orderId = String(order?.id || order?._id || "");
  if (!userId || !orderId) return;

  const createdMs = new Date(order.createdAt).getTime();
  if (!Number.isFinite(createdMs)) return;

  const currentStatus = normalizeOrderStatusKey(order.status);
  const currentIdx = Math.max(
    0,
    ORDER_STATUS_SEQUENCE.findIndex((s) => s.key === currentStatus),
  );

  ORDER_STATUS_SEQUENCE.forEach((step, idx) => {
    if (idx <= currentIdx) return;
    const scheduleKey = `${orderId}:${step.key}`;
    if (appState.scheduledOrderSteps.has(scheduleKey)) return;
    appState.scheduledOrderSteps.add(scheduleKey);

    const remainingForStep = Math.max(0, createdMs + step.delayMs - Date.now());
    const timerId = window.setTimeout(() => {
      appState.scheduledOrderSteps.delete(scheduleKey);
      if (!appState.currentUser || appState.currentUser.id !== userId) return;
      syncOrdersAndNotificationsFromServer();
    }, remainingForStep + 180);
    appState.activeOrderTimers.push(timerId);
  });
}

function updateNavBadges() {
  const favTotal = appState.favorites.restaurants.length + appState.favorites.meals.length;
  const ordersTotal = appState.orders.length;
  const cartCount = appState.cart?.totals?.totalItemCount || 0;
  const unreadCount = appState.notifications.filter((n) => !n.read).length;

  [navFavCount, bottomFavCount].forEach((el) => {
    if (!el) return;
    el.textContent = String(favTotal);
    el.hidden = favTotal === 0;
  });
  [navOrdersCount, bottomOrdersCount].forEach((el) => {
    if (!el) return;
    el.textContent = String(ordersTotal);
    el.hidden = ordersTotal === 0;
  });
  [navCartCount, mobileCartCount].forEach((el) => {
    if (!el) return;
    el.textContent = String(cartCount);
    el.hidden = cartCount === 0;
  });
  if (navNotificationsCount) {
    navNotificationsCount.textContent = String(unreadCount);
    navNotificationsCount.hidden = unreadCount === 0;
  }
}

// IN-APP ORDER NOTIFICATIONS & MOBILE DRAWER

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
  if (notificationsPanel.hidden) openNotificationsPanel();
  else closeNotificationsPanel();
}

function renderNotificationsList() {
  if (!notificationsListEl) return;
  const notifications = appState.notifications;

  if (!notifications.length) {
    notificationsListEl.innerHTML = `
      <div class="notifications-empty">
        <i class="fa-regular fa-bell" aria-hidden="true"></i>
        <p>${escapeHTML(tr("notificationsEmpty"))}</p>
      </div>
    `;
    return;
  }

  notificationsListEl.innerHTML = notifications
    .map((item) => {
      const stepMeta = item.statusKey ? getOrderStatusMeta(item.statusKey) : null;
      const localizedTitle = stepMeta?.displayLabel || item.title || tr("notificationsTitle");
      const displayMsg = item.message;

      return `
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
            <strong>${escapeHTML(localizedTitle)}</strong>
            ${item.read ? "" : '<span class="notification-unread-dot" aria-label="Unread"></span>'}
          </div>
          <p>${escapeHTML(displayMsg)}</p>
          <span class="notification-item-time">${escapeHTML(formatDateTime(item.createdAt, appState.language))}</span>
        </div>
      </button>
    `;
    })
    .join("");
}

function initializeNotificationsUI() {
  navNotificationsBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleNotificationsPanel();
  });

  notificationsMarkAllBtn?.addEventListener("click", async () => {
    if (!appState.currentUser) return;
    const res = await markAllNotificationsRead();
    if (res.ok) {
      appState.notifications = res.notifications || [];
      updateNavBadges();
      renderNotificationsList();
    }
  });

  notificationsClearBtn?.addEventListener("click", async () => {
    if (!appState.currentUser) return;
    const res = await clearNotifications();
    if (res.ok) {
      appState.notifications = [];
      updateNavBadges();
      renderNotificationsList();
    }
  });

  notificationsListEl?.addEventListener("click", async (event) => {
    const itemBtn = event.target.closest("[data-notification-id]");
    if (!itemBtn || !appState.currentUser) return;
    const notifId = itemBtn.dataset.notificationId;
    const orderId = itemBtn.dataset.notificationOrder;

    const res = await markNotificationRead(notifId);
    if (res.ok) {
      appState.notifications = res.notifications || [];
      updateNavBadges();
    }
    closeNotificationsPanel();
    navigateToView("orders");
    if (orderId) {
      openOrderDetailsModal(orderId);
    }
  });

  document.addEventListener("click", (event) => {
    if (!notificationsPanel || notificationsPanel.hidden) return;
    if (!notificationsMenuWrap?.contains(event.target)) closeNotificationsPanel();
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
    if (mobileNavDrawer?.hidden) openMobileNavDrawer();
    else closeMobileNavDrawer();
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

    if (view === "faq") {
      navigateToView("home", "faq-section");
      return;
    }
    if (view === "home" && targetSection) {
      navigateToView("home", targetSection);
      return;
    }
    navigateToView(view, targetSection);
  });

  mobileSignoutBtn?.addEventListener("click", () => {
    closeMobileNavDrawer();
    openSignOutDialog();
  });

  mobileBottomNav?.addEventListener("click", (event) => {
    const itemBtn = event.target.closest("[data-bottom-view]");
    if (!itemBtn) return;
    const view = itemBtn.dataset.bottomView || "home";
    const target = itemBtn.dataset.bottomTarget || null;

    if (view === "surprise") {
      navigateToView("home", "surprise-section");
      setActiveNavView("surprise");
      return;
    }
    if (view === "reviews") {
      navigateToView("home", "testimonials-section");
      setActiveNavView("reviews");
      return;
    }
    if (view === "home") {
      navigateToView("home", target || "hero-section");
      return;
    }
    navigateToView(view);
  });
}

// NAVIGATION & VIEW SWITCHING

function setActiveNavView(view) {
  const links = mainNav ? Array.from(mainNav.querySelectorAll(".nav-link")) : [];
  links.forEach((link) => {
    const isMatch = link.dataset.view === view;
    link.classList.toggle("active", isMatch);
    if (isMatch) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");

    if (link.id === "nav-favorites") {
      const icon = link.querySelector("i");
      if (icon) icon.className = isMatch ? "fa-solid fa-heart" : "fa-regular fa-heart";
    }
  });

  mobileBottomNav?.querySelectorAll("[data-bottom-view]").forEach((btn) => {
    const isMatch = btn.dataset.bottomView === view;
    btn.classList.toggle("active", isMatch);
    if (isMatch) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
    if (btn.dataset.bottomView === "favorites") {
      const icon = btn.querySelector("i");
      if (icon) icon.className = isMatch ? "fa-solid fa-heart" : "fa-regular fa-heart";
    }
  });

  mobileNavDrawer?.querySelectorAll("[data-mobile-view]").forEach((btn) => {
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
  const SECTION_TO_NAV = {
    "hero-section": "home",
    "testimonials-section": "reviews",
    "surprise-section": "surprise",
  };
  const activeNavKey =
    view === "home" && sectionId ? SECTION_TO_NAV[sectionId] || "home" : view;
  setActiveNavView(activeNavKey);

  homeView?.classList.toggle("hidden", view !== "home");
  favoritesView?.classList.toggle("hidden", view !== "favorites");
  cartView?.classList.toggle("hidden", view !== "cart");
  checkoutView?.classList.toggle("hidden", view !== "checkout");
  ordersView?.classList.toggle("hidden", view !== "orders");
  profileView?.classList.toggle("hidden", view !== "profile");
  settingsView?.classList.toggle("hidden", view !== "settings");
  manageView?.classList.toggle("hidden", view !== "manage");

  if (view === "home") {
    renderRestaurants();
    renderMeals();
    updateSearchResultsInfo();
    syncSurpriseSectionUI();

    if (sectionId && document.getElementById(sectionId)) {
      updateHashSafely(sectionId);
      window.requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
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
    // Always reconcile checkout with the authenticated server cart before
    // deciding whether it is empty. This avoids rendering a stale client cache.
    if (checkoutContent) {
      checkoutContent.innerHTML = `<div class="checkout-loading" role="status" aria-live="polite"><span class="loading-spinner" aria-hidden="true"></span><p>Checking your saved cart…</p></div>`;
    }
    fetchCart().then((cartRes) => {
      if (appState.currentView !== "checkout") return;
      if (cartRes.ok) {
        appState.cart = {
          items: Array.isArray(cartRes.items) ? cartRes.items : [],
          groups: Array.isArray(cartRes.groups) ? cartRes.groups : [],
          totals: cartRes.totals || appState.cart.totals,
        };
        updateNavBadges();
        renderCheckoutView();
      } else {
        checkoutContent.innerHTML = `<div class="notice-box notice-error" role="alert"><p>${escapeHTML(cartRes.message || "We could not verify your saved cart. Please try again.")}</p><button type="button" class="button button-outline" id="checkout-retry-cart">Try again</button></div>`;
        checkoutContent.querySelector("#checkout-retry-cart")?.addEventListener("click", () => navigateToView("checkout"));
      }
    }).catch(() => {
      if (appState.currentView === "checkout" && checkoutContent) {
        checkoutContent.innerHTML = `<div class="notice-box notice-error" role="alert"><p>We could not verify your saved cart. Check your connection and try again.</p><button type="button" class="button button-outline" id="checkout-retry-cart">Try again</button></div>`;
        checkoutContent.querySelector("#checkout-retry-cart")?.addEventListener("click", () => navigateToView("checkout"));
      }
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "orders") {
    updateHashSafely("orders");
    renderOrdersView(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "profile") {
    updateHashSafely("profile");
    renderProfileView();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "settings") {
    updateHashSafely("settings");
    renderSettingsView();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (view === "manage") {
    updateHashSafely("manage");
    renderManageView(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

function initializeNavigation() {
  mainNav?.addEventListener("click", (event) => {
    const navLink = event.target.closest(".nav-link[data-nav-target]");
    if (!navLink) return;
    if (navLink.tagName === "A") event.preventDefault();
    const targetSection = navLink.dataset.navTarget || "hero-section";
    navigateToView("home", targetSection);
  });

  document.getElementById("home-brand")?.addEventListener("click", (event) => {
    event.preventDefault();
    navigateToView("home", "hero-section");
  });

  navFavoritesBtn?.addEventListener("click", () => navigateToView("favorites"));
  navOrdersBtn?.addEventListener("click", () => navigateToView("orders"));
  navCartBtn?.addEventListener("click", () => navigateToView("cart"));
  openManageShortcutBtn?.addEventListener("click", () => navigateToView("manage"));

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
      anchor.hasAttribute("data-nav-target") ||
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
        if (targetId === "testimonials-section") setActiveNavView("reviews");
        el.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  });
}

function initializeScrollSpy() {
  if (typeof IntersectionObserver === "undefined") return;
  const sectionToNav = [
    { id: "hero-section", nav: "home" },
    { id: "about-section", nav: "home" },
    { id: "highlights-section", nav: "home" },
    { id: "faq-section", nav: "home" },
    { id: "testimonials-section", nav: "reviews" },
    { id: "neighborhoods-section", nav: "home" },
    { id: "surprise-section", nav: "surprise" },
  ];

  const observer = new IntersectionObserver(
    (entries) => {
      if (appState.currentView !== "home" || !appState.currentUser) return;
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const matched = sectionToNav.find((s) => s.id === visible.target.id);
      if (matched) setActiveNavView(matched.nav);
    },
    { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35] },
  );

  sectionToNav.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}

// CATEGORIES, SEARCH & FILTERING (Backend-connected)

function renderCategories() {
  if (!categoryList) return;
  const populated = MEAL_CATEGORIES.filter(
    (cat) => cat === "All" || appState.availableCategories.has(cat),
  );
  const categoriesToRender = populated.length > 1 ? populated : MEAL_CATEGORIES;

  categoryList.innerHTML = categoriesToRender
    .map((cat) => {
      const isActive = normalizeText(appState.category) === normalizeText(cat);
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

function renderDiscoveryLoadingState() {
  const loaderHTML = `<div class="loading-state-inline"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Loading from MongoDB...</span></div>`;
  if (restaurantGrid) restaurantGrid.innerHTML = loaderHTML;
  if (mealGrid) mealGrid.innerHTML = loaderHTML;
  restaurantEmpty?.classList.add("hidden");
  mealEmpty?.classList.add("hidden");
}

function updateSearchResultsInfo() {
  if (!searchResultsInfo) return;
  const query = normalizeText(appState.search);
  const restaurantCount = appState.restaurants.length;
  const offerCount = appState.meals.length;

  if (!query && appState.category === "All") {
    searchResultsInfo.textContent = "";
    return;
  }

  const rLabel = restaurantCount === 1 ? tr("restaurantSingular") : tr("restaurantPlural");
  const oLabel = offerCount === 1 ? tr("mealOfferSingular") : tr("mealOfferPlural");

  searchResultsInfo.textContent = trf("searchResultsSummary", {
    restaurants: restaurantCount,
    rLabel,
    offers: offerCount,
    oLabel,
  });
}

async function resetDiscoveryFilters() {
  appState.search = "";
  appState.category = "All";
  if (searchInput) searchInput.value = "";
  clearSearchBtn?.classList.add("hidden");
  renderCategories();
  await loadCatalogFromServer({ syncFilters: true });
}

function initializeDiscoveryControls() {
  const triggerFilterFetch = () => {
    window.clearTimeout(appState.searchDebounceTimer);
    appState.searchDebounceTimer = window.setTimeout(() => {
      loadCatalogFromServer({ syncFilters: true });
    }, 180);
  };

  const handleSearch = () => {
    appState.search = searchInput?.value || "";
    clearSearchBtn?.classList.toggle("hidden", appState.search.length === 0);
    triggerFilterFetch();
  };

  searchInput?.addEventListener("input", handleSearch);

  clearSearchBtn?.addEventListener("click", () => {
    if (!searchInput) return;
    searchInput.value = "";
    appState.search = "";
    clearSearchBtn?.classList.add("hidden");
    loadCatalogFromServer({ syncFilters: true });
    searchInput.focus();
  });

  categoryList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    appState.category = button.dataset.category || "All";
    renderCategories();
    loadCatalogFromServer({ syncFilters: true });
  });

  sortBtn?.addEventListener("click", () => {
    appState.sortModeIndex = (appState.sortModeIndex + 1) % SORT_MODES.length;
    syncSortButtonLabel();
    loadCatalogFromServer({ syncFilters: true });
  });

  syncSortButtonLabel();

  document.querySelectorAll("[data-reset-discovery]").forEach((btn) => {
    btn.addEventListener("click", resetDiscoveryFilters);
  });
}

// CARD RENDERING

function createRestaurantCardHTML(restaurant) {
  const safeId = escapeHTML(restaurant.id);
  const safeName = escapeHTML(restaurant.name);
  const safeType = escapeHTML(restaurant.type || restaurant.cuisine);
  const safeArea = escapeHTML(restaurant.area);
  const safeLogo = escapeHTML(restaurant.logo);
  const isFav = isFavoriteItem("restaurant", restaurant.id);

  const statusMarkup = !restaurant.orderable
    ? `<span class="restaurant-status unavailable"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> ${escapeHTML(tr("statusOrderingUnavailable"))}</span>`
    : restaurant.menuStatus === "pending"
      ? `<span class="restaurant-status pending"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${escapeHTML(tr("statusMenuPending"))}</span>`
      : `<span class="restaurant-status"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${escapeHTML(tr("statusAvailableOrdering"))}</span>`;

  return `
    <article class="restaurant-card" data-restaurant-id="${safeId}" tabindex="0" role="button" aria-label="${safeName}">
      <div class="restaurant-card-top">
        <button
          type="button"
          class="fav-icon-btn ${isFav ? "is-favorite" : ""}"
          data-fav-type="restaurant"
          data-fav-id="${safeId}"
          aria-label="${isFav ? escapeHTML(tr("savedInFavorites")) : escapeHTML(tr("saveToFavorites"))}: ${safeName}"
          aria-pressed="${isFav}"
        >
          <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        </button>
        <img src="${safeLogo}" alt="${safeName}" loading="lazy" />
      </div>

      <div class="restaurant-card-body">
        <span class="restaurant-type-tag">${safeType}</span>
        <h3>${safeName}</h3>

        <p class="restaurant-location">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          ${safeArea} · ★ ${escapeHTML(String(restaurant.rating || 4.5))}
        </p>

        ${statusMarkup}

        <div class="restaurant-card-footer">
          <span>${escapeHTML(restaurant.orderable ? tr("cardViewMenu") : tr("cardBrowseDetails"))}</span>
          <span class="card-arrow" aria-hidden="true">
            <i class="fa-solid fa-arrow-right"></i>
          </span>
        </div>
      </div>
    </article>
  `;
}

function createOfferCardHTML(offer) {
  const safeOfferId = escapeHTML(offer.id);
  const safeMealName = escapeHTML(offer.mealName || offer.name);
  const safeRestaurant = escapeHTML(offer.restaurantName);
  const safeLogo = escapeHTML(offer.restaurantLogo);
  const safeImage = escapeHTML(offer.mealImage || offer.image);
  const safePrice = escapeHTML(money(offer.price));
  const isFav = isFavoriteItem("meal", offer.id);

  const categoriesMarkup = (offer.displayCategories || offer.categories || [])
    .map((cat) => `<span class="meal-category">${escapeHTML(cat)}</span>`)
    .join("");

  return `
    <article class="meal-card" data-offer-id="${safeOfferId}" tabindex="0" role="button" aria-label="${safeMealName} · ${safeRestaurant} · ${safePrice}">
      <div class="meal-image">
        ${offer.isSpecial === true ? `<span class="special-meal-badge"><i class="fa-solid fa-star" aria-hidden="true"></i> SPECIAL</span>` : ""}
        <button
          type="button"
          class="fav-icon-btn ${isFav ? "is-favorite" : ""}"
          data-fav-type="meal"
          data-fav-id="${safeOfferId}"
          aria-label="${isFav ? escapeHTML(tr("savedInFavorites")) : escapeHTML(tr("saveToFavorites"))}: ${safeMealName}"
          aria-pressed="${isFav}"
        >
          <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        </button>
        <img src="${safeImage}" alt="${safeMealName}" loading="lazy" />
      </div>

      <div class="meal-card-body">
        <div class="meal-title-row">
          <h3>${safeMealName}</h3>
          <span class="meal-price">${safePrice}</span>
        </div>

        <div class="meal-restaurant-row">
          <img src="${safeLogo}" alt="${safeRestaurant}" class="meal-restaurant-logo" loading="lazy" />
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
                    ${escapeHTML(tr("actionBuyNow"))}
                  </button>
                  <button type="button" class="button button-outline button-sm" data-add-offer="${safeOfferId}">
                    <i class="fa-solid fa-cart-plus" aria-hidden="true"></i>
                    ${escapeHTML(tr("actionAddToCart"))}
                  </button>
                </div>`
              : ""
          }
          <div class="meal-card-meta-row">
            ${
              offer.isOrderable
                ? `<span class="status-badge status-success"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${escapeHTML(tr("statusAvailable"))}</span>`
                : `<span class="status-badge status-error"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> ${escapeHTML(tr("statusUnavailable"))}</span>`
            }
            <span class="meal-open-label">
              ${escapeHTML(tr("actionDetails"))}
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
  const allFiltered = appState.restaurants;
  const visible =
    hasFilter || appState.showAllRestaurants ? allFiltered : allFiltered.slice(0, 4);

  restaurantGrid.innerHTML = visible.map(createRestaurantCardHTML).join("");
  restaurantEmpty?.classList.toggle("hidden", allFiltered.length > 0);

  if (viewAllRestaurantsBtn) {
    const labelSpan = viewAllRestaurantsBtn.querySelector("span");
    const nextText = appState.showAllRestaurants
      ? tr("showFeaturedRestaurants")
      : trf("viewAllRestaurants", { count: allFiltered.length });
    if (labelSpan) labelSpan.textContent = nextText;
    viewAllRestaurantsBtn.hidden = hasFilter || allFiltered.length <= 4;
  }
}

function renderMeals() {
  if (!mealGrid) return;

  const hasFilter =
    Boolean(normalizeText(appState.search)) || appState.category !== "All";
  const allFiltered = appState.meals;
  const visible =
    hasFilter || appState.showAllMeals ? allFiltered : allFiltered.slice(0, 6);

  mealGrid.innerHTML = visible.map(createOfferCardHTML).join("");
  mealEmpty?.classList.toggle("hidden", allFiltered.length > 0);

  if (viewAllMealsBtn) {
    const labelSpan = viewAllMealsBtn.querySelector("span");
    const nextText = appState.showAllMeals
      ? tr("showFewerMeals")
      : trf("viewAllMeals", { count: allFiltered.length });
    if (labelSpan) labelSpan.textContent = nextText;
    viewAllMealsBtn.hidden = hasFilter || allFiltered.length <= 6;
  }
}

// CART & FAVORITES ACTIONS (API-backed)

function ensureSignedInForAction(pendingView = "home") {
  if (appState.currentUser?.id) return true;
  appState.pendingDestination = { view: pendingView };
  openAuthScreen("signup");
  showToast(tr("guestGateToast"), "info");
  return false;
}

async function handleAddOfferToCart(mealId, quantity = 1) {
  if (!ensureSignedInForAction("cart")) return;
  const res = await addToCart(mealId, quantity);
  if (!res.ok) {
    showToast(res.message || tr("toastItemUnavailable"), "warning");
    return;
  }

  appState.cart = {
    items: res.items || [],
    groups: res.groups || [],
    totals: res.totals || appState.cart.totals,
  };
  updateNavBadges();

  const added = res.addedMeal || {};
  showToast(
    trf("toastAddedToCartMsg", {
      meal: added.name || "Meal",
      restaurant: added.restaurantName || "Restaurant",
    }),
    "success",
    tr("toastAddedToCartTitle"),
    added.restaurantLogo || "",
  );
}

async function handleBuyNowOffer(mealId, quantity = 1) {
  if (!ensureSignedInForAction("checkout")) return;
  const res = await addToCart(mealId, quantity);
  if (!res.ok) {
    showToast(res.message || tr("toastItemUnavailable"), "warning");
    return;
  }

  appState.cart = {
    items: res.items || [],
    groups: res.groups || [],
    totals: res.totals || appState.cart.totals,
  };
  updateNavBadges();
  navigateToView("checkout");
}

async function handleFavoriteToggle(type, id) {
  if (!ensureSignedInForAction("favorites")) return;
  const res = await toggleFavorite(type, id);
  if (!res.ok) {
    showToast(res.message || "Could not update favorites.", "error");
    return;
  }

  appState.favorites = {
    restaurants: res.restaurants || [],
    meals: res.meals || [],
    items: res.items || [],
  };

  const added = Boolean(res.added);
  const item =
    type === "restaurant"
      ? getRestaurantById(id)
      : appState.meals.find((m) => m.id === String(id));
  const itemName = item ? item.name || item.mealName : "Item";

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
      if (icon) icon.className = added ? "fa-solid fa-heart" : "fa-regular fa-heart";
      const labelText = btn.querySelector(".fav-btn-label");
      if (labelText) {
        labelText.textContent = added ? tr("savedInFavorites") : tr("saveToFavorites");
      }
    });

  showToast(
    added
      ? trf("favoriteAddedToast", { name: itemName })
      : trf("favoriteRemovedToast", { name: itemName }),
    "success",
  );
}

// CARD DELEGATION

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
      window.location.href = `./index.html?type=restaurant&id=${encodeURIComponent(restaurantCard.dataset.restaurantId)}`;
      return;
    }
    const offerCard = target.closest("[data-offer-id]");
    if (offerCard) {
      window.location.href = `./index.html?type=meal&id=${encodeURIComponent(offerCard.dataset.offerId)}`;
    }
  };

  containerEl.addEventListener(
    "error",
    (event) => {
      if (event.target instanceof HTMLImageElement) {
        event.target.classList.add("img-broken");
      }
    },
    true,
  );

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

// MODALS: RESTAURANT & MEAL DETAILS (Live Fetch by ID)

function openModal({ eyebrow = "FESEKAA", title = "", bodyHTML = "" }) {
  if (!appModal || !modalBody) return;
  appState.lastFocusedElement = document.activeElement;
  if (modalEyebrow) modalEyebrow.textContent = eyebrow;
  if (modalTitle) modalTitle.textContent = title;
  if (modalCloseBtn) modalCloseBtn.setAttribute("aria-label", tr("closeBtn"));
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

async function openRestaurantDetailModal(restaurantId) {
  openModal({
    eyebrow: tr("modalRestaurantEyebrow"),
    title: "Loading restaurant...",
    bodyHTML: `<div class="loading-state-inline"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Loading restaurant details from MongoDB...</span></div>`,
  });

  const res = await fetchRestaurantById(restaurantId);
  if (!res.ok || !res.restaurant) {
    openModal({
      eyebrow: tr("modalRestaurantEyebrow"),
      title: "Restaurant Unavailable",
      bodyHTML: `<div class="notice-box notice-error"><p>${escapeHTML(res.message || "Could not load restaurant details.")}</p></div>`,
    });
    return;
  }

  const restaurant = normalizeRestaurant(res.restaurant);
  const offers = (res.meals || []).map((m) =>
    normalizeMealOffer({ ...m, restaurant }),
  );
  const reviews = res.reviews || [];
  const isFav = isFavoriteItem("restaurant", restaurant.id);

  const menuMarkup = offers.length
    ? `<div class="modal-meal-list">
        ${offers
          .map(
            (offer) => `
          <div class="modal-meal-row">
            <img src="${escapeHTML(offer.mealImage)}" alt="${escapeHTML(offer.mealName)}" />
            <div class="modal-meal-info">
              <strong>${escapeHTML(offer.mealName)} ${offer.isSpecial === true ? `<span class="special-meal-badge special-meal-badge-inline"><i class="fa-solid fa-star" aria-hidden="true"></i> SPECIAL</span>` : ""}</strong>
              <span>${escapeHTML(offer.categories.join(" · "))}</span>
            </div>
            <span class="modal-offer-price">${escapeHTML(money(offer.price))}</span>
            <button type="button" class="button button-outline button-sm" data-modal-offer="${escapeHTML(offer.id)}">
              ${escapeHTML(tr("actionDetails"))}
            </button>
            ${
              offer.isOrderable
                ? `<button type="button" class="button button-primary button-sm" data-modal-add="${escapeHTML(offer.id)}">${escapeHTML(tr("actionAddShort"))}</button>`
                : `<button type="button" class="button button-sm status-error" disabled><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> ${escapeHTML(tr("statusUnavailable"))}</button>`
            }
          </div>
        `,
          )
          .join("")}
      </div>`
    : `<div class="modal-empty-note">
        <i class="fa-solid fa-utensils" aria-hidden="true"></i>
        <p>${escapeHTML(trf("modalMenuPendingNote", { name: restaurant.name }))}</p>
      </div>`;

  const statusBadgeHTML = !restaurant.orderable
    ? `<span class="status-badge status-error"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> ${escapeHTML(tr("statusOrderingUnavailable"))}</span>`
    : restaurant.menuStatus === "pending"
      ? `<span class="status-badge status-warning"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${escapeHTML(tr("statusMenuPending"))}</span>`
      : `<span class="status-badge status-success"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${escapeHTML(tr("statusAvailableOrdering"))}</span>`;

  const reviewsMarkup = reviews.length
    ? `<div class="detail-section">
        <h3>Customer Reviews (${reviews.length})</h3>
        <div class="modal-meal-list">
          ${reviews
            .slice(0, 4)
            .map(
              (r) => `
            <div class="modal-meal-row">
              <div class="modal-meal-info">
                <strong>${escapeHTML(r.reviewerName)} · ★ ${escapeHTML(String(r.rating))}/5</strong>
                <span>${escapeHTML(r.reviewText)}</span>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>`
    : "";

  const bodyHTML = `
    <div class="detail-hero">
      <div class="detail-logo-wrap">
        <img src="${escapeHTML(restaurant.logo)}" alt="${escapeHTML(restaurant.name)}" />
      </div>
      <div class="detail-meta">
        <span class="restaurant-type-tag">${escapeHTML(restaurant.type)}</span>
        <p class="detail-area">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          ${escapeHTML(restaurant.area)} · ★ ${escapeHTML(String(restaurant.rating))} · ${escapeHTML(restaurant.deliveryTime)} · ${escapeHTML(money(restaurant.deliveryFee))} delivery
        </p>
        <p class="meal-detail-description">${escapeHTML(restaurant.description || "")}</p>
        <div class="detail-badges">
          ${statusBadgeHTML}
        </div>
      </div>
    </div>

    ${
      !restaurant.orderable
        ? `<div class="notice-box notice-neutral">
            <i class="fa-solid fa-store-slash" aria-hidden="true"></i>
            <div>
              <strong>${escapeHTML(tr("modalBrowseOnlyTitle"))}</strong>
              <p>${escapeHTML(trf("modalBrowseOnlyBody", { name: restaurant.name }))}</p>
            </div>
          </div>`
        : ""
    }

    <div class="detail-section">
      <h3>${escapeHTML(trf("modalMenuTitle", { count: offers.length }))}</h3>
      ${menuMarkup}
    </div>

    ${reviewsMarkup}

    <div class="detail-actions">
      <button
        type="button"
        class="button button-outline ${isFav ? "is-favorite" : ""}"
        data-fav-type="restaurant"
        data-fav-id="${escapeHTML(restaurant.id)}"
        aria-pressed="${isFav}"
      >
        <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        <span class="fav-btn-label">${escapeHTML(isFav ? tr("savedInFavorites") : tr("saveToFavorites"))}</span>
      </button>
    </div>
  `;

  openModal({
    eyebrow: tr("modalRestaurantEyebrow"),
    title: restaurant.name,
    bodyHTML,
  });
}

async function openOfferDetailModal(mealId) {
  openModal({
    eyebrow: tr("modalMealEyebrow"),
    title: "Loading meal...",
    bodyHTML: `<div class="loading-state-inline"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Loading meal details from MongoDB...</span></div>`,
  });

  const res = await fetchMealById(mealId);
  if (!res.ok || !res.meal) {
    openModal({
      eyebrow: tr("modalMealEyebrow"),
      title: "Meal Unavailable",
      bodyHTML: `<div class="notice-box notice-error"><p>${escapeHTML(res.message || "Could not load meal details.")}</p></div>`,
    });
    return;
  }

  const offer = normalizeMealOffer(res.meal);
  const restaurant = offer.restaurant;
  const orderable = offer.isOrderable;
  const isFav = isFavoriteItem("meal", offer.id);
  let selectedQty = 1;

  const allergyCopy =
    offer.allergyInfo ||
    trf("allergyInfoFallback", {
      meal: offer.mealName,
      restaurant: offer.restaurantName,
    });

  const bodyHTML = `
    <div class="meal-detail-media">
      <img src="${escapeHTML(offer.mealImage)}" alt="${escapeHTML(offer.mealName)}" />
      ${offer.isSpecial === true ? `<span class="special-meal-badge special-meal-badge-detail"><i class="fa-solid fa-star" aria-hidden="true"></i> SPECIAL</span>` : ""}
      <div class="meal-detail-badges">
        ${offer.categories.map((cat) => `<span class="meal-category">${escapeHTML(cat)}</span>`).join("")}
        ${!orderable ? `<span class="status-badge status-error"><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> ${escapeHTML(tr("statusUnavailable"))}</span>` : ""}
      </div>
    </div>

    ${offer.mealDescription ? `<p class="meal-detail-description">${escapeHTML(offer.mealDescription)}</p>` : ""}

    <div class="meal-detail-restaurant">
      <img src="${escapeHTML(offer.restaurantLogo)}" alt="${escapeHTML(offer.restaurantName)}" />
      <div>
        <strong>${escapeHTML(offer.restaurantName)}</strong>
        <span>${escapeHTML(offer.restaurantArea)}</span>
      </div>
      <span class="meal-detail-price">${escapeHTML(money(offer.price))}</span>
    </div>

    <div class="notice-box notice-warning">
      <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
      <div>
        <strong>${escapeHTML(tr("allergyInfoHeading"))}</strong>
        <p>${escapeHTML(allergyCopy)}</p>
      </div>
    </div>

    ${
      orderable
        ? `<div class="order-quantity-row">
            <span>${escapeHTML(tr("modalQuantity"))}</span>
            <div class="qty-stepper" role="group" aria-label="${escapeHTML(tr("modalQuantity"))}">
              <button type="button" id="modal-qty-minus" class="qty-btn" disabled>
                <i class="fa-solid fa-minus" aria-hidden="true"></i>
              </button>
              <span id="modal-qty-value" class="qty-value">1</span>
              <button type="button" id="modal-qty-plus" class="qty-btn">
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
        ${escapeHTML(tr("actionBuyNow"))} · ${escapeHTML(money(offer.price))}
      </button>
      <button
        type="button"
        class="button button-outline"
        id="modal-add-to-cart-btn"
        ${orderable ? "" : "disabled"}
      >
        <i class="fa-solid fa-cart-plus" aria-hidden="true"></i>
        ${escapeHTML(tr("actionAddToCart"))} · ${escapeHTML(money(offer.price))}
      </button>
      ${
        restaurant
          ? `<button
              type="button"
              class="button button-outline"
              data-modal-restaurant="${escapeHTML(restaurant.id)}"
            >
              <i class="fa-solid fa-store" aria-hidden="true"></i>
              ${escapeHTML(tr("modalViewRestaurant"))}
            </button>`
          : ""
      }
      <button
        type="button"
        class="button button-outline ${isFav ? "is-favorite" : ""}"
        data-fav-type="meal"
        data-fav-id="${escapeHTML(offer.id)}"
        aria-pressed="${isFav}"
      >
        <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
        <span class="fav-btn-label">${escapeHTML(isFav ? tr("savedInFavorites") : tr("saveToFavorites"))}</span>
      </button>
    </div>

    ${
      !orderable
        ? `<p class="disabled-reason-note">${escapeHTML(trf("modalOrderingDisabledNote", { name: offer.restaurantName }))}</p>`
        : ""
    }
  `;

  openModal({
    eyebrow: tr("modalMealEyebrow"),
    title: offer.mealName,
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
      buyNowBtn.innerHTML = `<i class="fa-solid fa-bolt" aria-hidden="true"></i> ${escapeHTML(tr("actionBuyNow"))} · ${escapeHTML(money(offer.price * selectedQty))}`;
    }
    if (addBtn && orderable) {
      addBtn.innerHTML = `<i class="fa-solid fa-cart-plus" aria-hidden="true"></i> ${escapeHTML(tr("actionAddToCart"))} · ${escapeHTML(money(offer.price * selectedQty))}`;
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
    handleBuyNowOffer(offer.id, selectedQty);
  });
  addBtn?.addEventListener("click", () => {
    if (!orderable) return;
    closeModal();
    handleAddOfferToCart(offer.id, selectedQty);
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

// SURPRISE ME (Server-persisted in MongoDB)

function syncSurpriseSectionUI() {
  const attemptsUsed = appState.surpriseAttempts;
  const remaining = Math.max(0, MAX_SURPRISE_ATTEMPTS - attemptsUsed);
  const isFinished = attemptsUsed >= MAX_SURPRISE_ATTEMPTS;

  if (surpriseAttemptsText) {
    surpriseAttemptsText.textContent =
      remaining === MAX_SURPRISE_ATTEMPTS
        ? tr("surpriseAttemptsDefault")
        : remaining === 1
          ? tr("surpriseAttemptsRemainingSingular")
          : remaining > 1
            ? trf("surpriseAttemptsRemainingPlural", { count: remaining })
            : tr("surpriseAttemptsUsedUp");
  }

  if (surpriseIndicators) {
    surpriseIndicators.querySelectorAll(".vault-attempt").forEach((dot, idx) => {
      const isAvailable = idx >= attemptsUsed;
      dot.classList.toggle("active", isAvailable);
      dot.classList.toggle("used", !isAvailable);
    });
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

  if (appState.currentUser && appState.surpriseMeal) {
    renderSurpriseResult(appState.surpriseMeal, false);
    return;
  }
  surpriseResult?.classList.add("hidden");
}

async function chooseSurprise() {
  if (!ensureSignedInForAction("home")) return;
  if (appState.surpriseAttempts >= MAX_SURPRISE_ATTEMPTS) return;

  if (surpriseBtn) surpriseBtn.disabled = true;
  if (tryAgainBtn) tryAgainBtn.disabled = true;

  const res = await requestSurpriseMeal();
  if (surpriseBtn) surpriseBtn.disabled = false;
  if (tryAgainBtn) tryAgainBtn.disabled = false;

  if (!res.ok || !res.meal) {
    showToast(res.message || tr("surpriseNoEligible"), "info");
    return;
  }

  const normalized = normalizeMealOffer(res.meal);
  appState.surpriseAttempts = res.surpriseState?.attempts ?? appState.surpriseAttempts + 1;
  appState.surpriseMeal = normalized;

  renderSurpriseResult(normalized, true);
  syncSurpriseSectionUI();
}

function renderSurpriseResult(offer, animate = true) {
  if (!surpriseResult || !surpriseResultContent || !offer) return;

  const headingEl = surpriseResult.querySelector(".result-heading h3");
  if (headingEl) headingEl.textContent = tr("surpriseRevealedHeading");
  const buySpan = surpriseBuyNowBtn?.querySelector("span");
  if (buySpan) buySpan.textContent = tr("actionBuyNow");

  surpriseResult.classList.remove("hidden");
  surpriseResultContent.innerHTML = `
    <div class="surprise-reveal-content">
      <div class="surprise-reveal-media">
        <img src="${escapeHTML(offer.mealImage)}" alt="${escapeHTML(offer.mealName)}" />
      </div>
      <div class="surprise-reveal-meta">
        <span class="surprise-reveal-eyebrow">${escapeHTML(tr("surpriseDiscoveryEyebrow"))}</span>
        <h3>${escapeHTML(offer.mealName)}</h3>
        <div class="surprise-restaurant-line">
          <img src="${escapeHTML(offer.restaurantLogo)}" alt="${escapeHTML(offer.restaurantName)}" />
          <span>${escapeHTML(tr("surpriseFrom"))} <strong>${escapeHTML(offer.restaurantName)}</strong> · ${escapeHTML(offer.restaurantArea)}</span>
        </div>
        <div class="surprise-reveal-badges">
          <span class="surprise-offer-price">${escapeHTML(money(offer.price))}</span>
          ${offer.categories.map((cat) => `<span class="surprise-result-category">${escapeHTML(cat)}</span>`).join("")}
        </div>
      </div>
    </div>
  `;

  if (surpriseBuyNowBtn) surpriseBuyNowBtn.disabled = !offer.isOrderable;
  if (surpriseAddCartBtn) surpriseAddCartBtn.disabled = !offer.isOrderable;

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
    if (appState.surpriseMeal) handleBuyNowOffer(appState.surpriseMeal.id, 1);
  });
  surpriseAddCartBtn?.addEventListener("click", () => {
    if (appState.surpriseMeal) handleAddOfferToCart(appState.surpriseMeal.id, 1);
  });
  exploreSurpriseBtn?.addEventListener("click", () => {
    if (appState.surpriseMeal) openOfferDetailModal(appState.surpriseMeal.id);
  });
}

// EDITORIAL SECTIONS

function getHighlightIconSVG(idx) {
  switch (idx) {
    case 0:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5 4.8 4h14.4L21 9.5"/><path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>';
    case 1:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
    case 2:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z"/><path d="M5 17l.8 1.8L7.6 19.6l-1.8.8L5 22l-.8-1.6-1.8-.8 1.8-.8L5 17Z"/></svg>';
    case 3:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7-4.5-9-8.8A5.2 5.2 0 0 1 12 6.8a5.2 5.2 0 0 1 9 4.9c-2 4.3-9 8.8-9 8.8Z"/></svg>';
    case 4:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5h.01"/><path d="M17.5 14.5h.01"/></svg>';
    case 5:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3 4 4-4h7"/><path d="M5 7h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/></svg>';
    case 6:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4s2-1.5 2-6.5Z"/><path d="M10 18a2 2 0 0 0 4 0"/></svg>';
    case 7:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1.5"/><path d="m9 14 2 2 4-4"/></svg>';
    case 8:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3v7a3 3 0 0 0 6 0V3"/><path d="M7 3v18"/><path d="M16 3v18"/><path d="M16 11a4 4 0 0 0 4-4V3"/></svg>';
    case 9:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>';
    case 10:
    default:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 7a5 5 0 0 1 0 10"/></svg>';
  }
}

function buildFaqItemHTML(item, isOpen, idPrefix = "") {
  const panelId = `${idPrefix}${item.id}-panel`;
  const btnId = `${idPrefix}${item.id}-btn`;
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
}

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
      (item, idx) => `
      <article class="highlight-card">
        <div class="highlight-icon">
          ${getHighlightIconSVG(idx)}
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
    const landingFaqs = FAQ_ITEMS.slice(0, 4);
    faqAccordionEl.innerHTML = landingFaqs
      .map((item, idx) => buildFaqItemHTML(item, idx === 3))
      .join("");
  }
}

function wireAccordionBehavior(container) {
  if (!container || container.dataset.accordionWired === "true") return;
  container.dataset.accordionWired = "true";

  container.addEventListener("click", (event) => {
    const trigger = event.target.closest(".faq-trigger");
    if (!trigger) return;
    const item = trigger.closest("[data-faq-item]");
    if (!item) return;
    const wasOpen = item.classList.contains("is-open");

    container.querySelectorAll("[data-faq-item]").forEach((el) => {
      el.classList.remove("is-open");
      el.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
    });

    if (!wasOpen) {
      item.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });

  container.addEventListener("keydown", (event) => {
    const triggers = Array.from(container.querySelectorAll(".faq-trigger"));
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

// TESTIMONIALS / REVIEWS CAROUSEL & VISITOR SUBMISSION FORM (MongoDB-backed)

const GOOGLE_G_LOGO_SVG = `
  <span class="testimonial-google-logo" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  </span>
`;

const testimonialsCarouselState = {
  slideIndex: 0,
  perSlide: 2,
  totalSlides: 3,
  isHoveredOrFocused: false,
  isInViewport: typeof IntersectionObserver === "undefined",
  timerId: null,
};

function getTestimonialsPerSlide() {
  return window.innerWidth <= 760 ? 1 : 2;
}

function buildTestimonialCardHTML(review) {
  const name = review.reviewerName || review.name || "Alexandria Diner";
  const role = review.reviewerRole || review.role || "Verified Diner";
  const image = review.reviewerImage || review.image || "./images/avatar_male.jfif";
  const quote = review.reviewText || review.quote || "";
  const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));
  const restName =
    review.restaurant && typeof review.restaurant === "object"
      ? review.restaurant.name
      : "";
  const stars = "★".repeat(rating) + "☆".repeat(5 - rating);

  return `
    <article class="testimonial-card ${review.featured ? "is-featured" : ""}">
      ${GOOGLE_G_LOGO_SVG}
      <div class="testimonial-card-top">
        <img
          src="${escapeHTML(image)}"
          alt="Portrait of ${escapeHTML(name)}"
          class="testimonial-avatar"
          style="object-position: ${escapeHTML(review.objectPosition || "50% 20%")};"
          loading="lazy"
        />
        <div class="testimonial-author-meta">
          <h3 class="testimonial-name">${escapeHTML(name)}</h3>
          <span class="testimonial-role">${escapeHTML(role)}</span>
          <span class="testimonial-rating-stars" aria-label="${rating} out of 5 stars">${stars}</span>
          ${restName ? `<span class="testimonial-restaurant-tag">${escapeHTML(restName)}</span>` : ""}
        </div>
      </div>
      <p class="testimonial-quote">${escapeHTML(quote)}</p>
    </article>
  `;
}

function updateTestimonialsCarouselUI() {
  const { slideIndex, totalSlides } = testimonialsCarouselState;

  if (testimonialsTrackEl) {
    testimonialsTrackEl.style.transform = `translate3d(-${slideIndex * 100}%, 0, 0)`;
  }
  if (testimonialsPrevBtn) testimonialsPrevBtn.disabled = totalSlides <= 1;
  if (testimonialsNextBtn) testimonialsNextBtn.disabled = totalSlides <= 1;
  if (testimonialsStatusEl) {
    testimonialsStatusEl.textContent = `${slideIndex + 1} / ${totalSlides}`;
  }

  testimonialsDotsEl?.querySelectorAll(".testimonials-dot").forEach((dot, idx) => {
    const active = idx === slideIndex;
    dot.classList.toggle("is-active", active);
    dot.setAttribute("aria-selected", String(active));
  });
}

function goToTestimonialSlide(nextIndex) {
  const total = Math.max(1, testimonialsCarouselState.totalSlides);
  testimonialsCarouselState.slideIndex = ((nextIndex % total) + total) % total;
  updateTestimonialsCarouselUI();
}

function renderTestimonialsCarousel() {
  if (!testimonialsTrackEl || !testimonialsDotsEl) return;

  // Keep only the 6 legitimate team/client portrait cards in the carousel;
  // visitor-submitted reviews render in #community-reviews-list below the form.
  const list = appState.reviews.filter(isTeamPortraitTestimonial);
  if (!list.length) {
    testimonialsTrackEl.innerHTML = `<div class="testimonials-slide"><p class="favorites-empty-line">No reviews yet. Be the first to review a restaurant below.</p></div>`;
    testimonialsDotsEl.innerHTML = "";
    testimonialsCarouselState.totalSlides = 1;
    testimonialsCarouselState.slideIndex = 0;
    updateTestimonialsCarouselUI();
    return;
  }

  const prevPerSlide = testimonialsCarouselState.perSlide;
  const firstVisibleIdx = testimonialsCarouselState.slideIndex * prevPerSlide;

  const perSlide = getTestimonialsPerSlide();
  const slides = [];
  for (let i = 0; i < list.length; i += perSlide) {
    slides.push(list.slice(i, i + perSlide));
  }

  testimonialsCarouselState.perSlide = perSlide;
  testimonialsCarouselState.totalSlides = slides.length;
  testimonialsCarouselState.slideIndex = Math.min(
    slides.length - 1,
    Math.floor(firstVisibleIdx / perSlide),
  );

  testimonialsTrackEl.innerHTML = slides
    .map(
      (group, idx) => `
      <div
        class="testimonials-slide"
        role="group"
        aria-roledescription="slide"
        aria-label="Slide ${idx + 1} of ${slides.length}"
      >
        ${group.map((rev) => buildTestimonialCardHTML(rev)).join("")}
      </div>
    `,
    )
    .join("");

  testimonialsDotsEl.innerHTML = slides
    .map(
      (_, idx) => `
      <button
        type="button"
        class="testimonials-dot ${idx === testimonialsCarouselState.slideIndex ? "is-active" : ""}"
        role="tab"
        aria-selected="${idx === testimonialsCarouselState.slideIndex}"
        aria-label="Go to testimonial slide ${idx + 1}"
        data-slide-index="${idx}"
      ></button>
    `,
    )
    .join("");

  updateTestimonialsCarouselUI();
}

function resetTestimonialsAutoplayTimer() {
  window.clearInterval(testimonialsCarouselState.timerId);
  testimonialsCarouselState.timerId = null;

  if (
    document.hidden ||
    testimonialsCarouselState.isHoveredOrFocused ||
    !testimonialsCarouselState.isInViewport ||
    prefersReducedMotion()
  ) {
    return;
  }

  testimonialsCarouselState.timerId = window.setInterval(() => {
    if (document.hidden || appState.currentView !== "home" || !appState.currentUser) return;
    goToTestimonialSlide(testimonialsCarouselState.slideIndex + 1);
  }, 5500);
}

function populateReviewRestaurantOptions() {
  if (!revRestaurantSelect) return;
  const currentVal = revRestaurantSelect.value;
  const optionsHTML = [
    '<option value="">Select a restaurant...</option>',
    ...appState.allRestaurants.map(
      (r) => `<option value="${escapeHTML(r.id)}">${escapeHTML(r.name)} (${escapeHTML(r.area)})</option>`,
    ),
  ].join("");
  revRestaurantSelect.innerHTML = optionsHTML;
  if (currentVal) revRestaurantSelect.value = currentVal;
}

function initializeReviewForm() {
  reviewForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (reviewFormError) {
      reviewFormError.textContent = "";
      reviewFormError.hidden = true;
    }
    clearFieldError(revNameInput, revNameError, document.getElementById("rev-name-field"));
    clearFieldError(revRestaurantSelect, revRestaurantError, document.getElementById("rev-restaurant-field"));
    clearFieldError(revTextInput, revTextError, document.getElementById("rev-text-field"));

    const reviewerName = String(revNameInput?.value || "").trim();
    const restaurant = String(revRestaurantSelect?.value || "").trim();
    const reviewerRole = String(revRoleInput?.value || "").trim();
    const rating = Number(revRatingSelect?.value || 5);
    const reviewText = String(revTextInput?.value || "").trim();

    if (reviewerName.length < 2) {
      setFieldError(
        revNameInput,
        revNameError,
        document.getElementById("rev-name-field"),
        "Please enter your name (at least 2 characters).",
      );
      revNameInput?.focus();
      return;
    }
    if (!restaurant) {
      setFieldError(
        revRestaurantSelect,
        revRestaurantError,
        document.getElementById("rev-restaurant-field"),
        "Please select a restaurant to review.",
      );
      revRestaurantSelect?.focus();
      return;
    }
    if (reviewText.length < 5) {
      setFieldError(
        revTextInput,
        revTextError,
        document.getElementById("rev-text-field"),
        "Please write a review of at least 5 characters.",
      );
      revTextInput?.focus();
      return;
    }

    if (reviewSubmitBtn) {
      reviewSubmitBtn.disabled = true;
      reviewSubmitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Submitting...`;
    }

    const res = await submitReview({
      reviewerName,
      reviewerRole,
      restaurant,
      rating,
      reviewText,
    });

    if (reviewSubmitBtn) {
      reviewSubmitBtn.disabled = false;
      reviewSubmitBtn.innerHTML = `<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> <span>Submit Review</span>`;
    }

    if (!res.ok) {
      if (reviewFormError) {
        reviewFormError.textContent = res.message || "Could not submit review.";
        reviewFormError.hidden = false;
      }
      showToast(res.message || "Could not submit review.", "error");
      return;
    }

    if (revTextInput) revTextInput.value = "";
    if (revRoleInput) revRoleInput.value = "";
    if (revRatingSelect) revRatingSelect.value = "5";

    await Promise.all([
      loadReviewsFromServer(),
      loadCatalogFromServer({ syncFilters: true }),
    ]);

    communityReviewsSection?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "nearest",
    });

    showToast("Thank you! Your review has been saved to MongoDB.", "success");
  });
}

function initializeTestimonialsCarousel() {
  renderTestimonialsCarousel();
  resetTestimonialsAutoplayTimer();

  testimonialsPrevBtn?.addEventListener("click", () => {
    goToTestimonialSlide(testimonialsCarouselState.slideIndex - 1);
    resetTestimonialsAutoplayTimer();
  });

  testimonialsNextBtn?.addEventListener("click", () => {
    goToTestimonialSlide(testimonialsCarouselState.slideIndex + 1);
    resetTestimonialsAutoplayTimer();
  });

  testimonialsDotsEl?.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-slide-index]");
    if (!dot) return;
    const idx = Number(dot.dataset.slideIndex);
    if (Number.isFinite(idx)) {
      goToTestimonialSlide(idx);
      resetTestimonialsAutoplayTimer();
    }
  });

  testimonialsCarouselEl?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToTestimonialSlide(testimonialsCarouselState.slideIndex - 1);
      resetTestimonialsAutoplayTimer();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToTestimonialSlide(testimonialsCarouselState.slideIndex + 1);
      resetTestimonialsAutoplayTimer();
    }
  });

  const pauseOnInteract = () => {
    testimonialsCarouselState.isHoveredOrFocused = true;
    resetTestimonialsAutoplayTimer();
  };
  const resumeAfterInteract = () => {
    testimonialsCarouselState.isHoveredOrFocused = false;
    resetTestimonialsAutoplayTimer();
  };

  testimonialsCarouselEl?.addEventListener("mouseenter", pauseOnInteract);
  testimonialsCarouselEl?.addEventListener("mouseleave", resumeAfterInteract);
  testimonialsCarouselEl?.addEventListener("focusin", pauseOnInteract);
  testimonialsCarouselEl?.addEventListener("focusout", resumeAfterInteract);
  document.addEventListener("visibilitychange", resetTestimonialsAutoplayTimer);

  if (typeof IntersectionObserver !== "undefined" && testimonialsCarouselEl) {
    const visObserver = new IntersectionObserver(
      (entries) => {
        testimonialsCarouselState.isInViewport = entries.some((e) => e.isIntersecting);
        resetTestimonialsAutoplayTimer();
      },
      { threshold: 0.25 },
    );
    visObserver.observe(testimonialsCarouselEl);
  }

  window.addEventListener("resize", () => {
    const nextPerSlide = getTestimonialsPerSlide();
    if (nextPerSlide !== testimonialsCarouselState.perSlide) {
      renderTestimonialsCarousel();
    }
  });
}

function initializeEditorialInteractions() {
  collectionsGrid?.addEventListener("click", (event) => {
    const card = event.target.closest("[data-collection-category]");
    if (!card) return;
    appState.category = card.dataset.collectionCategory || "All";
    renderCategories();
    loadCatalogFromServer({ syncFilters: true });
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
    loadCatalogFromServer({ syncFilters: true });
    document
      .getElementById("restaurants-section")
      ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  wireAccordionBehavior(faqAccordionEl);

  faqViewAllBtn?.addEventListener("click", () => {
    openModal({
      eyebrow: "QUESTIONS & ANSWERS",
      title: "All Marketplace FAQs",
      bodyHTML: `
        <div class="faq-accordion" id="modal-faq-accordion">
          ${FAQ_ITEMS.map((item, idx) => buildFaqItemHTML(item, idx === 0, "modal-")).join("")}
        </div>
      `,
    });
    const modalAccordion = document.getElementById("modal-faq-accordion");
    if (modalAccordion) wireAccordionBehavior(modalAccordion);
  });
}

// FAVORITES VIEW

function renderFavoritesView() {
  if (!favoritesContent) return;
  const favItems = appState.favorites.items || [];

  const favOffers = favItems
    .filter((f) => f.itemType === "meal" && f.meal)
    .map((f) => normalizeMealOffer(f.meal));
  const favRestaurants = favItems
    .filter((f) => f.itemType === "restaurant" && f.restaurant)
    .map((f) => normalizeRestaurant(f.restaurant));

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
        <h3>${escapeHTML(tr("favoritesEmptyTitle"))}</h3>
        <p>${escapeHTML(tr("favoritesEmptyBody"))}</p>
        <button type="button" class="button button-primary" data-go-home>
          ${escapeHTML(tr("favoritesDiscoverBtn"))}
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
        <h2>${escapeHTML(trf("savedMealsHeading", { count: favOffers.length }))}</h2>
        ${
          favOffers.length
            ? `<div class="meal-grid">${favOffers.map(createOfferCardHTML).join("")}</div>`
            : `<p class="favorites-empty-line">${escapeHTML(tr("mealsEmptyTitle"))}</p>`
        }
      </div>
    `;
  }
  if (showRestaurants) {
    html += `
      <div class="favorites-group">
        <h2>${escapeHTML(trf("savedRestaurantsHeading", { count: favRestaurants.length }))}</h2>
        ${
          favRestaurants.length
            ? `<div class="restaurant-grid">${favRestaurants.map(createRestaurantCardHTML).join("")}</div>`
            : `<p class="favorites-empty-line">${escapeHTML(tr("restaurantsEmptyTitle"))}</p>`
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

// MULTI-RESTAURANT CART VIEW

function renderCartView() {
  if (!cartContent) return;
  const groups = appState.cart.groups || [];
  const totals = appState.cart.totals || {
    groupCount: 0,
    itemsSubtotal: 0,
    deliveryFee: 0,
    finalTotal: 0,
    totalItemCount: 0,
  };

  if (!groups.length) {
    cartContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>
        <h3>${escapeHTML(tr("cartEmptyTitle"))}</h3>
        <p>${escapeHTML(tr("cartEmptyBody"))}</p>
        <button type="button" class="button button-primary" id="cart-browse-btn">
          ${escapeHTML(tr("browseRestaurantsBtn"))}
        </button>
      </div>
    `;
    document
      .getElementById("cart-browse-btn")
      ?.addEventListener("click", () => navigateToView("home", "restaurants-section"));
    return;
  }

  const groupsHTML = groups
    .map((group) => {
      const linesHTML = group.items
        .map(
          (line) => `
          <article class="cart-line-card" data-cart-offer="${escapeHTML(line.mealId)}">
            <img src="${escapeHTML(line.mealImage)}" alt="${escapeHTML(line.mealName)}" class="cart-line-img" />
            <div class="cart-line-info">
              <h3>${escapeHTML(line.mealName)}</h3>
              <span class="cart-unit-price">${escapeHTML(tr("cartUnitPrice"))} ${escapeHTML(money(line.unitPrice))}</span>
            </div>
            <div class="cart-line-controls">
              <div class="qty-stepper" role="group" aria-label="${escapeHTML(line.mealName)}">
                <button
                  type="button"
                  class="qty-btn"
                  data-cart-dec="${escapeHTML(line.mealId)}"
                  ${line.quantity <= MIN_ITEM_QTY ? "disabled" : ""}
                >
                  <i class="fa-solid fa-minus" aria-hidden="true"></i>
                </button>
                <span class="qty-value">${line.quantity}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-cart-inc="${escapeHTML(line.mealId)}"
                  ${line.quantity >= MAX_ITEM_QTY ? "disabled" : ""}
                >
                  <i class="fa-solid fa-plus" aria-hidden="true"></i>
                </button>
              </div>
              <span class="cart-line-subtotal">${escapeHTML(money(line.lineSubtotal))}</span>
              <button
                type="button"
                class="cart-remove-btn"
                data-cart-remove="${escapeHTML(line.mealId)}"
                aria-label="${escapeHTML(line.mealName)}"
              >
                <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
              </button>
            </div>
          </article>
        `,
        )
        .join("");

      return `
        <section class="cart-restaurant-group" aria-label="${escapeHTML(group.restaurantName)}">
          <div class="cart-restaurant-banner">
            <div class="cart-restaurant-id">
              <img src="${escapeHTML(group.restaurantLogo)}" alt="${escapeHTML(group.restaurantName)}" />
              <div>
                <strong>${escapeHTML(group.restaurantName)}</strong>
                <span>${escapeHTML(group.restaurantArea)}</span>
              </div>
            </div>
            <button
              type="button"
              class="button button-outline button-sm"
              data-cart-clear-group="${escapeHTML(group.restaurantId)}"
            >
              ${escapeHTML(tr("cartRemoveGroup"))}
            </button>
          </div>

          <div class="cart-items-list">${linesHTML}</div>

          <div class="cart-group-footer">
            <span>${escapeHTML(tr("cartGroupSubtotal"))} (${group.totalItemCount}): <strong>${escapeHTML(money(group.itemsSubtotal))}</strong></span>
            <span>${escapeHTML(tr("cartGroupDelivery"))}: <strong>${escapeHTML(money(group.deliveryFee))}</strong></span>
            <span>${escapeHTML(tr("cartGroupOrderTotal"))}: <strong>${escapeHTML(money(group.orderTotal))}</strong></span>
          </div>
        </section>
      `;
    })
    .join("");

  const groupRowsHTML = groups
    .map(
      (group) => `
      <div class="summary-row">
        <span>${escapeHTML(group.restaurantName)} (${group.totalItemCount})</span>
        <strong>${escapeHTML(money(group.itemsSubtotal))}</strong>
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
        <h2>${escapeHTML(tr("cartSummaryHeading"))}</h2>
        ${
          totals.groupCount > 1
            ? `<div class="notice-box notice-info cart-multi-banner">
                <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
                <div>
                  <strong>${escapeHTML(trf("cartMultiOrderTitle", { count: totals.groupCount }))}</strong>
                  <p>${escapeHTML(trf("cartMultiOrderDesc", { count: totals.groupCount, fee: money(FIXED_DELIVERY_FEE) }))}</p>
                </div>
              </div>`
            : ""
        }
        ${groupRowsHTML}
        <div class="summary-row">
          <span>${escapeHTML(trf("cartCombinedSubtotal", { count: totals.totalItemCount }))}</span>
          <strong>${escapeHTML(money(totals.itemsSubtotal))}</strong>
        </div>
        <div class="summary-row">
          <span>${escapeHTML(trf("cartDeliveryFees", { count: totals.groupCount, fee: money(FIXED_DELIVERY_FEE) }))}</span>
          <strong>${escapeHTML(money(totals.deliveryFee))}</strong>
        </div>
        <div class="summary-total">
          <span>${escapeHTML(tr("cartOverallTotal"))}</span>
          <strong>${escapeHTML(money(totals.finalTotal))}</strong>
        </div>

        <div class="summary-actions">
          <button type="button" class="button button-primary" id="cart-proceed-checkout-btn">
            ${escapeHTML(tr("cartProceedCheckout"))}
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
          <button type="button" class="button button-outline" id="cart-clear-btn">
            ${escapeHTML(tr("cartClearEntire"))}
          </button>
        </div>
      </aside>
    </div>
  `;
}

function applyCartResult(res) {
  appState.cart = {
    items: res.items || [],
    groups: res.groups || [],
    totals: res.totals || {
      groupCount: 0,
      itemsSubtotal: 0,
      deliveryFee: 0,
      finalTotal: 0,
      totalItemCount: 0,
    },
  };
  updateNavBadges();
  renderCartView();
}

function initializeCartView() {
  cartContent?.addEventListener("click", async (event) => {
    if (!appState.currentUser) return;

    const decBtn = event.target.closest("[data-cart-dec]");
    if (decBtn) {
      const mealId = decBtn.dataset.cartDec;
      const item = appState.cart.items.find((i) => i.mealId === mealId);
      if (item && item.quantity > MIN_ITEM_QTY) {
        const res = await updateCartItemQuantity(mealId, item.quantity - 1);
        if (res.ok) applyCartResult(res);
      }
      return;
    }

    const incBtn = event.target.closest("[data-cart-inc]");
    if (incBtn) {
      const mealId = incBtn.dataset.cartInc;
      const item = appState.cart.items.find((i) => i.mealId === mealId);
      if (item && item.quantity < MAX_ITEM_QTY) {
        const res = await updateCartItemQuantity(mealId, item.quantity + 1);
        if (res.ok) applyCartResult(res);
      }
      return;
    }

    const removeBtn = event.target.closest("[data-cart-remove]");
    if (removeBtn) {
      const mealId = removeBtn.dataset.cartRemove;
      const existing = appState.cart.items.find((i) => i.mealId === mealId);
      const res = await removeCartItem(mealId);
      if (res.ok) {
        applyCartResult(res);
        showToast(trf("toastRemovedFromCart", { meal: existing?.mealName || "" }), "success");
      }
      return;
    }

    const clearGroupBtn = event.target.closest("[data-cart-clear-group]");
    if (clearGroupBtn) {
      const restId = clearGroupBtn.dataset.cartClearGroup;
      const rest = getRestaurantById(restId);
      const res = await removeRestaurantFromCart(restId);
      if (res.ok) {
        applyCartResult(res);
        showToast(trf("toastRemovedRestaurant", { restaurant: rest?.name || "" }), "info");
      }
      return;
    }

    if (event.target.closest("#cart-clear-btn")) {
      openModal({
        eyebrow: tr("navCart"),
        title: tr("cartClearDialogTitle"),
        bodyHTML: `
          <p class="confirm-dialog-copy">${escapeHTML(tr("cartClearDialogBody"))}</p>
          <div class="detail-actions">
            <button type="button" class="button button-primary" id="confirm-clear-cart-btn">${escapeHTML(tr("cartClearConfirm"))}</button>
            <button type="button" class="button button-outline" data-modal-close>${escapeHTML(tr("cancelBtn"))}</button>
          </div>
        `,
      });
      document
        .getElementById("confirm-clear-cart-btn")
        ?.addEventListener("click", async () => {
          closeModal();
          const res = await clearCart();
          if (res.ok) {
            applyCartResult(res);
            showToast(tr("toastCartCleared"), "success");
          }
        });
      return;
    }

    if (event.target.closest("#cart-proceed-checkout-btn")) {
      navigateToView("checkout");
    }
  });
}

// CHECKOUT VIEW

function renderCheckoutView() {
  if (!checkoutContent) return;
  const user = appState.currentUser;
  if (!user) return;

  const groups = appState.cart.groups || [];
  const totals = appState.cart.totals || {
    groupCount: 0,
    itemsSubtotal: 0,
    deliveryFee: 0,
    finalTotal: 0,
  };
  const hasUnavailableGroup = groups.some(
    (group) => !group.orderable || group.items.some((item) => !item.available),
  );

  if (!groups.length || hasUnavailableGroup) {
    checkoutContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>
        <h3>${escapeHTML(tr("checkoutEmptyTitle"))}</h3>
        <p>${escapeHTML(tr("checkoutEmptyBody"))}</p>
        <button type="button" class="button button-primary" data-go-home>
          ${escapeHTML(tr("browseRestaurantsBtn"))}
        </button>
      </div>
    `;
    checkoutContent
      .querySelector("[data-go-home]")
      ?.addEventListener("click", () => navigateToView("home", "restaurants-section"));
    return;
  }

  const savedAddr = user.address || {};
  const { fullName: userFullName } = splitFullNameParts(user);

  const groupSummariesHTML = groups
    .map((group) => {
      const itemsHTML = group.items
        .map(
          (line) => `
          <div class="summary-line-item">
            <span>${escapeHTML(line.mealName)} × ${line.quantity} (${escapeHTML(money(line.unitPrice))})</span>
            <strong>${escapeHTML(money(line.lineSubtotal))}</strong>
          </div>
        `,
        )
        .join("");

      return `
        <div class="checkout-group-card">
          <div class="checkout-group-head">
            <img src="${escapeHTML(group.restaurantLogo)}" alt="${escapeHTML(group.restaurantName)}" />
            <div><strong>${escapeHTML(group.restaurantName)}</strong></div>
          </div>
          ${itemsHTML}
          <div class="checkout-group-subrow">
            <span>${escapeHTML(tr("checkoutGroupItemsSub"))}</span>
            <span>${escapeHTML(money(group.itemsSubtotal))}</span>
          </div>
          <div class="checkout-group-subrow">
            <span>${escapeHTML(tr("checkoutGroupDeliveryFee"))}</span>
            <span>${escapeHTML(money(group.deliveryFee))}</span>
          </div>
          <div class="checkout-group-total">
            <span>${escapeHTML(tr("checkoutGroupTotal"))}</span>
            <span>${escapeHTML(money(group.orderTotal))}</span>
          </div>
        </div>
      `;
    })
    .join("");

  const orderCountLabel =
    totals.groupCount > 1
      ? trf("placeMultiOrders", { count: totals.groupCount })
      : tr("placeSingleOrder");

  const defaultCity = savedAddr.city || "Alexandria";

  checkoutContent.innerHTML = `
    <div class="checkout-layout">
      <form id="checkout-form" class="checkout-form-card" novalidate>
        <h2>${escapeHTML(tr("checkoutDeliveryHeading"))}</h2>
        <p class="form-required-note checkout-required-note">${escapeHTML(tr("authRequiredNote"))}</p>
        ${
          totals.groupCount > 1
            ? `<div class="notice-box notice-info checkout-multi-banner">
                <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
                <div>
                  <strong>${escapeHTML(trf("checkoutMultiBannerTitle", { count: totals.groupCount }))}</strong>
                  <p>${escapeHTML(trf("checkoutMultiBannerBody", { count: totals.groupCount, fee: money(FIXED_DELIVERY_FEE) }))}</p>
                </div>
              </div>`
            : ""
        }
        <div class="checkout-form-stack">
          <div class="checkout-grid-2">
            <label class="auth-field" id="co-fullname-field" for="co-fullname">
              <span class="field-label-row">
                <span>${escapeHTML(tr("checkoutFullNameLabel"))}</span>
                <span class="required-mark" aria-hidden="true">*</span>
              </span>
              <input id="co-fullname" name="fullName" type="text" required value="${escapeHTML(savedAddr.fullName || userFullName || "")}" />
              <span class="field-error-text" id="co-fullname-error" hidden></span>
            </label>
            <label class="auth-field" id="co-phone-field" for="co-phone">
              <span class="field-label-row">
                <span>${escapeHTML(tr("checkoutPhoneLabel"))}</span>
                <span class="required-mark" aria-hidden="true">*</span>
              </span>
              <input id="co-phone" name="phone" type="tel" dir="ltr" inputmode="tel" required placeholder="${escapeHTML(tr("signupPhonePlaceholder"))}" value="${escapeHTML(savedAddr.phone || user.phone || "")}" />
              <span class="field-error-text" id="co-phone-error" hidden></span>
            </label>
          </div>

          <div class="checkout-grid-2">
            <label class="auth-field" id="co-city-field" for="co-city">
              <span class="field-label-row">
                <span>${escapeHTML(tr("checkoutCityLabel"))}</span>
                <span class="required-mark" aria-hidden="true">*</span>
              </span>
              <input id="co-city" name="city" type="text" required value="${escapeHTML(defaultCity)}" />
              <span class="field-error-text" id="co-city-error" hidden></span>
            </label>
            <label class="auth-field" id="co-area-field" for="co-area">
              <span class="field-label-row">
                <span>${escapeHTML(tr("checkoutAreaLabel"))}</span>
                <span class="required-mark" aria-hidden="true">*</span>
              </span>
              <input id="co-area" name="area" type="text" required placeholder="${escapeHTML(tr("checkoutAreaPlaceholder"))}" value="${escapeHTML(savedAddr.area || "")}" />
              <span class="field-error-text" id="co-area-error" hidden></span>
            </label>
          </div>

          <label class="auth-field" id="co-street-field" for="co-street">
            <span class="field-label-row">
              <span>${escapeHTML(tr("checkoutStreetLabel"))}</span>
              <span class="required-mark" aria-hidden="true">*</span>
            </span>
            <input id="co-street" name="street" type="text" required placeholder="${escapeHTML(tr("checkoutStreetPlaceholder"))}" value="${escapeHTML(savedAddr.street || "")}" />
            <span class="field-error-text" id="co-street-error" hidden></span>
          </label>

          <div class="checkout-grid-2">
            <label class="auth-field" id="co-building-field" for="co-building">
              <span class="field-label-row">
                <span>${escapeHTML(tr("checkoutBuildingLabel"))}</span>
                <span class="required-mark" aria-hidden="true">*</span>
              </span>
              <input id="co-building" name="building" type="text" inputmode="numeric" required placeholder="${escapeHTML(tr("checkoutBuildingPlaceholder"))}" value="${escapeHTML(savedAddr.building || "")}" />
              <span class="field-error-text" id="co-building-error" hidden></span>
            </label>
            <label class="auth-field" id="co-floor-field" for="co-floor">
              <span class="field-label-row">
                <span>${escapeHTML(tr("checkoutFloorLabel"))}</span>
                <span class="optional-tag">${escapeHTML(tr("optionalTag"))}</span>
              </span>
              <input id="co-floor" name="floor" type="text" inputmode="numeric" placeholder="${escapeHTML(tr("checkoutFloorPlaceholder"))}" value="${escapeHTML(savedAddr.floor || "")}" />
              <span class="field-error-text" id="co-floor-error" hidden></span>
            </label>
          </div>

          <label class="auth-field" id="co-apartment-field" for="co-apartment">
            <span class="field-label-row">
              <span>${escapeHTML(tr("checkoutApartmentLabel"))}</span>
              <span class="optional-tag">${escapeHTML(tr("optionalTag"))}</span>
            </span>
            <input id="co-apartment" name="apartment" type="text" inputmode="numeric" placeholder="${escapeHTML(tr("checkoutApartmentPlaceholder"))}" value="${escapeHTML(savedAddr.apartment || "")}" />
            <span class="field-error-text" id="co-apartment-error" hidden></span>
          </label>

          <label class="auth-field" for="co-notes">
            <span class="field-label-row">
              <span>${escapeHTML(tr("checkoutNotesLabel"))}</span>
              <span class="optional-tag">${escapeHTML(tr("optionalTag"))}</span>
            </span>
            <input id="co-notes" name="notes" type="text" placeholder="${escapeHTML(tr("checkoutNotesPlaceholder"))}" />
          </label>

          <div class="payment-method-box">
            <span class="payment-label">${escapeHTML(tr("checkoutPaymentLabel"))}</span>
            <label class="payment-option selected">
              <input type="radio" name="paymentMethod" value="cod" checked />
              <i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i>
              <span>${escapeHTML(tr("paymentCod"))}</span>
            </label>
            <label class="payment-option is-disabled">
              <input type="radio" name="paymentMethod" value="card" disabled />
              <i class="fa-regular fa-credit-card" aria-hidden="true"></i>
              <span>${escapeHTML(tr("paymentCard"))}</span>
              <span class="status-badge status-info payment-soon-badge">${escapeHTML(tr("paymentComingSoon"))}</span>
            </label>
            <p class="disabled-reason-note">${escapeHTML(tr("paymentCardNote"))}</p>
          </div>

          <div class="field-error-text" id="checkout-error" hidden role="alert"></div>

          <button type="submit" class="button button-primary" id="place-order-submit">
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
            ${escapeHTML(orderCountLabel)} · ${escapeHTML(money(totals.finalTotal))}
          </button>
        </div>
      </form>

      <aside class="summary-card">
        <h2>${escapeHTML(tr("checkoutSummaryHeading"))}</h2>
        <div class="checkout-group-list">${groupSummariesHTML}</div>
        <div class="summary-row">
          <span>${escapeHTML(tr("checkoutCombinedItemsSub"))}</span>
          <strong>${escapeHTML(money(totals.itemsSubtotal))}</strong>
        </div>
        <div class="summary-row">
          <span>${escapeHTML(trf("checkoutDeliveryCountLabel", { count: totals.groupCount, unit: totals.groupCount === 1 ? tr("restaurantSingular") : tr("restaurantPlural") }))}</span>
          <strong>${escapeHTML(money(totals.deliveryFee))}</strong>
        </div>
        <div class="summary-total">
          <span>${escapeHTML(tr("checkoutOverallTotal"))}</span>
          <strong>${escapeHTML(money(totals.finalTotal))}</strong>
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
      validate: (val) => {
        const res = validatePersonName(val);
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedNameError(res.code, "firstName") };
      },
    },
    phone: {
      input: document.getElementById("co-phone"),
      wrap: document.getElementById("co-phone-field"),
      error: document.getElementById("co-phone-error"),
      validate: (val) => {
        const res = validateEgyptianPhone(val);
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedPhoneError(res.code) };
      },
    },
    city: {
      input: document.getElementById("co-city"),
      wrap: document.getElementById("co-city-field"),
      error: document.getElementById("co-city-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: tr("valCityRequired") },
    },
    area: {
      input: document.getElementById("co-area"),
      wrap: document.getElementById("co-area-field"),
      error: document.getElementById("co-area-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: tr("valAreaRequired") },
    },
    street: {
      input: document.getElementById("co-street"),
      wrap: document.getElementById("co-street-field"),
      error: document.getElementById("co-street-error"),
      validate: (val) =>
        val.trim()
          ? { valid: true, message: "" }
          : { valid: false, message: tr("valStreetRequired") },
    },
    building: {
      input: document.getElementById("co-building"),
      wrap: document.getElementById("co-building-field"),
      error: document.getElementById("co-building-error"),
      validate: (val) => {
        const res = validateNumericAddressField(val, { required: true, allowZero: false });
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedAddressNumberError(res.code) };
      },
    },
    floor: {
      input: document.getElementById("co-floor"),
      wrap: document.getElementById("co-floor-field"),
      error: document.getElementById("co-floor-error"),
      validate: (val) => {
        const res = validateNumericAddressField(val, { required: false, allowZero: true });
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedAddressNumberError(res.code) };
      },
    },
    apartment: {
      input: document.getElementById("co-apartment"),
      wrap: document.getElementById("co-apartment-field"),
      error: document.getElementById("co-apartment-error"),
      validate: (val) => {
        const res = validateNumericAddressField(val, { required: false, allowZero: false });
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedAddressNumberError(res.code) };
      },
    },
  };

  const syncCheckoutSubmitState = () => {
    if (!submitBtn || appState.isOrderSubmitting) return;
    submitBtn.disabled = false;
    submitBtn.removeAttribute("aria-disabled");
  };

  const validateCheckoutField = (key, forceShow = false) => {
    const meta = coFieldMeta[key];
    if (!meta?.input) return true;
    const res = meta.validate(meta.input.value || "");
    const shouldShow = forceShow || coSubmitAttempted || coTouched.has(key);

    if (!shouldShow) {
      if (res.valid) {
        coTouched.add(key);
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
    if (String(meta.input.value || "").trim()) validateCheckoutField(key, false);
    meta.input.addEventListener("blur", () => {
      if (
        String(meta.input.value || "").trim().length > 0 ||
        coTouched.has(key) ||
        coSubmitAttempted
      ) {
        coTouched.add(key);
        validateCheckoutField(key);
        syncCheckoutSubmitState();
      }
    });
    meta.input.addEventListener("input", () => {
      if (errorBox) errorBox.hidden = true;
      const rawVal = String(meta.input.value || "");
      if (
        (key === "phone" && isPhoneInputMeaningful(rawVal)) ||
        (key !== "phone" && rawVal.trim().length >= 1) ||
        coTouched.has(key)
      ) {
        coTouched.add(key);
      }
      validateCheckoutField(key);
      syncCheckoutSubmitState();
    });
  });
  syncCheckoutSubmitState();

  form?.addEventListener("submit", async (event) => {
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
    const floor = coFieldMeta.floor.input?.value.trim();
    const apartment = coFieldMeta.apartment.input?.value.trim();
    const notes = document.getElementById("co-notes")?.value.trim();

    appState.isOrderSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> ${escapeHTML(tr("placingOrder"))}`;
    }

    try {
      const res = await createOrderFromCart({
        fullName,
        phone,
        city,
        area,
        street,
        building,
        floor,
        apartment,
        notes,
      });

      if (!res.ok || !res.orders?.length) {
        if (errorBox) {
          errorBox.textContent = res.message || tr("checkoutFailedMsg");
          errorBox.hidden = false;
        }
        return;
      }

      appState.cart = {
        items: [],
        groups: [],
        totals: { groupCount: 0, itemsSubtotal: 0, deliveryFee: 0, finalTotal: 0, totalItemCount: 0 },
      };

      // Refresh user address, orders, and notifications from server
      const [meRes] = await Promise.all([
        fetchCurrentUser(),
        syncOrdersAndNotificationsFromServer(),
      ]);
      if (meRes) appState.currentUser = meRes;

      res.orders.forEach((o) => scheduleOrderLifecycle(o));
      showOrderConfirmation(res.orders, res.overallTotal);
    } finally {
      appState.isOrderSubmitting = false;
      if (submitBtn) {
        submitBtn.innerHTML = `<i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${escapeHTML(orderCountLabel)} · ${escapeHTML(money(totals.finalTotal))}`;
      }
      syncCheckoutSubmitState();
    }
  });
}

function showOrderConfirmation(orders, overallTotal) {
  if (!orderConfirmOverlay || !orderConfirmSummary) return;
  clearToastQueue();
  const orderList = Array.isArray(orders) ? orders : [orders].filter(Boolean);
  const titleEl = document.getElementById("order-confirm-title");
  if (titleEl) {
    titleEl.textContent =
      orderList.length > 1
        ? trf("confirmMultiTitle", { count: orderList.length })
        : tr("confirmSingleTitle");
  }

  if (orderList.length === 1) {
    const order = orderList[0];
    const mealsText = order.items.map((item) => `${item.mealName} × ${item.quantity}`).join(", ");
    orderConfirmSummary.innerHTML = `
      <p class="disabled-reason-note confirm-note">${escapeHTML(tr("confirmSingleNote"))}</p>
      <div class="confirm-row"><span>${escapeHTML(tr("confirmOrderNumber"))}</span><strong>${escapeHTML(order.orderNumber)}</strong></div>
      <div class="confirm-row"><span>${escapeHTML(tr("confirmRestaurant"))}</span><strong>${escapeHTML(order.restaurantName)}</strong></div>
      <div class="confirm-row"><span>${escapeHTML(tr("confirmMeals"))}</span><strong>${escapeHTML(mealsText)}</strong></div>
      <div class="confirm-row"><span>${escapeHTML(tr("confirmItemsSubtotal"))}</span><strong>${escapeHTML(money(order.itemsSubtotal))}</strong></div>
      <div class="confirm-row"><span>${escapeHTML(tr("confirmDeliveryFee"))}</span><strong>${escapeHTML(money(order.deliveryFee))}</strong></div>
      <div class="confirm-row"><span>${escapeHTML(tr("confirmFinalTotal"))}</span><strong>${escapeHTML(money(order.finalTotal ?? order.totalPrice))}</strong></div>
      <div class="confirm-row"><span>${escapeHTML(tr("confirmPayment"))}</span><strong>${escapeHTML(tr("paymentCod"))}</strong></div>
    `;
  } else {
    const cardsHTML = orderList
      .map((order) => {
        const mealsText = order.items.map((item) => `${item.mealName} × ${item.quantity}`).join(", ");
        return `
          <div class="order-confirm-group-card">
            <div class="order-confirm-group-head">
              <strong>${escapeHTML(order.orderNumber)} · ${escapeHTML(order.restaurantName)}</strong>
              <strong>${escapeHTML(money(order.finalTotal ?? order.totalPrice))}</strong>
            </div>
            <p class="disabled-reason-note confirm-group-meals">${escapeHTML(mealsText)}</p>
            <p class="disabled-reason-note">${escapeHTML(tr("confirmItemsSubtotal"))}: ${escapeHTML(money(order.itemsSubtotal))} + ${escapeHTML(money(order.deliveryFee))}</p>
          </div>
        `;
      })
      .join("");

    orderConfirmSummary.innerHTML = `
      <div class="order-confirm-list">${cardsHTML}</div>
      <div class="confirm-row confirm-row-spaced">
        <span>${escapeHTML(trf("confirmOverallTotal", { count: orderList.length }))}</span>
        <strong>${escapeHTML(money(overallTotal))}</strong>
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

// MY ORDERS VIEW

function formatOrderAddress(order) {
  const d = order?.deliveryDetails;
  if (!d) return order?.deliveryAddress || "";
  const sep = ", ";
  const bldgPart = d.building ? `Bldg ${d.building}` : "";
  const floorPart = d.floor ? `Floor ${d.floor}` : "";
  const aptPart = d.apartment ? `Apt ${d.apartment}` : "";
  return [
    [d.street, bldgPart].filter(Boolean).join(sep),
    [floorPart, aptPart].filter(Boolean).join(sep),
    d.area,
    d.city,
  ]
    .filter(Boolean)
    .join(sep);
}

function renderOrderTimelineHTML(statusKey) {
  const normalizedStatus = normalizeOrderStatusKey(statusKey);
  const currentIdx = Math.max(
    0,
    ORDER_STATUS_SEQUENCE.findIndex((s) => s.key === normalizedStatus),
  );
  const completedKey = ORDER_STATUS_SEQUENCE[ORDER_STATUS_SEQUENCE.length - 1].key;
  const allCompleted = normalizedStatus === completedKey;

  return `
    <div class="order-timeline" role="list">
      ${ORDER_STATUS_SEQUENCE.map((step, idx) => {
        const meta = getOrderStatusMeta(step.key);
        const stateClass =
          allCompleted || idx < currentIdx
            ? "is-done"
            : idx === currentIdx
              ? "is-current"
              : "";
        return `
          <div class="timeline-step ${stateClass}" role="listitem">
            <span class="timeline-dot">${getOrderStageIconSVG(step.iconKey)}</span>
            <div>
              <div class="timeline-step-title">${escapeHTML(meta.displayLabel)}</div>
              <div class="timeline-step-desc">${escapeHTML(meta.displayMessage)}</div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

async function renderOrdersView(refresh = false) {
  if (!ordersContent) return;
  if (refresh) {
    ordersContent.innerHTML = `<div class="loading-state-inline"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Loading your orders...</span></div>`;
    await syncOrdersAndNotificationsFromServer();
  }

  const orders = appState.orders;
  if (!orders.length) {
    ordersContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-receipt" aria-hidden="true"></i>
        <h3>${escapeHTML(tr("ordersEmptyTitle"))}</h3>
        <p>${escapeHTML(tr("ordersEmptyBody"))}</p>
        <button type="button" class="button button-primary" data-go-home>
          ${escapeHTML(tr("browseRestaurantsBtn"))}
        </button>
      </div>
    `;
    ordersContent
      .querySelector("[data-go-home]")
      ?.addEventListener("click", () => navigateToView("home", "restaurants-section"));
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
                  <img src="${escapeHTML(order.restaurantLogo)}" alt="${escapeHTML(order.restaurantName)}" />
                  <div>
                    <span class="order-number">${escapeHTML(order.orderNumber)} · ${escapeHTML(formatDateTime(order.createdAt, appState.language))}</span>
                    <h3>${escapeHTML(order.restaurantName)}</h3>
                  </div>
                </div>
                <div class="order-card-status-row">
                  <span class="status-badge status-${escapeHTML(meta.tone)}">
                    ${getOrderStageIconSVG(meta.iconKey)}
                    ${escapeHTML(meta.displayLabel)}
                  </span>
                </div>
              </div>

              ${renderOrderTimelineHTML(order.status)}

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
                      <strong>${escapeHTML(money(item.lineSubtotal))}</strong>
                    </div>
                  `,
                    )
                    .join("")}
                </div>
                <div class="order-meta-footer">
                  <span>${escapeHTML(tr("ordersDeliverTo"))} ${escapeHTML(formatOrderAddress(order))}</span>
                  <span>${escapeHTML(trf("ordersTotalWithDelivery", { fee: money(order.deliveryFee ?? FIXED_DELIVERY_FEE) }))} <strong>${escapeHTML(money(order.finalTotal ?? order.totalPrice))}</strong></span>
                </div>
              </div>

              <div class="order-card-footer">
                <button type="button" class="button button-outline button-sm" data-view-order="${escapeHTML(order.id)}">
                  ${escapeHTML(tr("ordersViewReceipt"))}
                </button>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

async function openOrderDetailsModal(orderId) {
  const res = await fetchOrderById(orderId);
  const order = res.ok ? res.order : appState.orders.find((o) => o.id === orderId);
  if (!order) return;

  const meta = getOrderStatusMeta(order.status);
  const itemsHTML = (order.items || [])
    .map(
      (item) => `
      <div>
        <span>${escapeHTML(item.mealName)} × ${item.quantity} (${escapeHTML(money(item.unitPrice))})</span>
        <strong>${escapeHTML(money(item.lineSubtotal))}</strong>
      </div>
    `,
    )
    .join("");

  openModal({
    eyebrow: tr("ordersReceiptEyebrow"),
    title: `${order.orderNumber} — ${order.restaurantName}`,
    bodyHTML: `
      <div class="order-detail-header">
        <div class="order-card-status-row">
          <span class="status-badge status-${escapeHTML(meta.tone)}">
            ${getOrderStageIconSVG(meta.iconKey)}
            ${escapeHTML(meta.displayLabel)}
          </span>
        </div>
        <span class="order-date-label">${escapeHTML(formatDateTime(order.createdAt, appState.language))}</span>
      </div>

      ${renderOrderTimelineHTML(order.status)}

      <div class="order-detail-rows">
        ${itemsHTML}
        <div><span>${escapeHTML(tr("confirmItemsSubtotal"))}</span><strong>${escapeHTML(money(order.itemsSubtotal))}</strong></div>
        <div><span>${escapeHTML(tr("confirmDeliveryFee"))}</span><strong>${escapeHTML(money(order.deliveryFee ?? FIXED_DELIVERY_FEE))}</strong></div>
        <div><span>${escapeHTML(tr("confirmFinalTotal"))}</span><strong>${escapeHTML(money(order.finalTotal ?? order.totalPrice))}</strong></div>
      </div>

      <div class="order-detail-rows">
        <div><span>${escapeHTML(tr("ordersRecipient"))}</span><strong>${escapeHTML(order.customerName)}</strong></div>
        <div><span>${escapeHTML(tr("ordersPhone"))}</span><strong class="ltr-isolate" dir="ltr">${escapeHTML(order.customerPhone)}</strong></div>
        <div><span>${escapeHTML(tr("ordersAddress"))}</span><strong>${escapeHTML(formatOrderAddress(order))}</strong></div>
        ${order.notes ? `<div><span>${escapeHTML(tr("ordersNotes"))}</span><strong>${escapeHTML(order.notes)}</strong></div>` : ""}
        <div><span>${escapeHTML(tr("confirmPayment"))}</span><strong>${escapeHTML(tr("paymentCod"))}</strong></div>
      </div>

      <div class="detail-actions">
        <button type="button" class="button button-primary" data-modal-close>${escapeHTML(tr("closeBtn"))}</button>
      </div>
    `,
  });
}

function initializeOrdersView() {
  ordersContent?.addEventListener("click", (event) => {
    const detailBtn = event.target.closest("[data-view-order]");
    if (detailBtn) openOrderDetailsModal(detailBtn.dataset.viewOrder);
  });
}

// PROFILE VIEW & SIGN OUT

function renderProfileView() {
  if (!profileContent || !appState.currentUser) return;

  const user = appState.currentUser;
  const { firstName, lastName } = splitFullNameParts(user);
  const avatar = AVATAR_ASSETS[user.avatar] || AVATAR_ASSETS.avatar_male;
  const favCount = appState.favorites.meals.length + appState.favorites.restaurants.length;
  const ordersCount = appState.orders.length;
  const isDark = document.body.classList.contains("dark-mode");

  profileContent.innerHTML = `
    <div class="profile-grid">
      <div class="profile-card">
        <div class="profile-identity">
          <img src="${escapeHTML(avatar.src)}" alt="${escapeHTML(avatar.alt)}" class="profile-avatar" />
          <div>
            <h2>${escapeHTML(user.name)}</h2>
            <span class="profile-member-since">${escapeHTML(trf("profileMemberSince", { date: formatShortDate(user.createdAt, appState.language) }))}</span>
          </div>
        </div>

        <dl class="profile-details-list">
          <div>
            <dt><i class="fa-regular fa-envelope" aria-hidden="true"></i> ${escapeHTML(tr("loginEmailLabel"))}</dt>
            <dd class="ltr-isolate" dir="ltr">${escapeHTML(user.email)}</dd>
          </div>
          <div>
            <dt><i class="fa-solid fa-phone" aria-hidden="true"></i> ${escapeHTML(tr("ordersPhone"))}</dt>
            <dd class="ltr-isolate" dir="ltr">${escapeHTML(user.phone)}</dd>
          </div>
        </dl>

        <div class="profile-edit-card">
          <h3>${escapeHTML(tr("profileEditHeading"))}</h3>
          <form id="profile-edit-form" class="profile-edit-form" novalidate>
            <div class="auth-name-grid">
              <label class="auth-field" id="prof-first-field" for="prof-edit-first">
                <span class="field-label-row">
                  <span>${escapeHTML(tr("signupFirstNameLabel"))}</span>
                  <span class="required-mark" aria-hidden="true">*</span>
                </span>
                <input id="prof-edit-first" type="text" required minlength="3" maxlength="40" value="${escapeHTML(firstName)}" />
                <span class="field-error-text" id="prof-first-error" hidden></span>
              </label>

              <label class="auth-field" id="prof-last-field" for="prof-edit-last">
                <span class="field-label-row">
                  <span>${escapeHTML(tr("signupLastNameLabel"))}</span>
                  <span class="required-mark" aria-hidden="true">*</span>
                </span>
                <input id="prof-edit-last" type="text" required minlength="3" maxlength="40" value="${escapeHTML(lastName)}" />
                <span class="field-error-text" id="prof-last-error" hidden></span>
              </label>
            </div>

            <label class="auth-field" id="prof-phone-field" for="prof-edit-phone">
              <span class="field-label-row">
                <span>${escapeHTML(tr("signupPhoneLabel"))}</span>
                <span class="required-mark" aria-hidden="true">*</span>
              </span>
              <input id="prof-edit-phone" type="tel" dir="ltr" inputmode="tel" required value="${escapeHTML(user.phone)}" />
              <span class="field-error-text" id="prof-phone-error" hidden></span>
            </label>

            <button type="submit" class="button button-primary button-sm" id="prof-save-btn">
              <i class="fa-solid fa-check" aria-hidden="true"></i>
              ${escapeHTML(tr("profileSaveChanges"))}
            </button>
          </form>
        </div>
      </div>

      <div class="profile-side-stack">
        <div class="profile-card">
          <h3>${escapeHTML(tr("profileActivityTitle"))}</h3>
          <div class="profile-stats">
            <div class="profile-stat">
              <strong>${favCount}</strong>
              <span>${escapeHTML(tr("profileSavedFavoritesStat"))}</span>
            </div>
            <div class="profile-stat">
              <strong>${ordersCount}</strong>
              <span>${escapeHTML(tr("profileOrdersPlacedStat"))}</span>
            </div>
          </div>
        </div>

        <div class="profile-card">
          <h3>${escapeHTML(tr("profileDisplaySessionTitle"))}</h3>
          <div class="profile-actions-stack">
            <button type="button" class="button button-outline" id="profile-theme-toggle">
              ${
                isDark
                  ? `<i class="fa-regular fa-sun" aria-hidden="true"></i> ${escapeHTML(tr("themeSwitchToLight"))}`
                  : `<i class="fa-regular fa-moon" aria-hidden="true"></i> ${escapeHTML(tr("themeSwitchToDark"))}`
              }
            </button>
            <button type="button" class="button button-outline" id="profile-open-settings-btn">
              <i class="fa-solid fa-sliders" aria-hidden="true"></i>
              ${escapeHTML(tr("profileOpenSettings"))}
            </button>
            ${
              user.role === "admin"
                ? `<button type="button" class="button button-outline" id="profile-open-manage-btn">
                    <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
                    Manage Catalog
                  </button>`
                : ""
            }
            <button type="button" class="button button-primary" id="profile-signout-btn">
              <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
              ${escapeHTML(tr("navSignOut"))}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const profForm = document.getElementById("profile-edit-form");
  const profSaveBtn = document.getElementById("prof-save-btn");
  const profTouched = new Set();
  let profSubmitted = false;

  const profMeta = {
    firstName: {
      input: document.getElementById("prof-edit-first"),
      wrap: document.getElementById("prof-first-field"),
      error: document.getElementById("prof-first-error"),
      validate: (v) => {
        const res = validatePersonName(v);
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedNameError(res.code, "firstName") };
      },
    },
    lastName: {
      input: document.getElementById("prof-edit-last"),
      wrap: document.getElementById("prof-last-field"),
      error: document.getElementById("prof-last-error"),
      validate: (v) => {
        const res = validatePersonName(v);
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedNameError(res.code, "lastName") };
      },
    },
    phone: {
      input: document.getElementById("prof-edit-phone"),
      wrap: document.getElementById("prof-phone-field"),
      error: document.getElementById("prof-phone-error"),
      validate: (v) => {
        const res = validateEgyptianPhone(v);
        return res.valid
          ? { valid: true, message: "" }
          : { valid: false, message: getLocalizedPhoneError(res.code) };
      },
    },
  };

  const syncProfBtn = () => {
    if (!profSaveBtn) return;
    const hasErr = Object.keys(profMeta).some((k) => {
      const tracked = profSubmitted || profTouched.has(k);
      return tracked && !profMeta[k].validate(profMeta[k].input?.value || "").valid;
    });
    profSaveBtn.disabled = hasErr;
  };

  const validateProfField = (k, forceShow = false) => {
    const m = profMeta[k];
    if (!m?.input) return true;
    const res = m.validate(m.input.value || "");
    const shouldShow = forceShow || profSubmitted || profTouched.has(k);
    if (!shouldShow) {
      if (res.valid) {
        profTouched.add(k);
        setFieldValid(m.input, m.error, m.wrap);
      } else {
        clearFieldError(m.input, m.error, m.wrap);
      }
      return res.valid;
    }
    if (!res.valid) {
      setFieldError(m.input, m.error, m.wrap, res.message);
      return false;
    }
    setFieldValid(m.input, m.error, m.wrap);
    return true;
  };

  Object.entries(profMeta).forEach(([k, m]) => {
    m.input?.addEventListener("blur", () => {
      profTouched.add(k);
      validateProfField(k);
      syncProfBtn();
    });
    m.input?.addEventListener("input", () => {
      const raw = String(m.input.value || "");
      if (k === "phone" ? isPhoneInputMeaningful(raw) : raw.trim().length >= 2) {
        profTouched.add(k);
      }
      validateProfField(k);
      syncProfBtn();
    });
  });

  profForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    profSubmitted = true;
    const checks = Object.keys(profMeta).map((k) => ({
      k,
      valid: validateProfField(k, true),
    }));
    const firstBad = checks.find((c) => !c.valid);
    if (firstBad) {
      syncProfBtn();
      profMeta[firstBad.k]?.input?.focus();
      return;
    }

    if (profSaveBtn) profSaveBtn.disabled = true;
    const res = await updateUserProfile({
      firstName: profMeta.firstName.input?.value,
      lastName: profMeta.lastName.input?.value,
      phone: profMeta.phone.input?.value,
    });
    if (profSaveBtn) profSaveBtn.disabled = false;

    if (!res.ok) {
      showToast(res.message || "Could not update profile.", "error");
      return;
    }
    appState.currentUser = res.user;
    updateHeaderProfileControl();
    renderProfileView();
    showToast(tr("profileSavedToast"), "success");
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
    if (event.target.closest("#profile-open-manage-btn")) {
      navigateToView("manage");
      return;
    }
    if (event.target.closest("#profile-signout-btn")) {
      openSignOutDialog();
    }
  });
}

// SETTINGS VIEW

function renderSettingsView() {
  if (!settingsContent) return;

  const isDark = document.body.classList.contains("dark-mode");
  const soundEnabled = appState.notificationSoundEnabled;

  settingsContent.innerHTML = `
    <div class="settings-grid">
      <section class="settings-card" aria-labelledby="settings-appearance-heading">
        <div class="settings-card-header">
          <span class="settings-card-icon"><i class="fa-regular fa-sun" aria-hidden="true"></i></span>
          <div>
            <h2 id="settings-appearance-heading">${escapeHTML(tr("settingsAppearance"))}</h2>
            <p>${escapeHTML(tr("settingsAppearanceDesc"))}</p>
          </div>
        </div>

        <div class="settings-segmented" role="group" aria-label="${escapeHTML(tr("settingsAppearance"))}">
          <button
            type="button"
            class="settings-option-btn ${!isDark ? "is-selected" : ""}"
            data-settings-theme="light"
            aria-pressed="${!isDark}"
          >
            <i class="fa-regular fa-sun" aria-hidden="true"></i>
            ${escapeHTML(tr("settingsLight"))}
          </button>
          <button
            type="button"
            class="settings-option-btn ${isDark ? "is-selected" : ""}"
            data-settings-theme="dark"
            aria-pressed="${isDark}"
          >
            <i class="fa-regular fa-moon" aria-hidden="true"></i>
            ${escapeHTML(tr("settingsDark"))}
          </button>
        </div>
      </section>

      <section class="settings-card" aria-labelledby="settings-sound-heading">
        <div class="settings-card-header">
          <span class="settings-card-icon"><i class="fa-solid fa-volume-high" aria-hidden="true"></i></span>
          <div>
            <h2 id="settings-sound-heading">${escapeHTML(tr("settingsSound"))}</h2>
            <p>${escapeHTML(tr("settingsSoundDesc"))}</p>
          </div>
        </div>

        <div class="settings-segmented" role="group" aria-label="${escapeHTML(tr("settingsSound"))}">
          <button
            type="button"
            class="settings-option-btn ${soundEnabled ? "is-selected" : ""}"
            data-settings-sound="on"
            aria-pressed="${soundEnabled}"
          >
            <i class="fa-solid fa-volume-high" aria-hidden="true"></i>
            ${escapeHTML(tr("settingsSoundEnable"))}
          </button>
          <button
            type="button"
            class="settings-option-btn ${!soundEnabled ? "is-selected" : ""}"
            data-settings-sound="off"
            aria-pressed="${!soundEnabled}"
          >
            <i class="fa-solid fa-volume-xmark" aria-hidden="true"></i>
            ${escapeHTML(tr("settingsSoundDisable"))}
          </button>
        </div>

        <div class="settings-sound-footer">
          <span class="disabled-reason-note">
            ${escapeHTML(soundEnabled ? tr("settingsSoundOnNote") : tr("settingsSoundOffNote"))}
          </span>
          ${
            soundEnabled
              ? `<button type="button" class="button button-outline button-sm" id="settings-test-sound-btn">
                  <i class="fa-solid fa-play" aria-hidden="true"></i>
                  ${escapeHTML(tr("settingsSoundPreview"))}
                </button>`
              : ""
          }
        </div>
      </section>
    </div>
  `;
}

function initializeSettingsView() {
  settingsContent?.addEventListener("click", async (event) => {
    const themeBtn = event.target.closest("[data-settings-theme]");
    if (themeBtn) {
      const nextTheme = themeBtn.dataset.settingsTheme === "dark" ? "dark" : "light";
      applyTheme(nextTheme, true);
      renderSettingsView();
      const modeName = nextTheme === "dark" ? tr("settingsDark") : tr("settingsLight");
      showToast(trf("toastThemeSwitched", { mode: modeName }), "success");
      return;
    }

    const soundBtn = event.target.closest("[data-settings-sound]");
    if (soundBtn) {
      const enabled = soundBtn.dataset.settingsSound === "on";
      appState.notificationSoundEnabled = enabled;
      if (appState.currentUser) {
        await updateUserProfile({ preferences: { notificationSound: enabled } });
      }
      renderSettingsView();
      if (enabled) {
        appState.hasUserInteracted = true;
        playNotificationChime(true);
      }
      showToast(enabled ? tr("toastSoundEnabled") : tr("toastSoundDisabled"), "success");
      return;
    }

    if (event.target.closest("#settings-test-sound-btn")) {
      appState.hasUserInteracted = true;
      playNotificationChime(true);
    }
  });
}

// MANAGE CATALOG CRUD VIEW (Restaurants & Meals)

async function renderManageView(refreshFromServer = false) {
  if (!manageContent) return;

  if (appState.currentUser?.role !== "admin") {
    manageContent.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
        <h3>Administrator Access Required</h3>
        <p>Only authorized administrator accounts can create, edit, or delete catalog restaurants and meals.</p>
        <button type="button" class="button button-primary" id="manage-back-home-btn">
          ${escapeHTML(tr("browseRestaurantsBtn"))}
        </button>
      </div>
    `;
    document
      .getElementById("manage-back-home-btn")
      ?.addEventListener("click", () => navigateToView("home", "restaurants-section"));
    return;
  }

  if (refreshFromServer) {
    manageContent.innerHTML = `<div class="loading-state-inline"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Loading catalog records from MongoDB...</span></div>`;
    const [restRes, mealRes] = await Promise.all([fetchRestaurants(), fetchMeals()]);
    if (restRes.ok) {
      appState.allRestaurants = (restRes.restaurants || []).map(normalizeRestaurant);
      populateReviewRestaurantOptions();
      updatePartnerCountBadges();
    }
    if (mealRes.ok) {
      appState.manageMealsCache = (mealRes.meals || []).map(normalizeMealOffer);
    }
  }

  const isRestaurants = appState.manageTab === "restaurants";
  const q = normalizeText(appState.manageFilter);

  if (isRestaurants) {
    const editing = appState.editingRestaurantId
      ? appState.allRestaurants.find((r) => r.id === appState.editingRestaurantId)
      : null;

    const filteredList = appState.allRestaurants.filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.area.toLowerCase().includes(q),
    );

    const logoOptions = LOCAL_IMAGE_OPTIONS.map(
      (opt) =>
        `<option value="${escapeHTML(opt.value)}" ${(editing?.logo || "./images/3m_samir.jfif") === opt.value ? "selected" : ""}>${escapeHTML(opt.label)}</option>`,
    ).join("");

    manageContent.innerHTML = `
      <div class="manage-layout">
        <form id="manage-restaurant-form" class="manage-form-card" novalidate>
          <h2>${editing ? `Edit Restaurant: ${escapeHTML(editing.name)}` : "Add New Restaurant"}</h2>
          <div class="manage-form-stack">
            <label class="auth-field" for="mr-name">
              <span class="field-label-row"><span>Restaurant Name</span><span class="required-mark">*</span></span>
              <input id="mr-name" type="text" required value="${escapeHTML(editing?.name || "")}" placeholder="e.g. Abou Shakra Alexandria" />
            </label>

            <div class="checkout-grid-2">
              <label class="auth-field" for="mr-cuisine">
                <span class="field-label-row"><span>Cuisine / Type</span><span class="required-mark">*</span></span>
                <input id="mr-cuisine" type="text" required value="${escapeHTML(editing?.cuisine || "")}" placeholder="e.g. Seafood, Burgers" />
              </label>
              <label class="auth-field" for="mr-area">
                <span class="field-label-row"><span>Area / Neighborhood</span><span class="required-mark">*</span></span>
                <input id="mr-area" type="text" required value="${escapeHTML(editing?.area || "")}" placeholder="e.g. Sporting, Stanley" />
              </label>
            </div>

            <label class="auth-field" for="mr-desc">
              <span class="field-label-row"><span>Description</span><span class="required-mark">*</span></span>
              <textarea id="mr-desc" rows="3" required placeholder="Brief description of the restaurant and specialties...">${escapeHTML(editing?.description || "")}</textarea>
            </label>

            <div class="checkout-grid-2">
              <label class="auth-field" for="mr-logo">
                <span class="field-label-row"><span>Logo / Image</span></span>
                <select id="mr-logo">${logoOptions}</select>
              </label>
              <label class="auth-field" for="mr-time">
                <span class="field-label-row"><span>Delivery Time</span></span>
                <input id="mr-time" type="text" value="${escapeHTML(editing?.deliveryTime || "30-45 mins")}" placeholder="30-45 mins" />
              </label>
            </div>

            <div class="checkout-grid-2">
              <label class="auth-field" for="mr-fee">
                <span class="field-label-row"><span>Delivery Fee (EGP)</span></span>
                <input id="mr-fee" type="number" min="0" value="${escapeHTML(String(editing?.deliveryFee ?? 25))}" />
              </label>
              <label class="auth-field" for="mr-rating">
                <span class="field-label-row"><span>Rating (1–5)</span></span>
                <input id="mr-rating" type="number" min="1" max="5" step="0.1" value="${escapeHTML(String(editing?.rating ?? 4.6))}" />
              </label>
            </div>

            <label class="manage-checkbox-row" for="mr-orderable">
              <input id="mr-orderable" type="checkbox" ${editing ? (editing.orderable ? "checked" : "") : "checked"} />
              <span>Available for online ordering</span>
            </label>

            <div class="field-error-text" id="manage-rest-error" hidden role="alert"></div>

            <div class="manage-form-actions">
              <button type="submit" class="button button-primary" id="mr-submit-btn">
                <i class="fa-solid ${editing ? "fa-check" : "fa-plus"}" aria-hidden="true"></i>
                ${editing ? "Update Restaurant" : "Create Restaurant"}
              </button>
              ${
                editing
                  ? `<button type="button" class="button button-outline" id="mr-cancel-edit">Cancel Edit</button>`
                  : ""
              }
            </div>
          </div>
        </form>

        <div class="manage-list-card">
          <div class="manage-list-header">
            <h2>Restaurants (${filteredList.length})</h2>
            <input
              type="search"
              id="manage-filter-input"
              class="manage-filter-input"
              placeholder="Filter restaurants..."
              value="${escapeHTML(appState.manageFilter)}"
            />
          </div>
          <div class="manage-items-stack">
            ${
              filteredList.length
                ? filteredList
                    .map(
                      (r) => `
                  <div class="manage-item-row">
                    <div class="manage-item-main">
                      <img src="${escapeHTML(r.logo)}" alt="${escapeHTML(r.name)}" class="manage-item-thumb" />
                      <div class="manage-item-meta">
                        <strong>${escapeHTML(r.name)}</strong>
                        <span>${escapeHTML(r.cuisine)} · ${escapeHTML(r.area)} · ★ ${escapeHTML(String(r.rating))} · ${r.orderable ? "Orderable" : "Browse Only"}</span>
                      </div>
                    </div>
                    <div class="manage-item-actions">
                      <button type="button" class="button button-outline button-sm" data-edit-restaurant="${escapeHTML(r.id)}">
                        <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Edit
                      </button>
                      <button type="button" class="button button-outline button-sm" data-delete-restaurant="${escapeHTML(r.id)}">
                        <i class="fa-regular fa-trash-can" aria-hidden="true"></i> Delete
                      </button>
                    </div>
                  </div>
                `,
                    )
                    .join("")
                : `<p class="favorites-empty-line">No restaurants match your filter.</p>`
            }
          </div>
        </div>
      </div>
    `;
  } else {
    const editing = appState.editingMealId
      ? appState.manageMealsCache.find((m) => m.id === appState.editingMealId)
      : null;

    const filteredMeals = appState.manageMealsCache.filter(
      (m) =>
        !q ||
        m.mealName.toLowerCase().includes(q) ||
        m.restaurantName.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q),
    );

    const restOptions = appState.allRestaurants
      .map(
        (r) =>
          `<option value="${escapeHTML(r.id)}" ${editing?.restaurantId === r.id ? "selected" : ""}>${escapeHTML(r.name)} (${escapeHTML(r.area)})</option>`,
      )
      .join("");

    const catOptions = MEAL_CATEGORIES.filter((c) => c !== "All")
      .map(
        (c) =>
          `<option value="${escapeHTML(c)}" ${(editing?.category || "Burgers") === c ? "selected" : ""}>${escapeHTML(c)}</option>`,
      )
      .join("");

    const imgOptions = LOCAL_IMAGE_OPTIONS.map(
      (opt) =>
        `<option value="${escapeHTML(opt.value)}" ${(editing?.mealImage || "./images/classic_beef_burger.avif") === opt.value ? "selected" : ""}>${escapeHTML(opt.label)}</option>`,
    ).join("");

    manageContent.innerHTML = `
      <div class="manage-layout">
        <form id="manage-meal-form" class="manage-form-card" novalidate>
          <h2>${editing ? `Edit Meal: ${escapeHTML(editing.mealName)}` : "Add New Meal"}</h2>
          <div class="manage-form-stack">
            <label class="auth-field" for="mm-name">
              <span class="field-label-row"><span>Meal Name</span><span class="required-mark">*</span></span>
              <input id="mm-name" type="text" required value="${escapeHTML(editing?.mealName || "")}" placeholder="e.g. Grilled Kofta Platter" />
            </label>

            <label class="auth-field" for="mm-restaurant">
              <span class="field-label-row"><span>Restaurant</span><span class="required-mark">*</span></span>
              <select id="mm-restaurant" required>
                <option value="">Select a restaurant...</option>
                ${restOptions}
              </select>
            </label>

            <div class="checkout-grid-2">
              <label class="auth-field" for="mm-category">
                <span class="field-label-row"><span>Category</span><span class="required-mark">*</span></span>
                <select id="mm-category" required>${catOptions}</select>
              </label>
              <label class="auth-field" for="mm-price">
                <span class="field-label-row"><span>Price (EGP)</span><span class="required-mark">*</span></span>
                <input id="mm-price" type="number" min="1" required value="${escapeHTML(String(editing?.price ?? ""))}" placeholder="150" />
              </label>
            </div>

            <label class="auth-field" for="mm-desc">
              <span class="field-label-row"><span>Description</span><span class="required-mark">*</span></span>
              <textarea id="mm-desc" rows="3" required placeholder="Ingredients and preparation details...">${escapeHTML(editing?.mealDescription || "")}</textarea>
            </label>

            <label class="auth-field" for="mm-image">
              <span class="field-label-row"><span>Meal Image</span></span>
              <select id="mm-image">${imgOptions}</select>
            </label>

            <label class="manage-checkbox-row" for="mm-available">
              <input id="mm-available" type="checkbox" ${editing ? (editing.available ? "checked" : "") : "checked"} />
              <span>Meal available for ordering</span>
            </label>

            <div class="field-error-text" id="manage-meal-error" hidden role="alert"></div>

            <div class="manage-form-actions">
              <button type="submit" class="button button-primary" id="mm-submit-btn">
                <i class="fa-solid ${editing ? "fa-check" : "fa-plus"}" aria-hidden="true"></i>
                ${editing ? "Update Meal" : "Create Meal"}
              </button>
              ${
                editing
                  ? `<button type="button" class="button button-outline" id="mm-cancel-edit">Cancel Edit</button>`
                  : ""
              }
            </div>
          </div>
        </form>

        <div class="manage-list-card">
          <div class="manage-list-header">
            <h2>Meals (${filteredMeals.length})</h2>
            <input
              type="search"
              id="manage-filter-input"
              class="manage-filter-input"
              placeholder="Filter meals..."
              value="${escapeHTML(appState.manageFilter)}"
            />
          </div>
          <div class="manage-items-stack">
            ${
              filteredMeals.length
                ? filteredMeals
                    .map(
                      (m) => `
                  <div class="manage-item-row">
                    <div class="manage-item-main">
                      <img src="${escapeHTML(m.mealImage)}" alt="${escapeHTML(m.mealName)}" class="manage-item-thumb" />
                      <div class="manage-item-meta">
                        <strong>${escapeHTML(m.mealName)} — ${escapeHTML(money(m.price))}</strong>
                        <span>${escapeHTML(m.restaurantName)} · ${escapeHTML(m.category)} · ${m.available ? "Available" : "Unavailable"}</span>
                      </div>
                    </div>
                    <div class="manage-item-actions">
                      <button type="button" class="button button-outline button-sm" data-edit-meal="${escapeHTML(m.id)}">
                        <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Edit
                      </button>
                      <button type="button" class="button button-outline button-sm" data-delete-meal="${escapeHTML(m.id)}">
                        <i class="fa-regular fa-trash-can" aria-hidden="true"></i> Delete
                      </button>
                    </div>
                  </div>
                `,
                    )
                    .join("")
                : `<p class="favorites-empty-line">No meals match your filter.</p>`
            }
          </div>
        </div>
      </div>
    `;
  }
}

function initializeManageView() {
  manageView?.addEventListener("click", (event) => {
    const tabBtn = event.target.closest("[data-manage-tab]");
    if (tabBtn) {
      appState.manageTab = tabBtn.dataset.manageTab || "restaurants";
      appState.editingRestaurantId = null;
      appState.editingMealId = null;
      appState.manageFilter = "";
      manageView.querySelectorAll("[data-manage-tab]").forEach((btn) => {
        const selected = btn.dataset.manageTab === appState.manageTab;
        btn.classList.toggle("active", selected);
        btn.setAttribute("aria-selected", String(selected));
      });
      renderManageView(true);
    }
  });

  manageContent?.addEventListener("input", (event) => {
    if (event.target.id === "manage-filter-input") {
      appState.manageFilter = event.target.value || "";
      renderManageView(false);
      const nextInput = document.getElementById("manage-filter-input");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    }
  });

  manageContent?.addEventListener("click", (event) => {
    const editRest = event.target.closest("[data-edit-restaurant]");
    if (editRest) {
      appState.editingRestaurantId = editRest.dataset.editRestaurant;
      renderManageView(false);
      return;
    }

    if (event.target.closest("#mr-cancel-edit")) {
      appState.editingRestaurantId = null;
      renderManageView(false);
      return;
    }

    const delRest = event.target.closest("[data-delete-restaurant]");
    if (delRest) {
      const id = delRest.dataset.deleteRestaurant;
      const rest = getRestaurantById(id);
      openModal({
        eyebrow: "CONFIRM DELETE",
        title: `Delete ${rest?.name || "Restaurant"}?`,
        bodyHTML: `
          <p class="confirm-dialog-copy">This permanently removes the restaurant and its menu meals from MongoDB.</p>
          <div class="detail-actions">
            <button type="button" class="button button-primary" id="confirm-del-rest-btn">Delete Restaurant</button>
            <button type="button" class="button button-outline" data-modal-close>Cancel</button>
          </div>
        `,
      });
      document.getElementById("confirm-del-rest-btn")?.addEventListener("click", async () => {
        closeModal();
        const res = await deleteRestaurant(id);
        if (!res.ok) {
          showToast(res.message || "Could not delete restaurant.", "error");
          return;
        }
        if (appState.editingRestaurantId === id) appState.editingRestaurantId = null;
        await Promise.all([renderManageView(true), loadCatalogFromServer({ syncFilters: false })]);
        showToast(res.message || "Restaurant deleted.", "success");
      });
      return;
    }

    const editMeal = event.target.closest("[data-edit-meal]");
    if (editMeal) {
      appState.editingMealId = editMeal.dataset.editMeal;
      renderManageView(false);
      return;
    }

    if (event.target.closest("#mm-cancel-edit")) {
      appState.editingMealId = null;
      renderManageView(false);
      return;
    }

    const delMeal = event.target.closest("[data-delete-meal]");
    if (delMeal) {
      const id = delMeal.dataset.deleteMeal;
      const meal = appState.manageMealsCache.find((m) => m.id === id);
      openModal({
        eyebrow: "CONFIRM DELETE",
        title: `Delete ${meal?.mealName || "Meal"}?`,
        bodyHTML: `
          <p class="confirm-dialog-copy">This permanently deletes the meal from MongoDB.</p>
          <div class="detail-actions">
            <button type="button" class="button button-primary" id="confirm-del-meal-btn">Delete Meal</button>
            <button type="button" class="button button-outline" data-modal-close>Cancel</button>
          </div>
        `,
      });
      document.getElementById("confirm-del-meal-btn")?.addEventListener("click", async () => {
        closeModal();
        const res = await deleteMeal(id);
        if (!res.ok) {
          showToast(res.message || "Could not delete meal.", "error");
          return;
        }
        if (appState.editingMealId === id) appState.editingMealId = null;
        await Promise.all([renderManageView(true), loadCatalogFromServer({ syncFilters: false })]);
        showToast(res.message || "Meal deleted.", "success");
      });
    }
  });

  manageContent?.addEventListener("submit", async (event) => {
    if (event.target.id === "manage-restaurant-form") {
      event.preventDefault();
      const errBox = document.getElementById("manage-rest-error");
      if (errBox) {
        errBox.textContent = "";
        errBox.hidden = true;
      }

      const payload = {
        name: document.getElementById("mr-name")?.value.trim(),
        cuisine: document.getElementById("mr-cuisine")?.value.trim(),
        area: document.getElementById("mr-area")?.value.trim(),
        description: document.getElementById("mr-desc")?.value.trim(),
        logo: document.getElementById("mr-logo")?.value,
        deliveryTime: document.getElementById("mr-time")?.value.trim(),
        deliveryFee: Number(document.getElementById("mr-fee")?.value ?? 25),
        rating: Number(document.getElementById("mr-rating")?.value ?? 4.6),
        orderable: Boolean(document.getElementById("mr-orderable")?.checked),
      };

      const btn = document.getElementById("mr-submit-btn");
      if (btn) btn.disabled = true;

      const isEdit = Boolean(appState.editingRestaurantId);
      const res = isEdit
        ? await updateRestaurant(appState.editingRestaurantId, payload)
        : await createRestaurant(payload);

      if (btn) btn.disabled = false;

      if (!res.ok) {
        if (errBox) {
          errBox.textContent = res.message || "Validation error.";
          errBox.hidden = false;
        }
        showToast(res.message || "Could not save restaurant.", "error");
        return;
      }

      appState.editingRestaurantId = null;
      await Promise.all([renderManageView(true), loadCatalogFromServer({ syncFilters: false })]);
      showToast(
        isEdit ? "Restaurant updated in MongoDB." : "Restaurant created in MongoDB.",
        "success",
      );
      return;
    }

    if (event.target.id === "manage-meal-form") {
      event.preventDefault();
      const errBox = document.getElementById("manage-meal-error");
      if (errBox) {
        errBox.textContent = "";
        errBox.hidden = true;
      }

      const payload = {
        name: document.getElementById("mm-name")?.value.trim(),
        restaurant: document.getElementById("mm-restaurant")?.value,
        category: document.getElementById("mm-category")?.value,
        price: Number(document.getElementById("mm-price")?.value),
        description: document.getElementById("mm-desc")?.value.trim(),
        image: document.getElementById("mm-image")?.value,
        available: Boolean(document.getElementById("mm-available")?.checked),
      };

      const btn = document.getElementById("mm-submit-btn");
      if (btn) btn.disabled = true;

      const isEdit = Boolean(appState.editingMealId);
      const res = isEdit
        ? await updateMeal(appState.editingMealId, payload)
        : await createMeal(payload);

      if (btn) btn.disabled = false;

      if (!res.ok) {
        if (errBox) {
          errBox.textContent = res.message || "Validation error.";
          errBox.hidden = false;
        }
        showToast(res.message || "Could not save meal.", "error");
        return;
      }

      appState.editingMealId = null;
      await Promise.all([renderManageView(true), loadCatalogFromServer({ syncFilters: false })]);
      showToast(isEdit ? "Meal updated in MongoDB." : "Meal created in MongoDB.", "success");
    }
  });
}

// SIGN OUT DIALOG

function openSignOutDialog() {
  openModal({
    eyebrow: tr("signOutEyebrow"),
    title: tr("signOutTitle"),
    bodyHTML: `
      <p class="confirm-dialog-copy">Your registered account, saved favorites, cart, and order history remain safely stored in MongoDB. You can sign back in anytime.</p>
      <div class="detail-actions">
        <button type="button" class="button button-primary" id="confirm-signout-btn">
          <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
          ${escapeHTML(tr("navSignOut"))}
        </button>
        <button type="button" class="button button-outline" data-modal-close>
          ${escapeHTML(tr("cancelBtn"))}
        </button>
      </div>
    `,
  });

  document.getElementById("confirm-signout-btn")?.addEventListener("click", async () => {
    closeModal();
    closeProfileDropdown();
    closeNotificationsPanel();
    closeMobileNavDrawer();
    clearOrderTimers();
    clearToastQueue();
    await logoutAccount();

    appState.currentUser = null;
    appState.pendingDestination = null;
    appState.favoritesTab = "all";
    appState.surpriseAttempts = 0;
    appState.surpriseMeal = null;
    appState.cart = {
      items: [],
      groups: [],
      totals: { groupCount: 0, itemsSubtotal: 0, deliveryFee: 0, finalTotal: 0, totalItemCount: 0 },
    };
    appState.favorites = { restaurants: [], meals: [], items: [] };
    appState.orders = [];
    appState.notifications = [];
    appState.welcomeVisitImageSelected = false;

    [
      favoritesContent,
      cartContent,
      checkoutContent,
      ordersContent,
      profileContent,
      settingsContent,
      manageContent,
      notificationsListEl,
    ].forEach((el) => {
      if (el) el.innerHTML = "";
    });

    updateGuestAuthChrome();
    updateNavBadges();
    showWelcomeScreen();
    showToast(tr("signOutWelcomeToast"), "info");
  });
}

// BOOTSTRAP

async function initializeApp() {
  if (window.__FESEKAA_BOOTED__) return;
  window.__FESEKAA_BOOTED__ = true;

  appState.language = "en";
  applyDocumentDirection("en");
  syncStaticTranslations();
  setWelcomeImage();
  initializeTheme();

  const markInteracted = () => {
    appState.hasUserInteracted = true;
  };
  document.addEventListener("pointerdown", markInteracted, { once: true });
  document.addEventListener("keydown", markInteracted, { once: true });

  const currentYear = document.getElementById("current-year");
  if (currentYear) currentYear.textContent = String(new Date().getFullYear());

  renderEditorialSections();
  initializeAuthHandlers();
  initializeProfileDropdown();
  initializeNotificationsUI();
  initializeMobileDrawer();
  initializeNavigation();
  initializeScrollSpy();
  initializeDiscoveryControls();
  initializeSurpriseMe();
  initializeEditorialInteractions();
  initializeTestimonialsCarousel();
  initializeReviewForm();
  initializeFavoritesView();
  initializeCartView();
  initializeOrdersView();
  initializeProfileView();
  initializeSettingsView();
  initializeManageView();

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
  const existingUser = await fetchCurrentUser();
  appState.currentUser = existingUser;

  if (existingUser) {
    await openAuthenticatedApp(requested?.view ? requested : { view: "home" });
  } else if (requested?.view) {
    appState.pendingDestination = requested;
    openAuthScreen("login");
    showToast(getAuthPromptMessage(requested), "info");
  } else if (requested?.authMode) {
    openAuthScreen(requested.authMode);
  } else {
    showWelcomeScreen();
  }

  runInitialSplash();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp, { once: true });
} else {
  initializeApp();
}
