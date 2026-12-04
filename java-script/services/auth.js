/**
 * Client-side demo authentication service using LocalStorage.
 * Note: This is a local browser demonstration, not production server authentication.
 */

import { AVATAR_ASSETS } from "../data/catalog.js";
import {
  generateId,
  isValidEmail,
  normalizeEmail,
  validateEgyptianPhone,
} from "../utils/helpers.js";
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from "./storage.js";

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

export function sanitizeAccountForUI(account) {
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

export function getActiveSessionUser() {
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

export function isAuthenticated() {
  return Boolean(getActiveSessionUser());
}

export async function registerDemoAccount({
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

export async function signInDemoAccount({ email, password }) {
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

export function signOutDemoAccount() {
  removeKey(STORAGE_KEYS.SESSION);
}

export const AUTH_LIMITS = Object.freeze({
  MIN_PASSWORD_LENGTH,
});
