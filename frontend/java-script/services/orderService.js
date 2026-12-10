// Orders Fetch API service

import { apiRequest } from "./api.js";

export async function fetchOrders() {
  return apiRequest("/orders");
}

export async function fetchOrderById(id) {
  return apiRequest(`/orders/${encodeURIComponent(id)}`);
}

export async function createOrderFromCart(payload) {
  return apiRequest("/orders", {
    method: "POST",
    body: payload,
  });
}

export async function updateOrderStatus(id, status) {
  return apiRequest(`/orders/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: { status },
  });
}
