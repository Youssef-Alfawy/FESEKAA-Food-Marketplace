// Favorites Fetch API service

import { apiRequest } from "./api.js";

export async function fetchFavorites() {
  return apiRequest("/favorites");
}

export async function toggleFavorite(itemType, itemId) {
  return apiRequest("/favorites", {
    method: "POST",
    body: { itemType, itemId, toggle: true },
  });
}

export async function removeFavorite(id) {
  return apiRequest(`/favorites/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
