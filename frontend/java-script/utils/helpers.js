// Shared validation and formatting helpers - Start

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
 * Validates First Name / Last Name fields:
 * - Required, trimmed
 * - Accepts English and Arabic letters, spaces, hyphens, apostrophes
 * - Rejects digits, symbols-only, and fewer than 3 valid letter characters
 * - Caps length at 40 characters
 */
export function validatePersonName(value) {
  const cleaned = String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");

  if (!cleaned) {
    return { valid: false, code: "required", cleaned: "" };
  }

  // Reject digits or unexpected punctuation/symbols
  if (!/^[\p{L}\s'\u2019-]+$/u.test(cleaned)) {
    return { valid: false, code: "invalid_chars", cleaned };
  }

  const lettersOnly = cleaned.replace(/[\s'\u2019-]/g, "");
  if (lettersOnly.length < 3) {
    return { valid: false, code: "min_length", cleaned };
  }

  if (cleaned.length > 40) {
    return { valid: false, code: "max_length", cleaned };
  }

  return { valid: true, code: "ok", cleaned };
}

/**
 * Splits a legacy stored full name into { firstName, lastName } safely.
 */
export function splitFullNameParts(account) {
  const explicitFirst = String(account?.firstName ?? "").trim();
  const explicitLast = String(account?.lastName ?? "").trim();
  if (explicitFirst && explicitLast) {
    return {
      firstName: explicitFirst,
      lastName: explicitLast,
      fullName: `${explicitFirst} ${explicitLast}`.trim(),
    };
  }
  const full = String(account?.name ?? "").trim().replace(/\s+/g, " ");
  if (!full) {
    return { firstName: "", lastName: "", fullName: "" };
  }
  const parts = full.split(" ");
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "", fullName: parts[0] };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
    fullName: full,
  };
}

/**
 * Validates and normalizes Egyptian mobile numbers:
 * - Local 11-digit format: 010, 011, 012, or 015 followed by 8 digits
 * - International format: +20 or 0020 followed by 10, 11, 12, or 15 and 8 digits
 * - Allows spaces, hyphens, dots, and parentheses as formatting separators
 */
export function validateEgyptianPhone(phone) {
  const raw = String(phone ?? "").trim();
  if (!raw) {
    return {
      valid: false,
      code: "required",
      normalized: "",
    };
  }

  if (!/^\+?[\d\s\-().]+$/.test(raw) || raw.indexOf("+", 1) !== -1) {
    return {
      valid: false,
      code: "invalid_chars",
      normalized: "",
    };
  }

  const compact = raw.replace(/[\s\-().]/g, "");

  if (/^01[0125]\d{8}$/.test(compact)) {
    return {
      valid: true,
      code: "ok",
      normalized: `+20${compact.slice(1)}`,
    };
  }

  if (/^\+201[0125]\d{8}$/.test(compact)) {
    return {
      valid: true,
      code: "ok",
      normalized: compact,
    };
  }

  if (/^00201[0125]\d{8}$/.test(compact)) {
    return {
      valid: true,
      code: "ok",
      normalized: `+20${compact.slice(4)}`,
    };
  }

  // Classify invalid reasons cleanly so callers show a single accurate localized error
  if (
    (compact.startsWith("01") && compact.length > 11) ||
    (compact.startsWith("+20") && compact.length > 13) ||
    (compact.startsWith("0020") && compact.length > 14)
  ) {
    return { valid: false, code: "too_long", normalized: "" };
  }

  if (
    (/^01[0125]\d*$/.test(compact) && compact.length < 11) ||
    (/^\+201[0125]\d*$/.test(compact) && compact.length < 13) ||
    (/^00201[0125]\d*$/.test(compact) && compact.length < 14) ||
    compact === "0" ||
    compact === "01" ||
    compact === "+" ||
    compact === "+2" ||
    compact === "+20" ||
    compact === "+201" ||
    compact === "00" ||
    compact === "002" ||
    compact === "0020" ||
    compact === "00201"
  ) {
    return { valid: false, code: "incomplete", normalized: "" };
  }

  if (
    /^0[^01]/.test(compact) ||
    /^01[^0125]/.test(compact) ||
    /^\+[^2]/.test(compact) ||
    /^\+2[^0]/.test(compact) ||
    /^\+20[^1]/.test(compact) ||
    /^\+201[^0125]/.test(compact) ||
    /^00201[^0125]/.test(compact) ||
    !/^(0|\+)/.test(compact)
  ) {
    return { valid: false, code: "invalid_prefix", normalized: "" };
  }

  return {
    valid: false,
    code: "invalid",
    normalized: "",
  };
}

export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Validates numeric-only address fields (Building, Floor, Apartment):
 * - Supports both Western (0-9) and Arabic-Indic digits
 * - Rejects English/Arabic letters, symbols, spaces inside, and arbitrary text
 * - Normalizes stored values cleanly to Western digits
 */
export function validateNumericAddressField(
  value,
  { required = false, allowZero = false } = {},
) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return required
      ? { valid: false, code: "required", normalized: "" }
      : { valid: true, code: "ok", normalized: "" };
  }

  const converted = normalizeDigits(raw);
  if (!/^\d+$/.test(converted)) {
    return { valid: false, code: "digits_only", normalized: "" };
  }

  const num = Number(converted);
  if (!Number.isFinite(num) || (!allowZero && num <= 0)) {
    return { valid: false, code: "invalid_number", normalized: "" };
  }

  if (converted.length > 5) {
    return { valid: false, code: "too_long", normalized: "" };
  }

  return { valid: true, code: "ok", normalized: String(num) };
}

export function isValidPhone(phone) {
  return validateEgyptianPhone(phone).valid;
}

export function normalizeEgyptianPhone(phone) {
  const res = validateEgyptianPhone(phone);
  return res.valid ? res.normalized : String(phone ?? "").trim();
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
  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "Today";
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Deterministic interleaving order for food offer browsing.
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
