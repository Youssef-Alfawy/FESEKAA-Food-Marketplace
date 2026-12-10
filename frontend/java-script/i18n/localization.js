// Localization module (English-only LTR) - Start

export const SUPPORTED_LANGUAGES = Object.freeze([
  {
    code: "en",
    name: "English",
    dir: "ltr",
    active: true,
    statusLabel: "Active",
  },
]);

export const DEFAULT_LANGUAGE = "en";

export const UI_STRINGS = Object.freeze({
  en: {
    langOptionEnglish: "English",

    // Theme Toggle
    themeSwitchToDark: "Switch to dark mode",
    themeSwitchToLight: "Switch to light mode",

    // Welcome Page
    welcomeEyebrow: "ALEXANDRIA’S CURATED FOOD MARKETPLACE",
    welcomeHeadlineTop: "Good Food.",
    welcomeHeadlineAccent: "More to Discover.",
    welcomeDescription:
      "Explore Alexandria’s restaurants, discover meals worth trying, and find your next favorite in one place.",
    welcomeExploreRestaurants: "Explore Restaurants",
    welcomeBrowseMeals: "Browse Meals",
    welcomeSignInPrompt: "Already have an account?",
    welcomeSignInAction: "Sign In",
    welcomeCreateAccount: "Create Account",
    welcomePillar1: "Local Partners",
    welcomePillar2: "Multi-Restaurant Cart",
    welcomePillar3: "Cash on Delivery",
    welcomeGalleryPill: "Alexandria · Sporting to El Max",
    welcomeGalleryAlt: "Curated dish from Alexandria’s food scene",

    // Auth Gate Prompts
    guestGateToast:
      "Sign in or join FESEKAA to browse restaurants, save favorites, or place orders.",
    guestExploreRestaurantsPrompt:
      "Sign in or join FESEKAA to explore Alexandria’s restaurants.",
    guestBrowseMealsPrompt:
      "Sign in or join FESEKAA to browse meals across Alexandria.",

    // Auth Shared & Login
    authBack: "Back",
    authRequiredNote: "Fields marked with * are required.",
    optionalTag: "(Optional)",
    loginEyebrow: "WELCOME BACK TO FESEKAA",
    loginTitle: "Welcome Back",
    loginSubtitle: "Sign in to continue your FESEKAA experience.",
    loginEmailLabel: "Email Address",
    loginEmailPlaceholder: "Enter your email address",
    loginPasswordLabel: "Password",
    loginPasswordPlaceholder: "Enter your password",
    loginRememberMe: "Remember Me",
    loginForgotPassword: "Forgot Password?",
    loginSubmit: "Sign In",
    loginSubmitting: "Signing In...",
    loginSwitchPrompt: "New to FESEKAA?",
    loginSwitchAction: "Join FESEKAA",

    // Signup
    signupEyebrow: "YOUR NEXT FAVOURITE IS CLOSER",
    signupTitle: "Become Part of FESEKAA",
    signupSubtitle: "Join FESEKAA and discover your favorite food across Alexandria.",
    signupFirstNameLabel: "First Name",
    signupFirstNamePlaceholder: "Enter your first name",
    signupLastNameLabel: "Last Name",
    signupLastNamePlaceholder: "Enter your last name",
    signupEmailLabel: "Email Address",
    signupEmailPlaceholder: "Enter your email address",
    signupPhoneLabel: "Phone Number (Egyptian Mobile)",
    signupPhonePlaceholder: "01*********",
    signupPasswordLabel: "Password",
    signupPasswordPlaceholder: "At least 8 characters",
    signupConfirmLabel: "Confirm Password",
    signupConfirmPlaceholder: "Re-enter your password",
    signupAvatarLegend: "Choose Your Avatar",
    signupAvatarHint: "Select one avatar to complete your profile.",
    avatarMale: "Male",
    avatarFemale: "Female",
    signupPrefsLegend: "Your Preferences",
    signupPrefsHint: "Choose how FESEKAA looks and reads after you sign up.",
    signupAppearanceLabel: "Appearance",
    signupLanguageLabel: "Language",
    signupSubmit: "Join FESEKAA",
    signupSubmitting: "Joining FESEKAA...",
    signupSwitchPrompt: "Already have an account?",
    signupSwitchAction: "Sign In",
    authAsideKicker: "ALEXANDRIA, SERVED DIFFERENTLY",
    authAsideHeadingLine1: "Good food",
    authAsideHeadingLine2: "brings us",
    authAsideHeadingAccent: "together.",
    authAsideBody:
      "Discover local favourites, follow your cravings, and find something wonderful around the corner.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    showConfirmPassword: "Show confirm password",
    hideConfirmPassword: "Hide confirm password",

    // Unified Validation Messages
    valFieldRequired: "This field is required.",
    valFirstNameRequired: "First name is required.",
    valLastNameRequired: "Last name is required.",
    valFirstNameMin: "First name must contain at least 3 letters.",
    valLastNameMin: "Last name must contain at least 3 letters.",
    valNameMax: "Name cannot exceed 40 characters.",
    valNameInvalid: "Please enter a valid name using letters only.",
    valEmailRequired: "Email address is required.",
    valEmailInvalid: "Please enter a valid email address.",
    valPhoneRequired: "Phone number is required.",
    valPhoneIncomplete: "The phone number is incomplete.",
    valPhoneTooLong: "Phone number has too many digits.",
    valPhoneInvalid: "Enter a valid Egyptian mobile number (e.g., 01012345678 or +20 1012345678).",
    valPasswordRequired: "Password is required.",
    valLoginPasswordRequired: "Password is required.",
    valPasswordMin: "Password must be at least 8 characters.",
    valConfirmRequired: "Please confirm your password.",
    valConfirmMismatch: "Passwords do not match.",
    valAvatarRequired: "Please select an avatar to complete your profile.",
    valDuplicateEmail: "An account with this email already exists. Please sign in instead.",
    valAccountNotFound: "No account was found with that email address. Join FESEKAA to get started.",
    valWrongPassword: "Incorrect password. Please try again.",
    valCityRequired: "City / Governorate is required.",
    valAreaRequired: "Area / District is required.",
    valStreetRequired: "Street address is required.",
    valBuildingRequired: "Building number is required.",
    valAddressDigitsOnly: "Use numbers only (no letters or symbols).",
    valAddressInvalidNumber: "Enter a valid number.",
    valAddressTooLong: "Number is too long.",

    // Navigation
    navHome: "Home",
    navSurpriseMe: "Surprise Me",
    navFaq: "FAQ",
    navFavorites: "Favorites",
    navOrders: "My Orders",
    navProfile: "Profile",
    navSettings: "Settings",
    navCart: "Your Cart",
    navNotifications: "Order Notifications",
    navSignOut: "Sign Out",
    navMenuTitle: "More",
    navOpenMenu: "Open navigation menu",
    navCloseMenu: "Close navigation menu",
    navAccountMenu: "Open account menu",
    navBackHome: "Back to Home",

    // Notifications Panel
    notificationsTitle: "Order Notifications",
    notificationsSub: "In-app updates",
    notificationsMarkAll: "Mark all read",
    notificationsClear: "Clear",
    notificationsEmpty:
      "No order notifications yet. Place an order to receive in-app status updates.",

    // Home Sections
    heroEyebrow: "ALEXANDRIA, YOUR TABLE IS READY",
    heroTitleTop: "Good food.",
    heroTitleAccent: "Great discoveries.",
    heroBody:
      "Find local favourites, explore restaurant menus, and order your cravings across Alexandria.",
    heroPrimaryCta: "Explore Restaurants",
    heroSecondaryCta: "Surprise Me",
    heroNoteSub: "Curated Alexandria kitchens, bakeries & cafés",

    aboutEyebrow: "ABOUT FESEKAA",
    aboutTitle: "Crafted for Alexandria’s food scene",
    aboutBody:
      "FESEKAA brings together independent restaurants, coastal seafood kitchens, neighborhood bakeries, and classic breakfast spots across Alexandria. Compare dishes side by side, save your favorites, and order Cash on Delivery across multiple restaurants in one cart with transparent EGP pricing.",
    aboutBadgeLabel: "Local Partners",

    surpriseEyebrow: "FESEKAA ORIGINAL EXPERIENCE",
    surpriseKicker: "SURPRISE ME",
    surpriseTitleTop: "Discover Your Next",
    surpriseTitleAccent: "Craving.",
    surpriseBody:
      "Let FESEKAA suggest an available dish from our Alexandria partners when you cannot decide what to enjoy next.",
    surpriseBtn: "Surprise Me",
    surpriseAttemptsDefault: "You have 3 chances to discover something unexpected.",
    surpriseAttemptsRemainingSingular: "1 chance remaining.",
    surpriseAttemptsRemainingPlural: "{count} chances remaining.",
    surpriseAttemptsUsedUp: "All 3 mystery reveals used. Enjoy your final discovery.",
    surpriseCaption: "Mystery seal — reveal an offer",
    surpriseRevealedBadge: "MYSTERY REVEALED",
    surpriseRevealedHeading: "Your next craving has been revealed.",
    surpriseRevealedSub: "Inspect its details or add this exact offer straight to your cart.",
    surpriseDiscoveryEyebrow: "YOUR DISCOVERY",
    surpriseFrom: "From",
    surpriseViewDetails: "View Details",
    surpriseRevealAnother: "Reveal Another",
    surpriseNoEligible: "No eligible meal offers are available for a surprise right now.",

    searchEyebrow: "FIND YOUR NEXT FAVOURITE",
    searchHeading: "What are you craving?",
    searchPlaceholder: "Search restaurants, areas, meals, or categories...",
    searchClear: "Clear search",
    sortCurated: "Sort: Curated Mix",
    sortNameAsc: "Sort: A–Z",
    sortNameDesc: "Sort: Z–A",
    sortPriceAsc: "Price: Low–High",
    sortPriceDesc: "Price: High–Low",
    searchResultsSummary: "{restaurants} {rLabel} and {offers} {oLabel} match your selection.",
    restaurantSingular: "restaurant",
    restaurantPlural: "restaurants",
    mealOfferSingular: "meal offer",
    mealOfferPlural: "meal offers",

    categoriesEyebrow: "BROWSE BY CRAVING",
    categoriesHeading: "Explore Categories",

    restaurantsEyebrow: "LOCAL PLACES, GOOD TASTE",
    restaurantsHeading: "Featured Restaurants",
    restaurantsDesc: "Explore Alexandria’s independent restaurants, bakeries, and cafés.",
    viewAllRestaurants: "View All Restaurants ({count})",
    showFeaturedRestaurants: "Show Featured",
    restaurantsEmptyTitle: "No restaurants found",
    restaurantsEmptyBody: "Try another search or category to discover more places.",
    resetFilters: "Reset Search & Filters",

    mealsEyebrow: "WORTH A TASTE",
    mealsHeading: "Popular Meals",
    mealsDesc: "Browse restaurant-specific dishes, compare offer prices, and add to cart.",
    viewAllMeals: "View All Meals ({count})",
    showFewerMeals: "Show Fewer Meals",
    mealsEmptyTitle: "No meals found",
    mealsEmptyBody: "Try another search or category to find your next favourite.",

    highlightsEyebrow: "MARKETPLACE FEATURES",
    highlightsHeading: "Designed for effortless food discovery",
    highlightsDesc:
      "Built around real local restaurant menus, clear EGP pricing, and account-scoped ordering.",

    neighborhoodsEyebrow: "ALEXANDRIA AREAS",
    neighborhoodsHeading: "Explore flavors across neighborhoods",
    neighborhoodsDesc:
      "Filter restaurants and dishes across Sporting, Raml Station, Attarin, Stanley, El Bahriya, and beyond.",
    neighborhoodCaptionMainTitle: "Alexandria",
    neighborhoodCaptionMainSub: "From Raml Station classics to El Max coastal kitchens",
    neighborhoodCaptionCoastal: "Coastal Dining",
    neighborhoodCaptionBreakfast: "Morning Classics",

    faqEyebrow: "QUESTIONS & ANSWERS",
    faqHeading: "Frequently Asked Questions",
    faqDesc:
      "Everything you need to know about browsing menus, multi-restaurant carts, Cash on Delivery, and account preferences.",
    faqMediaEyebrow: "HELPFUL ANSWERS",
    faqMediaTitle: "Ordering with clarity",

    // Restaurant & Meal Cards & Modals
    statusAvailableOrdering: "Available for ordering",
    statusMenuPending: "Menu pending",
    statusOrderingUnavailable: "Ordering unavailable",
    statusAvailable: "Available",
    statusUnavailable: "Unavailable",
    cardViewMenu: "View menu",
    cardBrowseDetails: "Browse details",
    actionBuyNow: "Buy Now",
    actionAddToCart: "Add to Cart",
    actionDetails: "Details",
    actionAddShort: "Add",
    saveToFavorites: "Save to Favorites",
    savedInFavorites: "Saved in Favorites",
    favoriteAddedToast: "{name} saved to your favorites.",
    favoriteRemovedToast: "{name} removed from your favorites.",

    modalRestaurantEyebrow: "RESTAURANT PROFILE",
    modalBrowseOnlyTitle: "Browse menu only",
    modalBrowseOnlyBody:
      "Ordering is currently disabled for {name}. You can explore its listing and save it to Favorites.",
    restaurantInfoHeading: "Restaurant Information",
    restaurantInfoBody:
      "Looking for the latest updates? Please contact the restaurant directly.",
    modalMenuTitle: "Restaurant Menu ({count})",
    modalMenuPendingNote:
      "Menu items for {name} are pending verification and will appear once confirmed.",

    modalMealEyebrow: "MEAL OFFER DETAILS",
    allergyInfoHeading: "Allergy Information",
    allergyInfoFallback:
      "Verified allergen details are not listed for {meal}. Please contact {restaurant} directly to confirm ingredients and preparation methods before ordering.",
    modalQuantity: "Quantity",
    modalViewRestaurant: "View Restaurant",
    modalOrderingDisabledNote: "Ordering is currently unavailable for {name}.",

    // Favorites
    favoritesEyebrow: "SAVED BY YOU",
    favoritesHeading: "Your Favorites",
    favoritesDesc: "Restaurants and meals saved to your FESEKAA account.",
    favoritesTabAll: "All Saved",
    favoritesTabMeals: "Saved Meals",
    favoritesTabRestaurants: "Saved Restaurants",
    favoritesEmptyTitle: "No saved favorites yet",
    favoritesEmptyBody: "Tap the heart icon on any restaurant or meal to save it here for quick access.",
    favoritesDiscoverBtn: "Discover Food in Alexandria",
    savedMealsHeading: "Saved Meal Offers ({count})",
    savedRestaurantsHeading: "Saved Restaurants ({count})",

    // Cart
    cartEyebrow: "YOUR ORDER BASKET",
    cartHeading: "Your Cart",
    cartDesc:
      "Meals are grouped by restaurant. Each restaurant creates its own independent order with a fixed 25 EGP delivery fee.",
    continueBrowsing: "Continue Browsing",
    cartEmptyTitle: "Your cart is empty",
    cartEmptyBody: "Browse our Alexandria restaurants and add your favourite dishes to get started.",
    browseRestaurantsBtn: "Browse Restaurants",
    cartRemoveGroup: "Remove Restaurant",
    cartUnitPrice: "Unit price:",
    cartGroupSubtotal: "Subtotal",
    cartGroupDelivery: "Delivery",
    cartGroupOrderTotal: "Order Total",
    cartSummaryHeading: "Cart Summary",
    cartMultiOrderTitle: "{count} Separate Orders",
    cartMultiOrderDesc:
      "Checkout creates {count} independent restaurant orders, each with its own {fee} delivery fee.",
    cartCombinedSubtotal: "Combined Items Subtotal ({count})",
    cartDeliveryFees: "Delivery Fees ({count} × {fee})",
    cartOverallTotal: "Overall Total",
    cartProceedCheckout: "Proceed to Checkout",
    cartClearEntire: "Clear Entire Cart",
    cartClearDialogTitle: "Clear your cart?",
    cartClearDialogBody: "Removing all items will empty your entire basket across all restaurants.",
    cartClearConfirm: "Clear Cart",
    cancelBtn: "Cancel",
    closeBtn: "Close",
    toastAddedToCartTitle: "Added to Cart",
    toastAddedToCartMsg: "{meal} ({restaurant}) added to your cart.",
    toastRemovedFromCart: "{meal} removed from your cart.",
    toastRemovedRestaurant: "Removed {restaurant} items from your cart.",
    toastCartCleared: "Your cart has been cleared.",
    toastItemUnavailable: "This item is currently unavailable.",

    // Checkout
    checkoutEyebrow: "DELIVERY & PAYMENT",
    checkoutHeading: "Checkout",
    checkoutDesc: "Enter your delivery details in Alexandria and review your final total.",
    checkoutBackCart: "Back to Cart",
    checkoutEmptyTitle: "No eligible items for checkout",
    checkoutEmptyBody: "Add available dishes from an orderable restaurant before checking out.",
    checkoutDeliveryHeading: "Delivery Details",
    checkoutMultiBannerTitle: "{count} Independent Restaurant Orders",
    checkoutMultiBannerBody:
      "Your basket contains items from {count} restaurants. Placing checkout creates {count} separate orders, each billed with its own {fee} delivery fee.",
    checkoutFullNameLabel: "Recipient Full Name",
    checkoutPhoneLabel: "Phone Number (Egyptian Mobile)",
    checkoutCityLabel: "City / Governorate",
    checkoutAreaLabel: "Area / District",
    checkoutAreaPlaceholder: "e.g. Smouha, Sporting, Stanley",
    checkoutStreetLabel: "Street Address",
    checkoutStreetPlaceholder: "Street name and landmark",
    checkoutBuildingLabel: "Building Number",
    checkoutBuildingPlaceholder: "e.g. 14",
    checkoutFloorLabel: "Floor Number",
    checkoutFloorPlaceholder: "e.g. 3",
    checkoutApartmentLabel: "Apartment Number",
    checkoutApartmentPlaceholder: "e.g. 12",
    checkoutNotesLabel: "Additional Notes",
    checkoutNotesPlaceholder: "Delivery instructions",
    checkoutPaymentLabel: "Payment Method",
    paymentCod: "Cash on Delivery",
    paymentCodNote: "Pay cash upon delivery.",
    paymentCard: "Card Payment",
    paymentComingSoon: "Coming Soon",
    paymentCardNote: "Online card payment is coming soon. Cash on Delivery is ready for your order.",
    checkoutSummaryHeading: "Checkout Summary",
    checkoutGroupItemsSub: "Items Subtotal",
    checkoutGroupDeliveryFee: "Delivery Fee",
    checkoutGroupTotal: "Order Total",
    checkoutCombinedItemsSub: "Combined Items Subtotal",
    checkoutDeliveryCountLabel: "Delivery Fees ({count} {unit})",
    checkoutOverallTotal: "Overall Checkout Total",
    placeSingleOrder: "Place Order",
    placeMultiOrders: "Place {count} Orders",
    placingOrder: "Placing Order...",
    checkoutFailedMsg: "Could not complete your order. Please verify your cart items.",
    checkoutCartChangedErr:
      "One or more items in your cart became unavailable. Please review your cart.",

    // Order Confirmation
    confirmBadge: "Order Confirmed",
    confirmSingleTitle: "Your order has been placed.",
    confirmMultiTitle: "{count} Separate Orders Placed.",
    confirmSingleNote: "Your order has been registered by FESEKAA.",
    confirmOrderNumber: "Order Number",
    confirmRestaurant: "Restaurant",
    confirmMeals: "Meals",
    confirmItemsSubtotal: "Items Subtotal",
    confirmDeliveryFee: "Delivery Fee",
    confirmFinalTotal: "Final Total",
    confirmPayment: "Payment",
    confirmOverallTotal: "Overall Checkout Total ({count} Orders)",
    confirmViewOrders: "View My Orders",
    confirmDoneBtn: "Continue Browsing",

    // Orders
    ordersEyebrow: "ORDER HISTORY",
    ordersHeading: "My Orders",
    ordersDesc: "Every order, from the moment it's placed to the moment it arrives.",
    ordersEmptyTitle: "No orders yet",
    ordersEmptyBody: "Explore Alexandria’s restaurants and add a meal to place your first order.",
    ordersDeliverTo: "Deliver to:",
    ordersTotalWithDelivery: "Total (incl. {fee} delivery):",
    ordersViewReceipt: "View Receipt",
    ordersReceiptEyebrow: "ORDER RECEIPT",
    ordersRecipient: "Recipient",
    ordersPhone: "Phone",
    ordersAddress: "Address",
    ordersNotes: "Notes",
    ordersPrintReceipt: "Print Receipt",

    // Profile
    profileEyebrow: "ACCOUNT & PREFERENCES",
    profileHeading: "Your Profile",
    profileDesc: "Manage your FESEKAA account details and appearance preferences.",
    profileMemberSince: "Member since {date}",
    profileEditHeading: "Edit Account Details",
    profileSaveChanges: "Save Changes",
    profileSavedToast: "Profile details updated.",
    profileActivityTitle: "Activity Summary",
    profileSavedFavoritesStat: "Saved Favorites",
    profileOrdersPlacedStat: "Orders Placed",
    profileDisplaySessionTitle: "Display & Session",
    profileOpenSettings: "Open Settings",

    // Settings
    settingsEyebrow: "PREFERENCES",
    settingsHeading: "Settings",
    settingsDesc: "Manage your appearance theme and notification sound preferences.",
    settingsAppearance: "Appearance",
    settingsAppearanceDesc: "Choose Light or Dark theme for your FESEKAA experience.",
    settingsLight: "Light",
    settingsDark: "Dark",
    settingsSound: "Notification Sound",
    settingsSoundDesc: "Play a subtle in-app chime when order notifications arrive. Enabled by default for new users.",
    settingsSoundEnable: "Enable sound",
    settingsSoundDisable: "Disable sound",
    settingsSoundOnNote: "Sound enabled for new order notifications after interaction.",
    settingsSoundOffNote: "Notification sound is currently disabled.",
    settingsSoundPreview: "Preview Chime",
    toastThemeSwitched: "Appearance switched to {mode} mode.",
    toastSoundEnabled: "Notification sound enabled.",
    toastSoundDisabled: "Notification sound disabled.",

    // Sign out dialog
    signOutEyebrow: "SESSION",
    signOutTitle: "Sign out of FESEKAA?",
    signOutBody:
      "Your registered account, saved favorites, cart, and order history remain safely stored in your FESEKAA account. You can sign back in anytime.",
    signOutWelcomeToast: "You have signed out.",
    toastAccountCreated: "Welcome to FESEKAA, {name}.",
    toastSignedIn: "Welcome back, {name}.",

    // Footer
    footerTagline: "Discover Alexandria’s food scene and find your next favorite bite.",
    footerNavTitle: "Navigation",
    footerDetailsTitle: "Marketplace Details",
    footerLoc: "Alexandria, Egypt",
    footerCodRule: "Cash on Delivery · Fixed 25 EGP delivery fee per order",
    footerCartRule: "Multi-restaurant cart with independent orders",
    footerRights: "All rights reserved.",
  },

});

export function getLanguageMeta() {
  return SUPPORTED_LANGUAGES[0];
}

export function t(key, fallback = "") {
  const enDict = UI_STRINGS.en;
  if (enDict && Object.prototype.hasOwnProperty.call(enDict, key)) {
    return enDict[key];
  }
  return fallback;
}

export function tf(key, vars = {}, _langCode = DEFAULT_LANGUAGE, fallback = "") {
  let str = t(key, fallback);
  if (vars && typeof vars === "object") {
    Object.entries(vars).forEach(([k, val]) => {
      str = str.replace(new RegExp("\\{" + k + "\\}", "g"), String(val ?? ""));
    });
  }
  return str;
}

export function localizeRestaurant(restaurant) {
  return restaurant || null;
}

export function localizeMeal(meal) {
  if (!meal) return null;
  return {
    ...meal,
    displayCategories: Array.isArray(meal.categories) ? meal.categories : [],
  };
}

export function localizeCategory(cat) {
  return cat;
}

export function applyDocumentDirection() {
  const meta = SUPPORTED_LANGUAGES[0];
  const preboot =
    typeof window !== "undefined" ? window.__FESEKAA_PREBOOT__ : null;
  if (preboot && typeof preboot.applyDocumentDirectionAttrs === "function") {
    preboot.applyDocumentDirectionAttrs("en");
  } else if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  }
  return meta;
}

// Localization module - End
