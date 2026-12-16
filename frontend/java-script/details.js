import { fetchRestaurantById } from "./services/restaurantService.js";
import { fetchMealById } from "./services/mealService.js";
import { addToCart, fetchCart } from "./services/cartService.js";
import { toggleFavorite } from "./services/favoriteService.js";

const root = document.getElementById("details-content");
const params = new URLSearchParams(window.location.search);
const type = params.get("type");
const id = params.get("id");
const cartCount = document.getElementById("details-cart-count");

document.body.classList.add("details-page");
const detailsYear = document.getElementById("details-year");
if (detailsYear) detailsYear.textContent = String(new Date().getFullYear());

document.getElementById("details-theme-toggle")?.addEventListener("click", function () {
  const dark = !document.documentElement.classList.contains("dark-mode");
  document.documentElement.classList.toggle("dark-mode", dark);
  document.body.classList.toggle("dark-mode", dark);
  window.__FESEKAA_PREBOOT__?.writeThemeCookie(dark ? "dark" : "light");
});

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}
function imagePath(path) {
  const value = String(path || "").trim();
  if (!value) return "./images/favicon.svg";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  return value.replace(/^\.\//, "./");
}
function money(value) {
  return `${Number(value || 0).toLocaleString("en-EG", { maximumFractionDigits: 2 })} EGP`;
}
function showError(message) {
  root.innerHTML = `<div class="notice-box notice-error" role="alert"><p>${escapeHTML(message)}</p><a href="./index.html">Return to FESEKAA</a></div>`;
}
function announce(message, isError = false, showSignIn = false) {
  const target = document.getElementById("details-action-message");
  if (!target) return;
  target.replaceChildren(document.createTextNode(message));
  if (showSignIn) {
    const signInLink = document.createElement("a");
    signInLink.href = "./index.html#login";
    signInLink.textContent = " Sign in";
    signInLink.className = "details-sign-in-link";
    target.append(signInLink);
  }
  target.classList.toggle("notice-error", isError);
  target.setAttribute("role", isError ? "alert" : "status");
}
function updateCartCount(payload) {
  const count = Number(payload?.totals?.totalItemCount ?? payload?.totalItemCount ?? 0);
  if (!cartCount) return;
  cartCount.textContent = String(count);
  cartCount.hidden = count < 1;
}
async function refreshCartCount() {
  try {
    const result = await fetchCart();
    if (result?.ok) updateCartCount(result);
  } catch (_) { /* Cart count is supplemental; page content remains usable. */ }
}

async function addMeal(meal, quantity, buyNow, button) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    announce("Choose a quantity between 1 and 20.", true);
    return;
  }
  if (meal.available === false || meal.restaurant?.orderable === false) {
    announce("This meal is currently unavailable and cannot be ordered.", true);
    return;
  }
  const buttons = root.querySelectorAll("#details-add-cart, #details-buy-now, [data-add-meal], [data-buy-meal]");
  buttons.forEach((item) => { item.disabled = true; });
  const originalText = button?.textContent;
  if (button) button.textContent = buyNow ? "Adding & opening checkout…" : "Adding…";
  try {
    const response = await addToCart(meal._id || meal.id, quantity);
    if (!response.ok) {
      announce(
        response.status === 401
          ? "Please sign in to add meals to your cart."
          : (response.message || "Could not add this meal. Please try again."),
        true,
        response.status === 401,
      );
      buttons.forEach((item) => { item.disabled = false; });
      if (button) button.textContent = originalText || (buyNow ? "Buy Now" : "Add to Cart");
      return;
    }
    updateCartCount(response);
    announce(`${meal.name} × ${quantity} added to your saved cart.`);
    if (buyNow) {
      window.location.href = "./index.html#checkout";
      return;
    }
    buttons.forEach((item) => { item.disabled = false; });
    if (button) button.textContent = "Added ✓";
  } catch (_) {
    announce("Could not add this meal. Please check your connection and try again.", true);
    buttons.forEach((item) => { item.disabled = false; });
    if (button) button.textContent = originalText || (buyNow ? "Buy Now" : "Add to Cart");
  }
}

function mealCardMarkup(meal, restaurant) {
  const mealId = String(meal._id || meal.id || "");
  const available = meal.available !== false && restaurant.orderable !== false;
  const categories = Array.isArray(meal.categories) && meal.categories.length
    ? meal.categories : [meal.category || "Popular"];
  const name = escapeHTML(meal.name);
  const restaurantName = escapeHTML(restaurant.name);
  const safeId = escapeHTML(mealId);
  return `<article class="meal-card" data-meal-card="${safeId}" tabindex="0" role="link" aria-label="${name} · ${restaurantName}">
    <div class="meal-image">
      ${meal.isSpecial === true ? `<span class="special-meal-badge"><i class="fa-solid fa-star" aria-hidden="true"></i> SPECIAL</span>` : ""}
      <button type="button" class="fav-icon-btn" data-fav-meal="${safeId}" aria-label="Save ${name} to Favorites" aria-pressed="false"><i class="fa-regular fa-heart" aria-hidden="true"></i></button>
      <img src="${escapeHTML(imagePath(meal.image))}" alt="${name}" loading="lazy">
    </div>
    <div class="meal-card-body">
      <div class="meal-title-row"><h3>${name}</h3><span class="meal-price">${money(meal.price)}</span></div>
      <div class="meal-restaurant-row"><img src="${escapeHTML(imagePath(restaurant.logo))}" alt="${restaurantName}" class="meal-restaurant-logo" loading="lazy"><span class="meal-restaurant">${restaurantName}</span></div>
      ${meal.description ? `<p class="meal-description-snippet">${escapeHTML(meal.description)}</p>` : ""}
      <div class="meal-categories-wrap">${categories.map((category) => `<span class="meal-category">${escapeHTML(category)}</span>`).join("")}</div>
      <div class="meal-card-bottom">
        ${available ? `<div class="meal-card-actions"><button type="button" class="button button-primary button-sm" data-buy-meal="${safeId}"><i class="fa-solid fa-bolt" aria-hidden="true"></i> Buy Now</button><button type="button" class="button button-outline button-sm" data-add-meal="${safeId}"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Add to Cart</button></div>` : ""}
        <div class="meal-card-meta-row"><span class="status-badge ${available ? "status-success" : "status-error"}">${available ? "✓ Available" : "Unavailable"}</span><span class="meal-open-label">Details <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span></div>
      </div>
    </div>
  </article>`;
}

async function handleFavorite(button, meal) {
  button.disabled = true;
  try {
    const response = await toggleFavorite("meal", meal._id || meal.id);
    if (!response.ok) {
      announce(
        response.message || "Please sign in to manage Favorites.",
        true,
        response.status === 401,
      );
      button.disabled = false;
      return;
    }
    const isSaved = Array.isArray(response.meals)
      ? response.meals.some((item) => String(item._id || item.id || item) === String(meal._id || meal.id))
      : button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(isSaved));
    button.classList.toggle("is-favorite", isSaved);
    const icon = button.querySelector("i");
    if (icon) icon.className = `${isSaved ? "fa-solid" : "fa-regular"} fa-heart`;
    button.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${meal.name} ${isSaved ? "from" : "to"} Favorites`);
    announce(isSaved ? `${meal.name} added to Favorites.` : `${meal.name} removed from Favorites.`);
  } catch (_) {
    announce("Could not update Favorites. Please try again.", true);
  }
  button.disabled = false;
}

async function renderRestaurant() {
  const result = await fetchRestaurantById(id);
  if (!result.ok || !result.restaurant) return showError(result.message || "Restaurant could not be found.");
  const restaurant = result.restaurant;
  const meals = Array.isArray(result.meals) ? result.meals : [];
  const reviews = Array.isArray(result.reviews) ? result.reviews : [];
  document.title = `${restaurant.name} | FESEKAA`;
  root.innerHTML = `
    <div class="detail-hero"><div class="detail-logo-wrap"><img src="${escapeHTML(imagePath(restaurant.logo))}" alt="${escapeHTML(restaurant.name)}"></div>
      <div class="detail-meta"><span class="restaurant-type-tag">${escapeHTML(restaurant.cuisine || restaurant.type || "Restaurant")}</span><h1>${escapeHTML(restaurant.name)}</h1>
        <p class="detail-area">${escapeHTML(restaurant.area || "Alexandria")} · ★ ${escapeHTML(restaurant.rating ?? "—")} · ${escapeHTML(restaurant.deliveryTime || "Delivery available")}</p>
        <p class="meal-detail-description">${escapeHTML(restaurant.description || "")}</p><div class="detail-badges"><span class="status-badge ${restaurant.orderable !== false ? "status-success" : "status-error"}">${restaurant.orderable !== false ? "Accepting orders" : "Currently unavailable"}</span></div>
      </div>
    </div>
    <section class="detail-section"><h2>Menu (${meals.length})</h2>${meals.length ? `<div class="details-meal-grid">${meals.map((meal) => mealCardMarkup(meal, restaurant)).join("")}</div>` : `<p class="notice-box">No menu items are currently listed.</p>`}</section>
    <section class="detail-section"><h2>Customer reviews (${reviews.length})</h2>${reviews.length ? `<div class="standalone-reviews">${reviews.map((review) => `<article class="standalone-review"><strong>${escapeHTML(review.reviewerName || "FESEKAA diner")} · ${"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}</strong><p>${escapeHTML(review.reviewText || "")}</p></article>`).join("")}</div>` : `<p>No reviews yet.</p>`}</section>
    <p id="details-action-message" class="details-action-message" aria-live="polite"></p>`;

  root.querySelectorAll("[data-meal-card]").forEach((card) => {
    const openMeal = () => { window.location.href = `./index.html?type=meal&id=${encodeURIComponent(card.dataset.mealCard)}`; };
    card.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      openMeal();
    });
    card.addEventListener("keydown", (event) => {
      if (event.target === card && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); openMeal(); }
    });
  });
  root.querySelectorAll("[data-add-meal], [data-buy-meal]").forEach((button) => button.addEventListener("click", async () => {
    const meal = meals.find((item) => String(item._id || item.id) === (button.dataset.addMeal || button.dataset.buyMeal));
    if (meal) await addMeal({ ...meal, restaurant }, 1, Boolean(button.dataset.buyMeal), button);
  }));
  root.querySelectorAll("[data-fav-meal]").forEach((button) => button.addEventListener("click", () => {
    const meal = meals.find((item) => String(item._id || item.id) === button.dataset.favMeal);
    if (meal) handleFavorite(button, meal);
  }));
}

async function renderMeal() {
  const result = await fetchMealById(id);
  if (!result.ok || !result.meal) return showError(result.message || "Meal could not be found.");
  const meal = result.meal;
  const restaurant = meal.restaurant || {};
  const available = meal.available !== false && restaurant.orderable !== false;
  document.title = `${meal.name} | FESEKAA`;
  root.innerHTML = `<div class="meal-detail-panel">
    <div class="standalone-meal-image-wrap">
      <img class="standalone-image" src="${escapeHTML(imagePath(meal.image))}" alt="${escapeHTML(meal.name)}">
      ${meal.isSpecial === true ? `<span class="special-meal-badge special-meal-badge-detail"><i class="fa-solid fa-star" aria-hidden="true"></i> SPECIAL</span>` : ""}
    </div>
    <div class="detail-meta"><span class="restaurant-type-tag">${escapeHTML(meal.category || "Meal")}</span><h1>${escapeHTML(meal.name)}</h1>
      <p class="meal-detail-description">${escapeHTML(meal.description || "")}</p>
      <div class="meal-detail-restaurant"><div><strong>${escapeHTML(restaurant.name || "FESEKAA restaurant")}</strong><span>${escapeHTML(restaurant.area || "Alexandria")}</span></div><strong class="meal-detail-price">${money(meal.price)}</strong></div>
      <p><span class="status-badge ${available ? "status-success" : "status-error"}">${available ? "Available to order" : "Currently unavailable"}</span></p>
      ${meal.allergyInfo ? `<p class="notice-box notice-warning">Allergy information: ${escapeHTML(meal.allergyInfo)}</p>` : ""}
      <div class="standalone-actions"><div class="meal-quantity-control" aria-label="Meal quantity"><button type="button" id="quantity-minus" aria-label="Decrease quantity">−</button><output id="meal-quantity">1</output><button type="button" id="quantity-plus" aria-label="Increase quantity">+</button></div></div>
      <div class="standalone-actions"><button type="button" class="button button-primary" id="details-add-cart" ${available ? "" : "disabled"}><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Add to Cart</button><button type="button" class="button button-outline" id="details-buy-now" ${available ? "" : "disabled"}><i class="fa-solid fa-bolt" aria-hidden="true"></i> Buy Now</button><a class="button button-outline" href="./index.html?type=restaurant&id=${encodeURIComponent(restaurant._id || restaurant.id || "")}">View restaurant</a></div>
      <p id="details-action-message" class="details-action-message" aria-live="polite"></p>
    </div></div>`;
  let quantity = 1;
  const output = document.getElementById("meal-quantity");
  const setQuantity = (next) => { quantity = Math.max(1, Math.min(20, next)); output.textContent = String(quantity); };
  document.getElementById("quantity-minus")?.addEventListener("click", () => setQuantity(quantity - 1));
  document.getElementById("quantity-plus")?.addEventListener("click", () => setQuantity(quantity + 1));
  document.getElementById("details-add-cart")?.addEventListener("click", (event) => addMeal({ ...meal, restaurant }, quantity, false, event.currentTarget));
  document.getElementById("details-buy-now")?.addEventListener("click", (event) => addMeal({ ...meal, restaurant }, quantity, true, event.currentTarget));
}

refreshCartCount();
if (!id || !["restaurant", "meal"].includes(type)) {
  showError("A valid details URL is required. Open a restaurant or meal from FESEKAA.");
} else if (type === "restaurant") {
  renderRestaurant().catch(() => showError("Unable to load restaurant details. Please check your connection and try again."));
} else {
  renderMeal().catch(() => showError("Unable to load meal details. Please check your connection and try again."));
}
