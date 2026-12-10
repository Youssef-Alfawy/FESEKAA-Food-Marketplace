// Theme service - Start

import { t } from "../i18n/localization.js";
import { escapeHTML } from "../utils/helpers.js";

export function readPreferenceTheme() {
  const preboot =
    typeof window !== "undefined" ? window.__FESEKAA_PREBOOT__ : null;
  if (preboot && typeof preboot.readThemeCookie === "function") {
    return preboot.readThemeCookie();
  }
  return document.documentElement.classList.contains("dark-mode")
    ? "dark"
    : "light";
}

export function savePreferenceTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  const preboot =
    typeof window !== "undefined" ? window.__FESEKAA_PREBOOT__ : null;
  if (preboot && typeof preboot.writeThemeCookie === "function") {
    preboot.writeThemeCookie(normalized);
  }
}

function syncDocumentThemeMeta(theme) {
  const preboot =
    typeof window !== "undefined" ? window.__FESEKAA_PREBOOT__ : null;
  if (preboot && typeof preboot.applyDocumentThemeMeta === "function") {
    return preboot.applyDocumentThemeMeta(theme);
  }

  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark-mode", isDark);
  if (document.body) {
    document.body.classList.toggle("dark-mode", isDark);
  }
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", isDark ? "#12100E" : "#FFF9F3");
  }
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.setAttribute("content", isDark ? "dark" : "light");
  }
  return isDark;
}

export function applyTheme(
  theme,
  persist = true,
  { language = "en", themeButtons = [], onAfterApply = null } = {},
) {
  const isDark = syncDocumentThemeMeta(theme);

  const label = isDark
    ? t("themeSwitchToLight", "Switch to light mode", language)
    : t("themeSwitchToDark", "Switch to dark mode", language);

  themeButtons.forEach((button) => {
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-checked", String(isDark));
    button.setAttribute("title", label);
  });

  if (persist) {
    savePreferenceTheme(isDark ? "dark" : "light");
  }

  const targetThemeValue = isDark ? "dark" : "light";
  document
    .querySelectorAll('input[name="loginAppearance"], input[name="signupAppearance"]')
    .forEach((radio) => {
      radio.checked = radio.value === targetThemeValue;
    });

  const profileThemeBtn = document.getElementById("profile-theme-toggle");
  if (profileThemeBtn) {
    profileThemeBtn.innerHTML = isDark
      ? `<i class="fa-regular fa-sun" aria-hidden="true"></i> ${escapeHTML(t("themeSwitchToLight", "Switch to light mode", language))}`
      : `<i class="fa-regular fa-moon" aria-hidden="true"></i> ${escapeHTML(t("themeSwitchToDark", "Switch to dark mode", language))}`;
  }

  if (typeof onAfterApply === "function") {
    onAfterApply(isDark ? "dark" : "light", persist);
  }
}

export function initializeTheme({
  themeButtons = [],
  getLanguage = () => "en",
  onAfterApply = null,
} = {}) {
  applyTheme(readPreferenceTheme(), false, {
    language: getLanguage(),
    themeButtons,
  });

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isDark = document.documentElement.classList.contains("dark-mode");
      applyTheme(isDark ? "light" : "dark", true, {
        language: getLanguage(),
        themeButtons,
        onAfterApply,
      });
    });
  });
}

// Theme service - End
