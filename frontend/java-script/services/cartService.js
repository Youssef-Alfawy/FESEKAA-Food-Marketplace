// Shopping Cart Fetch API service

import { apiRequest } from "./api.js";

export const FIXED_DELIVERY_FEE = 25;
export const MIN_ITEM_QTY = 1;
export const MAX_ITEM_QTY = 20;

export async function fetchCart() {
  return apiRequest("/cart");
}

export async function addToCart(mealId, quantity = 1) {
  return apiRequest("/cart", {
    method: "POST",
    body: { mealId, quantity },
  });
}

export async function updateCartItemQuantity(mealId, quantity) {
  return apiRequest(`/cart/${encodeURIComponent(mealId)}`, {
    method: "PUT",
    body: { quantity },
  });
}

export async function removeCartItem(mealId) {
  return apiRequest(`/cart/${encodeURIComponent(mealId)}`, {
    method: "DELETE",
  });
}

export async function removeRestaurantFromCart(restaurantId) {
  return apiRequest(`/cart/restaurant/${encodeURIComponent(restaurantId)}`, {
    method: "DELETE",
  });
}

export async function clearCart() {
  return apiRequest("/cart", {
    method: "DELETE",
  });
}
