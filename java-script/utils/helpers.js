/**
 * Shared utility helpers for sanitization, validation, formatting, and sorting.
 */

export function escapeHTML(value) {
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

export function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

export function normalizeEmail(email) {
  return String(email ?? "")
    .trim()
    .toLowerCase();
}

export function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

/**
 * Validates and normalizes Egyptian mobile numbers:
 * - Local 11-digit format: 010, 011, 012, or 015 followed by 8 digits
 * - International format: +20 or 0020 followed by 10, 11, 12, or 15 and 8 digits
 * - Allows spaces, hyphens, and parentheses as separators
 */
export function validateEgyptianPhone(phone) {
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

export function isValidPhone(phone) {
  return validateEgyptianPhone(phone).valid;
}

export function normalizeEgyptianPhone(phone) {
  const res = validateEgyptianPhone(phone);
  return res.valid ? res.normalized : String(phone ?? "").trim();
}

export function formatCountdownMs(remainingMs) {
  const clamped = Math.max(0, Math.ceil(Number(remainingMs) / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function sortByName(items, property, ascending = true) {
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
export function formatPriceEGP(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric < 0) return "0 EGP";
  const rounded = Math.round(numeric * 100) / 100;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(2)} EGP`;
}

export function generateId(prefix = "id") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDate(isoString) {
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
export function buildVariedOfferOrder(offers) {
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
