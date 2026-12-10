// Meals Fetch API service

import { apiRequest } from "./api.js";

export async function fetchMeals(params = {}) {
  const query = new URLSearchParams();
  if (params.restaurant) query.set("restaurant", params.restaurant);
  if (params.category && params.category !== "All") query.set("category", params.category);
  if (params.search && params.search.trim()) query.set("search", params.search.trim());
  if (params.sort && params.sort !== "featured") query.set("sort", params.sort);
  if (params.available !== undefined) query.set("available", String(params.available));

  const qs = query.toString();
  return apiRequest(`/meals${qs ? `?${qs}` : ""}`);
}

export async function fetchMealById(id) {
  return apiRequest(`/meals/${encodeURIComponent(id)}`);
}

export async function createMeal(payload) {
  return apiRequest("/meals", {
    method: "POST",
    body: payload,
  });
}

export async function updateMeal(id, payload) {
  return apiRequest(`/meals/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
  });
}

export async function deleteMeal(id) {
  return apiRequest(`/meals/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
