// Authentication and account profile Fetch API service

import { apiRequest } from "./api.js";

export const AUTH_LIMITS = Object.freeze({
  MIN_PASSWORD_LENGTH: 8,
});

export async function registerAccount({
  firstName,
  lastName,
  email,
  phone,
  password,
  confirmPassword,
  avatar,
  preferences,
}) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: {
      firstName,
      lastName,
      email,
      phone,
      password,
      confirmPassword,
      avatar,
      preferences,
    },
  });
}

export async function loginAccount({ email, password }) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export async function logoutAccount() {
  return apiRequest("/auth/logout", {
    method: "POST",
  });
}

export async function fetchCurrentUser() {
  const res = await apiRequest("/auth/session");
  if (!res.ok || !res.authenticated) return null;
  return res.user || null;
}

export async function updateUserProfile(patch) {
  return apiRequest("/auth/me", {
    method: "PUT",
    body: patch,
  });
}

export async function requestSurpriseMeal() {
  return apiRequest("/auth/surprise", {
    method: "POST",
  });
}
