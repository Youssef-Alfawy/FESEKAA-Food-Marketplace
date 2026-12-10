// Reviews Fetch API service

import { apiRequest } from "./api.js";

export async function fetchReviews(restaurantId = "") {
  const qs = restaurantId ? `?restaurant=${encodeURIComponent(restaurantId)}` : "";
  return apiRequest(`/reviews${qs}`);
}

export async function submitReview(payload) {
  return apiRequest("/reviews", {
    method: "POST",
    body: payload,
  });
}
