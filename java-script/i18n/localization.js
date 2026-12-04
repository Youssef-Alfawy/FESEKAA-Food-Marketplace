/**
 * Localization Architecture (Prepared for English & Eskandarani + Future RTL Support)
 * - Currently keeps the entire UI in English.
 * - Avoids flags and never labels Eskandarani as "Arabic".
 */

export const SUPPORTED_LANGUAGES = Object.freeze([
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

export const DEFAULT_LANGUAGE = "en";

export const UI_STRINGS = Object.freeze({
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

export function getLanguageMeta(langCode = DEFAULT_LANGUAGE) {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === langCode) ||
    SUPPORTED_LANGUAGES[0]
  );
}

export function t(key, fallback = "", langCode = DEFAULT_LANGUAGE) {
  const dict = UI_STRINGS[langCode] || UI_STRINGS[DEFAULT_LANGUAGE];
  if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
    return dict[key];
  }
  return fallback;
}

export function applyDocumentDirection(langCode = DEFAULT_LANGUAGE) {
  const meta = getLanguageMeta(langCode);
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = meta.code === "en" ? "en" : "ar-EG";
    document.documentElement.dir = meta.dir;
  }
  return meta;
}
