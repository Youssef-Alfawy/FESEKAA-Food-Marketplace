/**
 * Centralized Multi-Restaurant Cart & Financial Calculation Service
 * - Supports items from multiple restaurants in a single cart, grouped by restaurant.
 * - Single source of truth for Line Subtotal, Per-Restaurant Items Subtotal, Fixed 25 EGP Delivery Fee per restaurant order, and Overall Total.
 * - Account-scoped LocalStorage persistence to prevent cross-account cart leakage.
 */

import { MEALS, RESTAURANTS, RESTAURANT_OFFERS } from "../data/catalog.js";
import { readJSON, STORAGE_KEYS, writeJSON } from "./storage.js";

export const FIXED_DELIVERY_FEE = 25;
export const MIN_ITEM_QTY = 1;
export const MAX_ITEM_QTY = 20;

function readCartMap() {
  const map = readJSON(STORAGE_KEYS.CART, {});
  return map && typeof map === "object" && !Array.isArray(map) ? map : {};
}

export function getOfferRecord(offerId) {
  const offer = RESTAURANT_OFFERS.find((o) => o.offerId === offerId);
  if (!offer) return null;
  const meal = MEALS.find((m) => m.id === offer.mealId) || null;
  const restaurant = RESTAURANTS.find((r) => r.id === offer.restaurantId) || null;
  if (!meal || !restaurant) return null;
  return { offer, meal, restaurant };
}

export function groupCartItemsByRestaurant(items) {
  const safeItems = Array.isArray(items) ? items : [];
  const groupMap = new Map();

  for (const item of safeItems) {
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const quantity = Math.max(0, Math.floor(Number(item.quantity) || 0));
    if (!item.restaurantId || quantity < MIN_ITEM_QTY) continue;
    const lineSubtotal = unitPrice * quantity;
    const hydratedLine = {
      ...item,
      unitPrice,
      quantity,
      lineSubtotal,
    };

    if (!groupMap.has(item.restaurantId)) {
      const restMeta = RESTAURANTS.find((r) => r.id === item.restaurantId);
      groupMap.set(item.restaurantId, {
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName || restMeta?.name || "Restaurant",
        restaurantLogo: item.restaurantLogo || restMeta?.logo || "",
        restaurantArea: item.restaurantArea || restMeta?.area || "Alexandria",
        orderable: Boolean(restMeta ? restMeta.orderable : item.available),
        items: [],
        itemsSubtotal: 0,
        deliveryFee: FIXED_DELIVERY_FEE,
        orderTotal: 0,
        totalItemCount: 0,
      });
    }

    const group = groupMap.get(item.restaurantId);
    group.items.push(hydratedLine);
    group.itemsSubtotal += lineSubtotal;
    group.totalItemCount += quantity;
    group.orderTotal = group.itemsSubtotal + group.deliveryFee;
  }

  return Array.from(groupMap.values());
}

export function getUserCart(userId) {
  if (!userId) return { items: [], groups: [] };
  const map = readCartMap();
  const saved = map[userId];
  if (!saved || !Array.isArray(saved.items)) {
    return { items: [], groups: [] };
  }

  const validItems = [];
  for (const line of saved.items) {
    const rec = getOfferRecord(line.offerId);
    if (!rec) continue;
    const qty = Math.floor(Number(line.quantity));
    if (!Number.isFinite(qty) || qty < MIN_ITEM_QTY) continue;
    validItems.push({
      offerId: rec.offer.offerId,
      mealId: rec.meal.id,
      restaurantId: rec.restaurant.id,
      mealName: rec.meal.name,
      mealImage: rec.meal.image,
      restaurantName: rec.restaurant.name,
      restaurantLogo: rec.restaurant.logo,
      restaurantArea: rec.restaurant.area,
      unitPrice: rec.offer.price,
      quantity: Math.min(MAX_ITEM_QTY, qty),
      available: Boolean(rec.offer.available && rec.restaurant.orderable),
    });
  }

  return {
    items: validItems,
    groups: groupCartItemsByRestaurant(validItems),
  };
}

function saveUserCart(userId, items) {
  if (!userId) return;
  const map = readCartMap();
  map[userId] = {
    items: items.map((item) => ({
      offerId: item.offerId,
      quantity: item.quantity,
    })),
  };
  writeJSON(STORAGE_KEYS.CART, map);
}

/**
 * Centralized multi-restaurant financial calculation helper.
 * - Groups items by restaurant; each restaurant group has its own 25 EGP delivery fee and order total.
 * - Overall total equals the sum of all independent restaurant order totals.
 */
export function calculateCartTotals(items) {
  const groups = groupCartItemsByRestaurant(items);
  const lines = groups.flatMap((group) => group.items);
  const itemsSubtotal = groups.reduce((sum, g) => sum + g.itemsSubtotal, 0);
  const deliveryFee = groups.reduce((sum, g) => sum + g.deliveryFee, 0);
  const finalTotal = groups.reduce((sum, g) => sum + g.orderTotal, 0);
  const totalItemCount = groups.reduce((sum, g) => sum + g.totalItemCount, 0);

  return {
    lines,
    groups,
    groupCount: groups.length,
    itemsSubtotal,
    deliveryFee,
    finalTotal,
    totalItemCount,
  };
}

export function addOfferToCart(userId, offerId, quantity = 1) {
  if (!userId) return { ok: false, reason: "UNAUTHENTICATED" };
  const rec = getOfferRecord(offerId);
  if (!rec) return { ok: false, reason: "OFFER_NOT_FOUND" };

  if (!rec.restaurant.orderable || !rec.offer.available) {
    return {
      ok: false,
      reason: "UNAVAILABLE",
      message: `${rec.restaurant.name} is currently not accepting orders for this item.`,
    };
  }

  const safeQty = Math.max(
    MIN_ITEM_QTY,
    Math.min(MAX_ITEM_QTY, Math.floor(Number(quantity) || 1)),
  );
  const cart = getUserCart(userId);
  const nextItems = [...cart.items];

  const existingIdx = nextItems.findIndex((item) => item.offerId === offerId);
  if (existingIdx >= 0) {
    nextItems[existingIdx] = {
      ...nextItems[existingIdx],
      quantity: Math.min(MAX_ITEM_QTY, nextItems[existingIdx].quantity + safeQty),
    };
  } else {
    nextItems.push({
      offerId: rec.offer.offerId,
      mealId: rec.meal.id,
      restaurantId: rec.restaurant.id,
      mealName: rec.meal.name,
      mealImage: rec.meal.image,
      restaurantName: rec.restaurant.name,
      restaurantLogo: rec.restaurant.logo,
      restaurantArea: rec.restaurant.area,
      unitPrice: rec.offer.price,
      quantity: safeQty,
      available: true,
    });
  }

  saveUserCart(userId, nextItems);
  return {
    ok: true,
    cart: { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) },
    addedItem: rec,
  };
}

export function updateCartItemQuantity(userId, offerId, nextQuantity) {
  if (!userId) return null;
  const cart = getUserCart(userId);
  const qty = Math.floor(Number(nextQuantity));
  if (!Number.isFinite(qty) || qty < MIN_ITEM_QTY) {
    return removeCartItem(userId, offerId);
  }
  const bounded = Math.min(MAX_ITEM_QTY, qty);
  const nextItems = cart.items.map((item) =>
    item.offerId === offerId ? { ...item, quantity: bounded } : item,
  );
  saveUserCart(userId, nextItems);
  return { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) };
}

export function removeCartItem(userId, offerId) {
  if (!userId) return null;
  const cart = getUserCart(userId);
  const nextItems = cart.items.filter((item) => item.offerId !== offerId);
  saveUserCart(userId, nextItems);
  return { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) };
}

export function clearRestaurantFromCart(userId, restaurantId) {
  if (!userId || !restaurantId) return null;
  const cart = getUserCart(userId);
  const nextItems = cart.items.filter(
    (item) => item.restaurantId !== restaurantId,
  );
  saveUserCart(userId, nextItems);
  return { items: nextItems, groups: groupCartItemsByRestaurant(nextItems) };
}

export function clearUserCart(userId) {
  if (!userId) return;
  saveUserCart(userId, []);
}
