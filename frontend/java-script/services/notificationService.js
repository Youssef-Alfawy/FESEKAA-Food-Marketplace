// Notifications Fetch API service

import { apiRequest } from "./api.js";

export async function fetchNotifications() {
  return apiRequest("/notifications");
}

export async function createNotification(payload) {
  return apiRequest("/notifications", {
    method: "POST",
    body: payload,
  });
}

export async function markNotificationRead(id) {
  return apiRequest(`/notifications/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: { read: true },
  });
}

export async function markAllNotificationsRead() {
  return apiRequest("/notifications/read-all", {
    method: "PUT",
  });
}

export async function clearNotifications() {
  return apiRequest("/notifications", {
    method: "DELETE",
  });
}
