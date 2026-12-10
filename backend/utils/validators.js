// Shared backend validation helpers matching Phase 1 validation rules

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

function validatePersonName(value) {
  const cleaned = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!cleaned) return { valid: false, code: "required", cleaned: "" };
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

function validateEgyptianPhone(phone) {
  const raw = String(phone ?? "").trim();
  if (!raw) return { valid: false, code: "required", normalized: "" };
  if (!/^\+?[\d\s\-().]+$/.test(raw) || raw.indexOf("+", 1) !== -1) {
    return { valid: false, code: "invalid_chars", normalized: "" };
  }
  const compact = raw.replace(/[\s\-().]/g, "");
  if (/^01[0125]\d{8}$/.test(compact)) {
    return { valid: true, code: "ok", normalized: `+20${compact.slice(1)}` };
  }
  if (/^\+201[0125]\d{8}$/.test(compact)) {
    return { valid: true, code: "ok", normalized: compact };
  }
  if (/^00201[0125]\d{8}$/.test(compact)) {
    return { valid: true, code: "ok", normalized: `+20${compact.slice(4)}` };
  }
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
    (/^00201[0125]\d*$/.test(compact) && compact.length < 14)
  ) {
    return { valid: false, code: "incomplete", normalized: "" };
  }
  return { valid: false, code: "invalid", normalized: "" };
}

function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

function validateNumericAddressField(value, { required = false, allowZero = false } = {}) {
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

function escapeRegex(value) {
  return String(value ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  normalizeEmail,
  isValidEmail,
  validatePersonName,
  validateEgyptianPhone,
  normalizeDigits,
  validateNumericAddressField,
  escapeRegex,
};
