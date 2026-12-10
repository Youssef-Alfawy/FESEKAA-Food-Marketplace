// Restaurants Fetch API service

import { apiRequest } from "./api.js";

export async function fetchRestaurants(params = {}) {
  const query = new URLSearchParams();
  if (params.cuisine && params.cuisine !== "All") query.set("cuisine", params.cuisine);
  if (params.category && params.category !== "All") query.set("category", params.category);
  if (params.area && params.area !== "All") query.set("area", params.area);
  if (params.search && params.search.trim()) query.set("search", params.search.trim());
  if (params.sort && params.sort !== "featured") query.set("sort", params.sort);
  if (params.orderable !== undefined) query.set("orderable", String(params.orderable));

  const qs = query.toString();
  return apiRequest(`/restaurants${qs ? `?${qs}` : ""}`);
}

export async function fetchRestaurantById(id) {
  return apiRequest(`/restaurants/${encodeURIComponent(id)}`);
}

export async function createRestaurant(payload) {
  return apiRequest("/restaurants", {
    method: "POST",
    body: payload,
  });
}

export async function updateRestaurant(id, payload) {
  return apiRequest(`/restaurants/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
  });
}

export async function deleteRestaurant(id) {
  return apiRequest(`/restaurants/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
