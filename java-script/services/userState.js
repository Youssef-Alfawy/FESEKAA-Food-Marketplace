/**
 * Account-scoped persistence for Favorites, Orders, and Surprise Me.
 */

import {
  ORDER_STATUS_SEQUENCE,
  ORDER_TOTAL_DURATION_MS,
  RESTAURANTS,
} from "../data/catalog.js";
import { generateId, normalizeEgyptianPhone } from "../utils/helpers.js";
import { groupCartItemsByRestaurant } from "./cart.js";
import { readJSON, STORAGE_KEYS, writeJSON } from "./storage.js";

export const MAX_SURPRISE_ATTEMPTS = 3;

function readUserScopedMap(key) {
  const map = readJSON(key, {});
  return map && typeof map === "object" && !Array.isArray(map) ? map : {};
}

/* ---------------------------------------------------------
   FAVORITES (Meals & Restaurants, deduplicated)
--------------------------------------------------------- */

export function getUserFavorites(userId) {
  if (!userId) return { restaurants: [], meals: [] };
  const map = readUserScopedMap(STORAGE_KEYS.FAVORITES);
  const entry = map[userId] || {};
  return {
    restaurants: Array.isArray(entry.restaurants)
      ? [...new Set(entry.restaurants)]
      : [],
    meals: Array.isArray(entry.meals) ? [...new Set(entry.meals)] : [],
  };
}

export function isFavoriteItem(userId, type, id) {
  const favs = getUserFavorites(userId);
  return type === "restaurant"
    ? favs.restaurants.includes(id)
    : favs.meals.includes(id);
}

export function toggleUserFavorite(userId, type, id) {
  if (!userId || !id) return { added: false, favorites: getUserFavorites(null) };
  const map = readUserScopedMap(STORAGE_KEYS.FAVORITES);
  const current = getUserFavorites(userId);
  const listKey = type === "restaurant" ? "restaurants" : "meals";
  const exists = current[listKey].includes(id);

  const nextList = exists
    ? current[listKey].filter((itemId) => itemId !== id)
    : [...current[listKey], id];

  const updated = {
    ...current,
    [listKey]: [...new Set(nextList)],
  };

  map[userId] = updated;
  writeJSON(STORAGE_KEYS.FAVORITES, map);

  return { added: !exists, favorites: updated };
}

/* ---------------------------------------------------------
   SAVED DELIVERY ADDRESS (Per Account, Editable at Checkout)
--------------------------------------------------------- */

export function getSavedCheckoutAddress(userId) {
  if (!userId) return null;
  const prefs = readJSON(STORAGE_KEYS.PREFERENCES, {});
  return prefs?.addresses?.[userId] || null;
}

export function saveCheckoutAddress(userId, addressData) {
  if (!userId) return;
  const prefs = readJSON(STORAGE_KEYS.PREFERENCES, {});
  const addresses = prefs.addresses || {};
  addresses[userId] = addressData;
  writeJSON(STORAGE_KEYS.PREFERENCES, { ...prefs, addresses });
}

/* ---------------------------------------------------------
   ORDERS (Multi-Restaurant Independent Orders + Time Progression)
--------------------------------------------------------- */

export function getUserOrders(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const list = map[userId];
  if (!Array.isArray(list)) return [];
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function createOrdersFromCart(
  userId,
  {
    cartItems,
    fullName,
    phone,
    city,
    area,
    street,
    building,
    apartment,
    notes,
  },
) {
  if (!userId || !Array.isArray(cartItems) || !cartItems.length) {
    return null;
  }

  // Re-verify every line item is available and its restaurant is orderable
  if (cartItems.some((item) => !item.available)) {
    return null;
  }

  const groups = groupCartItemsByRestaurant(cartItems);
  if (!groups.length) return null;

  for (const group of groups) {
    const rest = RESTAURANTS.find((r) => r.id === group.restaurantId);
    if (!rest || !rest.orderable) {
      return null;
    }
  }

  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  const normalizedPhone = normalizeEgyptianPhone(phone);
  const now = new Date().toISOString();

  const formattedAddress = [
    `${String(street ?? "").trim()}, Bldg ${String(building ?? "").trim()}`,
    apartment ? `Apt/Floor ${String(apartment).trim()}` : "",
    String(area ?? "").trim(),
    String(city ?? "").trim(),
  ]
    .filter(Boolean)
    .join(", ");

  const existingNumbers = existing
    .map((o) => {
      const m = String(o?.orderNumber || "").match(/^FSK-(\d+)$/);
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => Number.isFinite(n));
  const baseOrderSeq = Math.max(1000 + existing.length, ...existingNumbers);

  const createdOrders = groups.map((group, idx) => {
    const rest = RESTAURANTS.find((r) => r.id === group.restaurantId);
    const orderNumber = `FSK-${String(baseOrderSeq + idx + 1)}`;

    return {
      id: generateId("ord"),
      orderNumber,
      restaurantId: group.restaurantId,
      restaurantName: rest?.name || group.restaurantName,
      restaurantArea: rest?.area || group.restaurantArea || "Alexandria",
      restaurantLogo: rest?.logo || group.restaurantLogo || "",
      items: group.items.map((line) => ({
        offerId: line.offerId,
        mealId: line.mealId,
        mealName: line.mealName,
        mealImage: line.mealImage,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        lineSubtotal: line.lineSubtotal,
      })),
      itemsSubtotal: group.itemsSubtotal,
      deliveryFee: group.deliveryFee,
      finalTotal: group.orderTotal,
      totalItemCount: group.totalItemCount,
      customerName: String(fullName ?? "").trim(),
      customerPhone: normalizedPhone,
      deliveryDetails: {
        city: String(city ?? "").trim(),
        area: String(area ?? "").trim(),
        street: String(street ?? "").trim(),
        building: String(building ?? "").trim(),
        apartment: String(apartment ?? "").trim(),
      },
      deliveryAddress: formattedAddress,
      notes: String(notes ?? "").trim(),
      paymentMethod: "Cash on Delivery",
      status: ORDER_STATUS_SEQUENCE[0].key,
      estimatedDurationMs: ORDER_TOTAL_DURATION_MS,
      createdAt: now,
      updatedAt: now,
    };
  });

  // Always prepend brand-new independent order records (never merge with prior orders)
  map[userId] = [...createdOrders.slice().reverse(), ...existing];
  writeJSON(STORAGE_KEYS.ORDERS, map);

  saveCheckoutAddress(userId, {
    fullName: String(fullName ?? "").trim(),
    phone: normalizedPhone,
    city: String(city ?? "").trim(),
    area: String(area ?? "").trim(),
    street: String(street ?? "").trim(),
    building: String(building ?? "").trim(),
    apartment: String(apartment ?? "").trim(),
  });

  const overallTotal = createdOrders.reduce((sum, ord) => sum + ord.finalTotal, 0);
  return { orders: createdOrders, overallTotal };
}

export function updateOrderStatus(userId, orderId, nextStatusKey) {
  if (!userId || !orderId) return null;
  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  let updatedOrder = null;

  map[userId] = existing.map((order) => {
    if (order.id !== orderId) return order;
    updatedOrder = {
      ...order,
      status: nextStatusKey,
      updatedAt: new Date().toISOString(),
    };
    return updatedOrder;
  });

  if (updatedOrder) {
    writeJSON(STORAGE_KEYS.ORDERS, map);
  }
  return updatedOrder;
}

export function syncElapsedOrdersForUser(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.ORDERS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  if (!existing.length) return [];

  const nowMs = Date.now();
  const transitions = [];
  let changed = false;

  map[userId] = existing.map((order) => {
    const createdMs = new Date(order.createdAt).getTime();
    if (!Number.isFinite(createdMs)) return order;
    const elapsedMs = Math.max(0, nowMs - createdMs);

    let targetIdx = 0;
    for (let i = 0; i < ORDER_STATUS_SEQUENCE.length; i += 1) {
      if (elapsedMs >= ORDER_STATUS_SEQUENCE[i].delayMs) {
        targetIdx = i;
      }
    }

    const currentIdx = ORDER_STATUS_SEQUENCE.findIndex(
      (s) => s.key === order.status,
    );
    const effectiveCurrentIdx = currentIdx === -1 ? 0 : currentIdx;

    if (targetIdx > effectiveCurrentIdx) {
      const nextStep = ORDER_STATUS_SEQUENCE[targetIdx];
      const updated = {
        ...order,
        status: nextStep.key,
        updatedAt: new Date().toISOString(),
      };
      changed = true;
      transitions.push({ order: updated, step: nextStep });
      return updated;
    }
    return order;
  });

  if (changed) {
    writeJSON(STORAGE_KEYS.ORDERS, map);
  }
  return transitions;
}

/* ---------------------------------------------------------
   SURPRISE ME (Offer-backed, 3 attempts per account)
--------------------------------------------------------- */

export function getSurpriseState(userId) {
  if (!userId) {
    return { attempts: 0, offerId: null, mealId: null, restaurantId: null };
  }
  const map = readUserScopedMap(STORAGE_KEYS.SURPRISE_ME);
  const saved = map[userId] || {};
  return {
    attempts: Math.max(
      0,
      Math.min(MAX_SURPRISE_ATTEMPTS, Number(saved.attempts) || 0),
    ),
    offerId: saved.offerId || null,
    mealId: saved.mealId || null,
    restaurantId: saved.restaurantId || null,
  };
}

export function saveSurpriseState(userId, stateSlice) {
  if (!userId) return;
  const map = readUserScopedMap(STORAGE_KEYS.SURPRISE_ME);
  map[userId] = {
    attempts: stateSlice.attempts,
    offerId: stateSlice.offerId,
    mealId: stateSlice.mealId,
    restaurantId: stateSlice.restaurantId,
  };
  writeJSON(STORAGE_KEYS.SURPRISE_ME, map);
}

/* ---------------------------------------------------------
   IN-APP ORDER NOTIFICATIONS (Account-Scoped & Deduplicated)
--------------------------------------------------------- */

const MAX_NOTIFICATIONS_PER_USER = 50;

export function getUserNotifications(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const list = map[userId];
  if (!Array.isArray(list)) return [];
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function addUserNotification(
  userId,
  {
    orderId = "",
    orderNumber = "",
    restaurantName = "",
    restaurantLogo = "",
    title = "",
    message = "",
    tone = "info",
    statusKey = "",
    eventKey = "",
  },
) {
  if (!userId || !message) return { added: false, notification: null, notifications: [] };
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];

  if (eventKey && existing.some((item) => item.eventKey === eventKey)) {
    return { added: false, notification: null, notifications: existing };
  }

  const notification = {
    id: generateId("ntf"),
    orderId,
    orderNumber,
    restaurantName,
    restaurantLogo,
    title,
    message,
    tone,
    statusKey,
    eventKey,
    read: false,
    createdAt: new Date().toISOString(),
  };

  const nextList = [notification, ...existing].slice(0, MAX_NOTIFICATIONS_PER_USER);
  map[userId] = nextList;
  writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);

  return { added: true, notification, notifications: nextList };
}

export function markNotificationRead(userId, notificationId) {
  if (!userId || !notificationId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  let changed = false;

  map[userId] = existing.map((item) => {
    if (item.id === notificationId && !item.read) {
      changed = true;
      return { ...item, read: true };
    }
    return item;
  });

  if (changed) {
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);
  }
  return map[userId];
}

export function markAllNotificationsRead(userId) {
  if (!userId) return [];
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  const existing = Array.isArray(map[userId]) ? map[userId] : [];
  map[userId] = existing.map((item) => ({ ...item, read: true }));
  writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);
  return map[userId];
}

export function clearUserNotifications(userId) {
  if (!userId) return;
  const map = readUserScopedMap(STORAGE_KEYS.NOTIFICATIONS);
  map[userId] = [];
  writeJSON(STORAGE_KEYS.NOTIFICATIONS, map);
}
