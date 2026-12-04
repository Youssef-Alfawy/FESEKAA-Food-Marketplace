/**
 * Centralized LocalStorage service with clearly separated keys and safe JSON handling.
 */

export const STORAGE_KEYS = Object.freeze({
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

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function readPreferences() {
  const prefs = readJSON(STORAGE_KEYS.PREFERENCES, {});
  return prefs && typeof prefs === "object" && !Array.isArray(prefs) ? prefs : {};
}

export function savePreferences(patch) {
  const current = readPreferences();
  const next = { ...current, ...patch };
  writeJSON(STORAGE_KEYS.PREFERENCES, next);
  return next;
}

export function readPreferenceTheme() {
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

export function savePreferenceTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  savePreferences({ theme: normalized });
  try {
    localStorage.setItem(STORAGE_KEYS.LEGACY_THEME, normalized);
  } catch {
    // Ignore storage access errors
  }
}

export function readNotificationSoundEnabled() {
  const prefs = readPreferences();
  return prefs.notificationSound === true;
}

export function saveNotificationSoundEnabled(enabled) {
  savePreferences({ notificationSound: Boolean(enabled) });
}

export function readLanguagePreference() {
  const prefs = readPreferences();
  return typeof prefs.language === "string" && prefs.language ? prefs.language : "en";
}
