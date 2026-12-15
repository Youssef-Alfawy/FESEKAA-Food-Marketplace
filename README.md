# FESEKAA

**Alexandria's Curated Food Marketplace — Phase 2 Full-Stack Application**

FESEKAA is a full-stack food ordering and restaurant discovery web application tailored to Alexandria, Egypt. Originally designed with the **Spice & Midnight** Figma design system (full Light Mode, Dark Mode, English/Arabic UI localization support, responsive mobile/desktop layouts), Phase 2 migrates all application state and catalog data onto a real **Node.js + Express.js + MongoDB + Mongoose** backend with server-side sessions and RESTful Fetch API integration.

---

## Table of Contents

1. [Project Name](#fesekaa)
2. [Project Description](#project-description)
3. [Team Members](#team-members)
4. [Technologies Used](#technologies-used)
5. [Project Folder Structure](#project-folder-structure)
6. [Installation Requirements](#installation-requirements)
7. [MongoDB Configuration](#mongodb-configuration)
8. [Environment Variables](#environment-variables)
9. [Installation & Startup Commands](#installation--startup-commands)
10. [Database Seeding Instructions](#database-seeding-instructions)
11. [Complete API Routes Documentation](#complete-api-routes-documentation)
12. [Authentication & Security Architecture](#authentication--security-architecture)
13. [Database Collections Overview](#database-collections-overview)
14. [Application Screenshots (Light & Dark Modes)](#application-screenshots-light--dark-modes)
15. [Phase 2 PDF Requirements Coverage](#phase-2-pdf-requirements-coverage)
16. [GitHub Repository & Railway Deployment](#github-repository--railway-deployment)

---

## Project Description

FESEKAA connects diners across Alexandria (from Sporting, Stanley, Gleem, and Smouha to Mostafa Kamel, Semouha, Bahary, and El Max) with 17 local restaurant partners and 78 curated meal offers.

Key Phase 2 capabilities include:
- **Dynamic MongoDB Catalog:** Restaurants, menus, meals, prices, availability flags, and ratings are stored in and queried from MongoDB.
- **Zero Client-Side Database Dependencies:** All application state (`localStorage` / `sessionStorage` services removed) has been migrated to MongoDB via Fetch API calls.
- **Session-Based Authentication:** Secure account registration, sign-in, sign-out, password hashing with `bcryptjs`, and MongoDB-persisted HTTP-only session cookies (`express-session` + `connect-mongo`).
- **Multi-Restaurant Shopping Cart & Checkout:** Persistent per-user MongoDB carts grouped automatically by restaurant, calculating item subtotals, per-restaurant delivery fees (25 EGP), and creating independent orders per restaurant on Cash on Delivery checkout.
- **Order History & Live Status Progression:** Orders (`FSK-XXXX`) use a simulated status progression (`Order Placed` -> `Preparing` -> `On the Way` -> `Delivered`) and generate persistent in-app notifications. This is an application-side status flow, not live restaurant or driver tracking.
- **Favorites, Surprise Me & Visitor Reviews:** Persistent favorites for meals/restaurants, server-tracked Surprise Me (up to 3 reveals per user), and a visitor Restaurant Review submission form (`POST /api/reviews` + `GET /api/reviews`) that updates restaurant ratings.
- **Catalog Management (CRUD):** Dedicated `#manage` management interface to create, edit, and delete Restaurants and Meals directly in MongoDB with full validation and feedback.
- **Integrated Details view:** Restaurant and meal cards open the same application shell through `frontend/index.html?type=restaurant&id=...` or `frontend/index.html?type=meal&id=...`. The entry module detects the query parameters and loads the dedicated details behavior, while the markup stays in `index.html`, styles stay in `Css/style.css`, and behavior stays in `java-script/details.js`.
- **Persistent checkout reconciliation:** entering Checkout refreshes the signed-in user's cart from MongoDB before rendering, rather than trusting a potentially stale in-memory snapshot. Order creation reads only the authenticated user's persisted cart; stale client-submitted item arrays are not used as a fallback.
- **Meal Details purchasing:** the standalone Meal Details page supports quantity selection (1–20), Add to Cart, and Buy Now. Buy Now persists the selection through the existing cart API and opens the existing checkout route.
- **Restaurant menu cards:** Restaurant Details displays responsive meal cards with availability, price, detail navigation, and Add to Cart actions.
- **Windows one-click startup:** run `Run_FESEKAA_Windows.bat` from the extracted project folder. See `WINDOWS_RUNNING_GUIDE.md`.

---

## Team Members

| No. | Full Name | Student ID |
| :---: | :--- | :---: |
| 1 | Youssef Walid Mahmoud | `2406247932` |
| 2 | Shehab Mohamed Hegazy | `2406244831` |
| 3 | Ziad Mohamed Hassan | `2406241225` |
| 4 | Farah Shady Nabil | `2406241797` |
| 5 | Maria Tamer Helmy | `2406246708` |
| 6 | Carole Sameh Fawzy | `2406246330` |

The detailed responsibilities below follow the team's Phase 1 / Phase 2 task-distribution document. Phase 1 covers Frontend responsibilities only. Phase 2 covers Backend responsibilities only. Frontend API service modules are client-side integration files, not Backend routes.



## Technologies Used

### Backend
- **Node.js** — Server runtime
- **Express.js (`^4.21.1`)** — REST API framework and static frontend server
- **MongoDB & Mongoose (`^8.8.0`)** — Document database, schemas, validation, references, and aggregation
- **express-session (`^1.18.1`) & connect-mongo (`^5.1.0`)** — Server-side sessions stored persistently in MongoDB
- **bcryptjs (`^2.4.3`)** — Salted password hashing
- **dotenv (`^16.4.5`)** & **cors (`^2.8.5`)** — Environment configuration and credentialed CORS support
- **nodemon (`^3.1.7`)** — Development server auto-reload

### Frontend
- **HTML5, CSS3 & Vanilla ES Modules** — Original Phase 1 Spice & Midnight UI preserved
- **JavaScript Fetch API** — Modular API layer (`api.js`, `authService.js`, `restaurantService.js`, `mealService.js`, `cartService.js`, `orderService.js`, `favoriteService.js`, `notificationService.js`, `reviewService.js`)

---

## Project Folder Structure

```text
FESEKAA/
├── backend/
│   ├── config/
│   │   └── db.js                      # Mongoose connection setup
│   ├── middleware/
│   │   └── authMiddleware.js          # attachSessionUser, requireAuth, requireAdmin
│   ├── models/
│   │   ├── Cart.js                    # Persistent user shopping cart
│   │   ├── Favorite.js                # Saved restaurants & meals per user
│   │   ├── Meal.js                    # Meal offers linked to Restaurant
│   │   ├── Notification.js            # Persistent order & status notifications
│   │   ├── Order.js                   # Multi-item orders with delivery details
│   │   ├── Restaurant.js              # Alexandria restaurant partners
│   │   ├── Review.js                  # Visitor & user restaurant reviews
│   │   └── User.js                    # User accounts, hashed passwords & preferences
│   ├── routes/
│   │   ├── authRoutes.js              # Register, login, logout, profile, surprise
│   │   ├── cartRoutes.js              # Multi-restaurant cart endpoints
│   │   ├── favoriteRoutes.js          # Favorites GET/POST/DELETE
│   │   ├── mealRoutes.js              # Meals CRUD & filtering
│   │   ├── notificationRoutes.js      # Notifications GET/POST/PUT/DELETE
│   │   ├── orderRoutes.js             # Orders GET/POST/PUT & progression
│   │   ├── restaurantRoutes.js        # Restaurants CRUD & filtering
│   │   └── reviewRoutes.js            # Visitor reviews GET/POST
│   ├── utils/
│   │   └── validators.js              # Shared email, name, phone, address validators
│   ├── .env.example                   # Sample environment variables
│   ├── data.js                        # Authentic Phase 1 Alexandria seed catalog
│   ├── package.json                   # Backend dependencies & npm scripts
│   ├── seed.js                        # Idempotent MongoDB seeder
│   └── server.js                      # Express app & static frontend host
├── frontend/
│   ├── Css/
│   │   └── style.css                  # Spice & Midnight Light & Dark mode styles
│   ├── images/                        # Restaurant logos, dish photos & avatars
│   ├── java-script/
│   │   ├── config.js                  # Runtime API base URL resolver (same-origin / remote API)
│   │   ├── i18n/localization.js       # Bilingual localization helpers
│   │   ├── services/                  # Fetch API client modules
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── cartService.js
│   │   │   ├── favoriteService.js
│   │   │   ├── mealService.js
│   │   │   ├── notificationService.js
│   │   │   ├── orderService.js
│   │   │   ├── restaurantService.js
│   │   │   ├── reviewService.js
│   │   │   ├── splash.js
│   │   │   └── theme.js
│   │   ├── utils/
│   │   │   ├── helpers.js
│   │   │   └── uiConfig.js
│   │   ├── details.js                 # API-backed integrated Details view
│   │   ├── entry.js                   # Routes main app vs. integrated Details view
│   │   ├── init.js                    # Pre-paint theme initialization (cookie only)
│   │   └── script.js                  # Core frontend UI & Fetch integration
│   ├── webfonts/                      # Bundled FontAwesome assets
│   └── index.html                     # Main app shell + integrated Details markup
├── docs/
│   ├── screenshots/                   # Light & dark mode application screenshots
│   ├── FESEKAA_Team_Task_Distribution_EN.docx
│   ├── Final Color System Specification .docx
│   └── Premium_Stays_FIGMA.pdf
├── .gitignore                         # Excludes node_modules, .env, logs, OS artifacts
├── FINAL_UNIVERSITY_REQUIREMENTS_CHECKLIST.md
├── FINAL_TESTING_REPORT.md
├── WINDOWS_RUNNING_GUIDE.md
└── README.md
```

---

## Installation Requirements

- **Node.js** `v18+` (includes `npm`)
- **MongoDB** (`v6+` or `v8+` Community Server running locally on `127.0.0.1:27017`, or a MongoDB Atlas connection string)
- A modern web browser (Chrome, Edge, Firefox)

---

## MongoDB Configuration

1. Ensure the MongoDB daemon (`mongod`) is running and reachable at `mongodb://127.0.0.1:27017`.
   - Default database name used by FESEKAA: **`fesekaa`**.
2. If you run MongoDB as a Windows service or via binary, verify it is listening on port `27017` before seeding or starting the server.
3. For MongoDB Atlas or a custom host, update `MONGODB_URI` inside `backend/.env`.

---

## Environment Variables

Create `backend/.env` based on `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/fesekaa
SESSION_SECRET=replace_with_a_long_random_session_secret
NODE_ENV=development
CORS_ORIGIN=
COOKIE_SAMESITE=lax
SEED_ADMIN_EMAIL=admin@fesekaa.alex.demo
SEED_ADMIN_PASSWORD=replace_with_admin_seed_password
```

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Port on which Express serves API + static frontend | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/fesekaa` |
| `SESSION_SECRET` | Secret used by `express-session` to sign cookies (required in production) | `fesekaa_dev_session_secret` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins for cross-origin deployment | *(empty / dev localhost)* |
| `COOKIE_SAMESITE` | Cookie SameSite policy (`lax` or `none` for cross-origin HTTPS) | `lax` |
| `SEED_ADMIN_EMAIL` | Email used by `npm run seed` when provisioning the catalog admin account | `admin@fesekaa.alex.demo` |
| `SEED_ADMIN_PASSWORD` | Password used by `npm run seed` to provision the admin account (hashed via bcrypt) | *(disabled if placeholder/empty)* |

> **Separated Frontend & Remote Backend Deployment:** Set `<meta name="fesekaa-api-url" content="https://your-backend-url.com/api" />` inside `frontend/index.html` (or define `window.__FESEKAA_API_URL__`), configure `CORS_ORIGIN` on the backend to your frontend origin, and set `NODE_ENV=production` + `COOKIE_SAMESITE=none` over HTTPS so credentialed session cookies persist cross-origin. Never commit `backend/.env` or `backend/node_modules/`.

---

## Installation & Startup Commands

Open a terminal in `FESEKAA/backend`:

```bash
# 1. Navigate to the backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Create backend/.env by copying backend/.env.example.
# Windows CMD:
copy .env.example .env
# PowerShell:
Copy-Item .env.example .env
# Then edit .env and set a unique SESSION_SECRET.

# 4. Seed the MongoDB database with Phase 1 restaurants, meals & reviews
npm run seed

# 5. Start the development server (with nodemon)
npm run dev
```

For production start without nodemon:
```bash
npm start
```

Once running, open **http://localhost:5000** in your browser. Express serves both the REST API (`/api/*`) and the static frontend (`../frontend`).

---

## Database Seeding Instructions

Running `npm run seed` executes `backend/seed.js`, which reads authentic Alexandria partner data from `backend/data.js` and upserts records safely by `slug`:
- **17 Restaurants** (e.g., *3m Samir*, *3m Za8lool*, *Maestro Burger*, *Koshary El Tahrir*, *Oishi Sushi*, *Kadoura*, *Zephere Seafood*, etc.)
- **78 Meal Offers** linked via `ObjectId` references to their restaurants across categories (*Breakfast*, *Sandwiches*, *Pizza*, *Seafood*, *Pasta*, *Chicken*, *Drinks*, *Desserts*, etc.)
- **6 Featured Community Reviews** linked to their restaurants

Because `seed.js` uses `findOneAndUpdate(..., { upsert: true })` keyed on unique slugs, **running `npm run seed` multiple times will never duplicate catalog records**.

---

## Online Deployment (Railway + MongoDB Atlas)

FESEKAA is published online through **Railway**. The public application URL is:

- **Live website:** https://fesekaa-food-marketplace-production.up.railway.app
- **GitHub repository:** https://github.com/Youssef-Alfawy/FESEKAA-Food-Marketplace

The project source is maintained in the public GitHub repository, and Railway is used to build and host the application so it can be opened through a public HTTPS link without running the project locally. The deployed application uses the production environment configuration supplied to the Railway service. MongoDB provides the persistent database; the production `MONGODB_URI` must point to the cloud database configured for the deployment.

### Deployment and submission notes

1. The complete project source (`backend/`, `frontend/`, documentation and root files) is uploaded to the GitHub repository above.
2. The GitHub repository is connected to Railway for deployment.
3. Railway builds and runs the Node.js/Express application and provides the public `up.railway.app` domain shown above.
4. Production environment variables are configured in Railway's service settings rather than committed to GitHub. These include the MongoDB connection string and a private session secret; admin seed credentials should also remain private.
5. The live website can be shared using the Railway URL. Visitors do not need to install Node.js or MongoDB to open the hosted application.

**Important security note:** Never place the real MongoDB URI, database password, `SESSION_SECRET`, admin password, or `.env` file in this README or in the public repository. Keep secrets in Railway's Variables settings and keep `backend/.env` local only.

### Local use versus online use

- **Local development:** create `backend/.env` from `backend/.env.example`, configure a local MongoDB instance or your own Atlas URI, then run `npm install`, `npm run seed`, and `npm run dev` from `backend/`. Open `http://localhost:5000`.
- **Online demo:** use the Railway URL above. Railway supplies the production port; do not hard-code the local port `5000` in production settings.
- **Database persistence:** production data is stored in the MongoDB database configured by the Railway `MONGODB_URI`. Seeding the hosted database is a separate operation and should only be done intentionally against the production database.

---

## Complete API Routes Documentation

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Verifies API uptime (`200 OK`) |

### Authentication & User (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Validates fields, hashes password with bcryptjs, creates `user` account & session (`201`) |
| `POST` | `/api/auth/login` | Public | Verifies credentials, establishes MongoDB-backed session (`200` / `401`) |
| `POST` | `/api/auth/logout` | Public | Destroys server session & clears `fesekaa.sid` cookie (`200`) |
| `GET` | `/api/auth/session` | Public | Non-failing session probe for frontend initialization (`200` with `authenticated` boolean) |
| `GET` | `/api/auth/me` | Private | Returns current authenticated user profile (`200` / `401`) |
| `PUT` | `/api/auth/me` | Private | Updates user name, phone, saved delivery address, and preferences (`200`) |
| `POST` | `/api/auth/surprise` | Private | Reveals an available eligible meal offer (max 3 attempts persisted per user) |

### Restaurants (`/api/restaurants`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/restaurants` | Public | Lists restaurants with optional `?cuisine=`, `?category=`, `?area=`, `?search=`, `?orderable=`, `?sort=` |
| `GET` | `/api/restaurants/:id` | Public | Returns a restaurant by ID along with its meals and reviews (`200` / `400` / `404`) |
| `POST` | `/api/restaurants` | Admin | Creates a new restaurant record with validation (`201` / `400` / `401` / `403`) |
| `PUT` | `/api/restaurants/:id` | Admin | Updates restaurant details (`200` / `400` / `401` / `403` / `404`) |
| `DELETE` | `/api/restaurants/:id` | Admin | Deletes a restaurant and cascades cleanup of its meals and reviews (`200` / `401` / `403` / `404`) |

### Meals (`/api/meals`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/meals` | Public | Lists meals populated with restaurant info; supports `?restaurant=`, `?category=`, `?search=`, `?available=`, `?sort=` |
| `GET` | `/api/meals/:id` | Public | Returns single meal offer details and populated restaurant (`200` / `400` / `404`) |
| `POST` | `/api/meals` | Admin | Creates a new meal linked to an existing restaurant (`201` / `400` / `401` / `403` / `404`) |
| `PUT` | `/api/meals/:id` | Admin | Updates meal details, price, category, or availability (`200` / `400` / `401` / `403` / `404`) |
| `DELETE` | `/api/meals/:id` | Admin | Deletes a meal by ID (`200` / `400` / `401` / `403` / `404`) |

### Shopping Cart (`/api/cart`) — Protected
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Private | Retrieves user's MongoDB cart grouped by restaurant with subtotal & delivery totals |
| `POST` | `/api/cart` | Private | Adds a meal (`mealId` / `offerId`, `quantity`) or increments existing item quantity |
| `PUT` | `/api/cart/:mealId` | Private | Sets exact item quantity (`1–20`; `< 1` removes item) |
| `DELETE` | `/api/cart/restaurant/:restaurantId` | Private | Removes all items belonging to a single restaurant |
| `DELETE` | `/api/cart/:mealId` | Private | Removes a single meal item from the cart |
| `DELETE` | `/api/cart` | Private | Clears the user's entire cart |

### Orders (`/api/orders`) — Protected
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/orders` | Private | Returns the authenticated user's orders (`?all=true` requires `admin`), syncing elapsed statuses & notifications |
| `GET` | `/api/orders/:id` | Private | Retrieves a single order; returns `403 Forbidden` if owned by another user |
| `POST` | `/api/orders` | Private | Validates delivery address, splits cart into independent restaurant orders (`FSK-XXXX`), saves to MongoDB, clears cart |
| `PUT` | `/api/orders/:id` | Private / Admin | Updates delivery notes (owner) or order status (`admin` role required; returns `403` otherwise) |

### Favorites (`/api/favorites`) — Protected
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/favorites` | Private | Retrieves user's saved restaurants and meals |
| `POST` | `/api/favorites` | Private | Adds or toggles (`toggle: true`) a restaurant or meal favorite (`201` / `200`) |
| `DELETE` | `/api/favorites/:id` | Private | Deletes a favorite by favorite ID or item ID; enforces ownership (`403` / `404`) |

### Notifications (`/api/notifications`) — Protected
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Private | Lists the user's latest 50 notifications |
| `POST` | `/api/notifications` | Private | Creates a user notification with optional `eventKey` deduplication |
| `PUT` | `/api/notifications/:id` | Private | Marks a single notification or `read-all` as read (`403` if another user's ID) |
| `DELETE` | `/api/notifications` | Private | Clears all notifications for the current user |

### Reviews (`/api/reviews`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reviews` | Public | Lists community & visitor reviews (`?restaurant=` optional), sorted by featured/newest |
| `POST` | `/api/reviews` | Public | Validates visitor/user review input, saves to MongoDB, and recalculates restaurant average rating (`201`) |

### HTTP Error Codes
- `200 OK` — Successful read, update, or delete
- `201 Created` — Resource created successfully
- `400 Bad Request` — Validation error or invalid MongoDB ObjectId format
- `401 Unauthorized` — Missing or expired session on protected endpoints
- `403 Forbidden` — Authenticated user attempting to access or mutate another user's record
- `404 Not Found` — Missing resource or unknown `/api/*` endpoint
- `500 Internal Server Error` — Unexpected server exception

---

## Authentication & Security Architecture

1. **Password Hashing:** `User.js` hashes passwords automatically in a `pre('save')` Mongoose hook using `bcryptjs` (`genSalt(10)` + `bcrypt.hash`). Passwords are excluded from queries by default (`select: false`) and stripped in `toJSON`.
2. **MongoDB-Backed Sessions:** `server.js` configures `express-session` with `MongoStore.create({ mongoUrl: MONGODB_URI, collectionName: "sessions", ttl: 60 * 60 * 24 * 7 })`. Session cookies (`fesekaa.sid`) are `httpOnly: true` and `sameSite: "lax"`.
3. **Middleware & Role-Based Authorization:** `attachSessionUser` hydrates `req.user` from `req.session.userId`. Private endpoints use `requireAuth` (`401` if unauthenticated) and verify `order.user`, `notification.user`, and `favorite.user` ownership (`403` on cross-user access). Catalog write operations (`POST`/`PUT`/`DELETE` on `/api/restaurants` and `/api/meals`) and order status changes (`PUT /api/orders/:id`) enforce `requireAdmin` / `role === "admin"` (`403` for non-admin users). Registration always creates `role: "user"` regardless of client payload.
4. **Input & Regex Validation:** Query filters escape regular-expression metacharacters via `escapeRegex()`, numeric bounds are validated server-side, and unknown cross-site origins are controlled via `CORS_ORIGIN`.
5. **No `localStorage` / `sessionStorage` App Data:** Zero application records or credentials are stored in Web Storage (`localStorage` / `sessionStorage`). Even pre-paint theme preference relies strictly on a lightweight UI cookie (`fesekaa_theme`) synchronized with the user's MongoDB profile preferences.

---

## Database Collections Overview

1. **`users`** — `firstName`, `lastName`, `name`, `email` (unique), `password` (bcrypt hash), `phone`, `address` (structured Alexandria delivery fields), `avatar`, `role`, `preferences`, `surpriseState`, timestamps.
2. **`restaurants`** — `slug`, `name`, `description`, `cuisine`, `type`, `area`, `logo`, `rating` (1–5), `deliveryFee`, `deliveryTime`, `orderable`, `menuStatus`, timestamps.
3. **`meals`** — `slug`, `baseMealSlug`, `name`, `description`, `category`, `categories`, `price`, `image`, `restaurant` (`ObjectId` -> `Restaurant`), `available`, `allergyInfo`, timestamps.
4. **`carts`** — `user` (`ObjectId` -> `User`, unique), `items` (`meal` ref, `restaurant` ref, `quantity`), timestamps.
5. **`orders`** — `orderNumber` (`FSK-XXXX`, unique), `user` (`ObjectId` -> `User`), `restaurant` (`ObjectId` -> `Restaurant`), snapshot metadata, `items[]`, `itemsSubtotal`, `deliveryFee`, `totalPrice`, `totalItemCount`, `deliveryDetails`, `deliveryAddress`, `paymentMethod`, `status`, timestamps.
6. **`reviews`** — `slug`, `user` (optional `ObjectId` -> `User`), `reviewerName`, `reviewerRole`, `reviewerImage`, `restaurant` (`ObjectId` -> `Restaurant`), `rating` (1–5), `reviewText`, `featured`, timestamps.
7. **`favorites`** — `user` (`ObjectId` -> `User`), `itemType` (`restaurant` | `meal`), `restaurant` (`ObjectId` -> `Restaurant`), `meal` (`ObjectId` -> `Meal`), `note`, compound unique partial indexes, timestamps.
8. **`notifications`** — `user` (`ObjectId` -> `User`), `order` (`ObjectId` -> `Order`), `restaurant` (`ObjectId` -> `Restaurant`), `title`, `message`, `tone`, `statusKey`, `eventKey` (unique partial index per user), `read`, timestamps.
9. **`sessions`** — Managed automatically by `connect-mongo` for persistent Express sessions.

---


## Phase 2 PDF Requirements Coverage

This section maps the Fall 2026 **Web Programming Project Requirement — Phase 2** PDF to the corresponding FESEKAA implementation and documentation.

| Official PDF requirement | FESEKAA implementation / evidence |
|---|---|
| **Part 1 — Project Structure:** submit one project folder containing `backend/` and `frontend/`; run `npm install`, `npm run seed`, then `npm run dev`; do not submit `node_modules`. | The repository contains separate `backend/` and `frontend/` folders. Setup commands are documented above. `.gitignore` excludes dependencies and local environment files. |
| **Part 2 — Database:** at least two Mongoose collections; at least five suitable fields per model with required fields; seed at least ten realistic main-collection documents. | Mongoose models are in `backend/models/`; seed data and seeding logic are in `backend/data.js` and `backend/seed.js`. The catalog seed contains 17 restaurants, 78 meals and 6 featured reviews. The database overview and model descriptions are documented above. |
| **Part 3 — API:** list/create/read/update/delete operations for the main collection; GET and POST for the second collection; clear `400` and `404` errors. | Express routes are organized in `backend/routes/` and mounted by `backend/server.js`. The complete endpoint/method/authentication table appears in [Complete API Routes Documentation](#complete-api-routes-documentation). Restaurant and meal routes include catalog CRUD; review routes provide public GET/POST operations. Validation and error responses are described in the API section. |
| **Part 4 — Connect Your Pages:** use `fetch()` rather than hard-coded data; load landing-page cards from the API; provide listing and item details; provide management CRUD; provide a form for the second collection. | Frontend service modules call the REST API with Fetch API. Landing/catalog, restaurant and meal Details, Manage Catalog, and review submission workflows are connected to backend routes. The Details view is now integrated into `index.html` and uses `?type=restaurant&id=...` or `?type=meal&id=...`. |
| **Important:** use Node.js, Express and MongoDB; preserve the Phase 1 Figma design in light and dark modes; data must remain after server restart. | The application uses Node.js, Express, MongoDB and Mongoose. Light/Dark themes are retained. Persistent application records are stored in MongoDB rather than only in browser memory. |
| **Part 5 — Teamwork:** same team as Phase 1; each member contributes and can explain their work; include README. | Team members and their contributions are listed in the Team Members and Detailed Task Distribution sections. The English team task-distribution document is included in `docs/` and summarizes the detailed Phase 1 / Phase 2 ownership. |
| **Part 6 — Submission:** public GitHub repository; exclude `node_modules` and `.env`; README includes project description, team, tech stack, setup, API routes and light/dark screenshots. | The public repository and Railway deployment links are provided below. `.gitignore` excludes private/generated files. This README includes the requested project description, team, stack, setup, API routes and screenshots. |

### GitHub Repository & Railway Deployment

- **Public source repository:** https://github.com/Youssef-Alfawy/FESEKAA-Food-Marketplace
- **Hosted application on Railway:** https://fesekaa-food-marketplace-production.up.railway.app

The source code was uploaded to GitHub, and the application was also deployed using Railway. The GitHub link is for reviewing the project source; the Railway link is for opening the running website.

## Application Screenshots (Light & Dark Modes)

### Welcome Screen — Light Mode
![FESEKAA Welcome Screen Light Mode](./docs/screenshots/welcome-light.png)

### Welcome Screen — Dark Mode
![FESEKAA Welcome Screen Dark Mode](./docs/screenshots/welcome-dark.png)

### Marketplace Home — Light Mode
![FESEKAA Home Light Mode](./docs/screenshots/home-light.png)

### Marketplace Home — Dark Mode
![FESEKAA Home Dark Mode](./docs/screenshots/home-dark.png)

### Order Confirmation Modal (Cash on Delivery)
![FESEKAA Order Confirmation Modal](./docs/screenshots/order-confirmation.png)


## Integrated Restaurant & Meal Details

The former standalone `frontend/details.html` page has been removed. Its markup is integrated into `frontend/index.html`, its CSS is stored in `frontend/Css/style.css`, and its page behavior remains in `frontend/java-script/details.js`. The `frontend/java-script/entry.js` module checks the URL query parameters and loads either the main application script or the details controller.

Use these routes (replace the IDs with real MongoDB IDs):

- `http://localhost:5000/index.html?type=restaurant&id=RESTAURANT_ID`
- `http://localhost:5000/index.html?type=meal&id=MEAL_ID`

The details controller fetches the requested record by ID, so a direct link or page refresh can load the requested restaurant or meal without relying on a previous modal selection. Navigation links in the application now point to these `index.html` routes; no `details.html` file is required.

## Windows quick-start guide and audit documents

See [`WINDOWS_RUNNING_GUIDE.md`](./WINDOWS_RUNNING_GUIDE.md) for first-time setup and daily startup on Windows. The documented npm commands are run from the `backend/` directory because the project scripts are defined in `backend/package.json`. See [`FINAL_UNIVERSITY_REQUIREMENTS_CHECKLIST.md`](./FINAL_UNIVERSITY_REQUIREMENTS_CHECKLIST.md) for a requirement-by-requirement map to the official Fall 2026 PDFs, and [`FINAL_TESTING_REPORT.md`](./FINAL_TESTING_REPORT.md) for executed checks and outstanding runtime verification.

## Latest details-page UI update

- Restaurant Details now uses the same responsive `meal-card` visual system as the home meal cards, including image, title, price, restaurant, description, availability, hover treatment, and Details navigation.
- Restaurant meal cards expose both **Buy Now** and **Add to Cart** actions.
- Restaurant Details and Meal Details share the FESEKAA sticky header/navigation and full footer styling; mobile includes a bottom navigation bar.
- Meal Details keeps quantity selection and both **Buy Now** and **Add to Cart** actions.
- The details layout uses a flex-column viewport layout so the footer follows short pages and remains after content on long pages.

---

## Team Members & Detailed Task Distribution

The following allocation records the feature ownership, implementation areas, file-level responsibilities, and coordination boundaries for all six team members. The file paths refer to the project structure included in this repository. Central files may be shared; ownership is defined by feature area, function, or HTTP method rather than exclusive ownership of the entire file.

### 1. Youssef Walid Mahmoud — Student ID: 2406247932

**Phase 1 — Frontend Responsibilities**

- Home / Landing Page, Hero, featured restaurants and meals, categories, navigation, Light/Dark Mode, responsive layout, and consistency with the Figma design.
- `frontend/index.html` — home, hero, navigation, featured content, and category markup.
- `frontend/Css/style.css` — hero, home sections, shared navigation, theme tokens, and responsive media queries.
- `frontend/java-script/script.js` — `renderEditorialSections()`, `renderCategories()`, `initializeNavigation()`, `navigateToView()`, `applyTheme()`, and `initializeTheme()`.
- `frontend/java-script/services/theme.js` — theme state and controls.
- `frontend/java-script/utils/uiConfig.js` and `frontend/java-script/i18n/localization.js` — shared UI configuration and localization where required.

**Phase 2 — Backend Responsibilities**

- Restaurant Admin CRUD: create, update, and delete handlers only.
  - `backend/routes/restaurantRoutes.js` — `POST /api/restaurants`, `PUT /api/restaurants/:id`, and `DELETE /api/restaurants/:id`. Ziad owns the customer-facing GET handlers in this shared file.
- Meal Admin CRUD: create, update, and delete handlers only.
  - `backend/routes/mealRoutes.js` — `POST /api/meals`, `PUT /api/meals/:id`, and `DELETE /api/meals/:id`. Maria owns the customer-facing GET handlers in this shared file.
- Surprise Me API and the three-reveal limit per user.
  - `backend/routes/authRoutes.js` — `POST /api/auth/surprise` only. Shehab owns registration, login, logout, session, and profile handlers in this shared file. The attempt counter is persisted in `backend/models/User.js`; changes must be coordinated with Shehab.

**Additional Responsibilities / Coordination**

- Coordinate Frontend/Backend integration and API contracts.
- Coordinate shared UI consistency, animations, and additional interactions.
- Review integration conflicts, coordinate Git merges, and plan shared-file sequencing.
- Coordinate final responsive and regression testing. Each feature owner remains responsible for testing their own feature.
- The supplied task-distribution document does not provide a workload-hour estimate for Youssef. Implementation work and integration/coordination work should be estimated and recorded as separate work packages rather than assigning an unsupported total.

### 2. Shehab Mohamed Hegazy — Student ID: 2406244831

**Phase 1 — Frontend Responsibilities**

- Login and Registration UI, forms, password visibility, client-side validation, feedback/loading states, and guest/authenticated-user interface.
- `frontend/index.html` — `#auth-screen`, login/registration forms, fields, error containers, and appearance selector.
- `frontend/Css/style.css` — Authentication section and login/registration responsive styles.
- `frontend/java-script/script.js` — `openAuthScreen()`, `initializeAuthHandlers()`, `setAuthMode()`, `validateAuthField()`, `bindPasswordToggle()`, and `updateAuthSubmitState()`.

**Phase 2 — Backend Responsibilities**

- User model, registration/login/logout/session/current-user/profile APIs, password hashing, and session handling.
- `backend/models/User.js` — user schema, password-hashing hook, and `comparePassword()`.
- `backend/routes/authRoutes.js` — `POST /register`, `POST /login`, `POST /logout`, `GET /session`, `GET /me`, and `PUT /me`. Youssef separately owns `POST /surprise`.
- `backend/middleware/authMiddleware.js` — `attachSessionUser`, `requireAuth`, and `requireAdmin`. Coordinate the admin authorization contract with Youssef.
- `backend/utils/validators.js` — shared validation helpers used by authentication and other routes; coordinate changes before editing.

**Additional Responsibilities / Coordination**

- Own authentication and authorization tests.
- Verify guest access, duplicate email, invalid input, session persistence, logout, and protected-route behavior.

### 3. Ziad Mohamed Hassan — Student ID: 2406241225

**Phase 1 — Frontend Responsibilities**

- Restaurant listing/cards/details UI, restaurant search/filters/sorting, restaurant meals, reviews display, and review-submission UI.
- `frontend/index.html` — restaurant listing/search/filter areas, restaurant details containers, and review form markup.
- `frontend/Css/style.css` — restaurant cards, listing/details, and review sections.
- `frontend/java-script/script.js` — `createRestaurantCardHTML()`, `renderRestaurants()`, `initializeDiscoveryControls()`, `renderCommunityReviewsList()`, `initializeReviewForm()`, and `openRestaurantDetailModal()`.
- `frontend/java-script/details.js` — `renderRestaurant()` for the Restaurant Details view, now integrated into `index.html`.
- `frontend/java-script/services/restaurantService.js` and `frontend/java-script/services/reviewService.js` — Frontend API client modules supporting these views.

**Phase 2 — Backend Responsibilities**

- Restaurant data model and customer-facing restaurant read/search/filter APIs.
  - `backend/models/Restaurant.js` — restaurant schema and fields. Youssef owns the admin write handlers that use this schema.
  - `backend/routes/restaurantRoutes.js` — `GET /api/restaurants` and `GET /api/restaurants/:id` only. Youssef owns `POST`, `PUT`, and `DELETE` in the same shared route file.
- Review model, review read/create APIs, and restaurant rating aggregation.
  - `backend/models/Review.js`.
  - `backend/routes/reviewRoutes.js` — `GET /api/reviews` and `POST /api/reviews`, including review validation and rating-update logic.

**Additional Responsibilities / Coordination**

- Agree on Restaurant schema fields and response shape with Youssef before admin CRUD changes.
- Coordinate restaurant references and rating fields with Maria where meal cards display restaurant data.

### 4. Maria Tamer Helmy — Student ID: 2406246708

**Phase 1 — Frontend Responsibilities**

- Meal listing/cards/details UI, meal search, meal details, meals by restaurant, Favorites interface, and empty states.
- `frontend/index.html` — meal listing/grid, Favorites view, and related containers.
- `frontend/Css/style.css` — meal cards, meal listing, and Favorites view styles.
- `frontend/java-script/script.js` — `createOfferCardHTML()`, `renderMeals()`, `renderFavoritesView()`, `initializeFavoritesView()`, and `openOfferDetailModal()`.
- `frontend/java-script/details.js` — `renderMeal()` for the Meal Details view, now integrated into `index.html`.
- `frontend/java-script/services/mealService.js` and `frontend/java-script/services/favoriteService.js` — Frontend API client modules supporting these views.

**Phase 2 — Backend Responsibilities**

- Meal model and customer-facing meal read/search/filter APIs.
  - `backend/models/Meal.js` — meal schema. Youssef owns the admin write handlers that use this schema.
  - `backend/routes/mealRoutes.js` — `GET /api/meals` and `GET /api/meals/:id` only. Youssef owns `POST`, `PUT`, and `DELETE` in the same shared route file.
- Favorites model and authenticated add/remove/list operations.
  - `backend/models/Favorite.js`.
  - `backend/routes/favoriteRoutes.js` — `GET /api/favorites`, `POST /api/favorites`, and `DELETE /api/favorites/:id`, including duplicate and ownership checks.

**Additional Responsibilities / Coordination**

- Agree on Meal schema fields and response shape with Youssef.
- Coordinate Restaurant references with Ziad.
- Test duplicate favorites and deleted/unavailable meals.

### 5. Farah Shady Nabil — Student ID: 2406241797

**Phase 1 — Frontend Responsibilities**

- Shopping Cart, restaurant grouping, quantities, item removal, subtotal/delivery/total calculations, Checkout, delivery form, Cash on Delivery, and confirmation UI.
- `frontend/index.html` — Cart and Checkout view markup and confirmation overlay.
- `frontend/Css/style.css` — Cart, quantity stepper, Checkout, and order-confirmation styles.
- `frontend/java-script/script.js` — `renderCartView()`, `initializeCartView()`, `applyCartResult()`, `renderCheckoutView()`, and `showOrderConfirmation()`.
- `frontend/java-script/services/cartService.js` — Frontend Cart API client.

**Phase 2 — Backend Responsibilities**

- Persistent Cart model and Cart APIs, quantity/availability checks, and server-side Cart totals.
  - `backend/models/Cart.js`.
  - `backend/routes/cartRoutes.js` — `GET`, `POST`, `PUT`, and `DELETE /api/cart`, including restaurant-specific Cart removal.
- Checkout order creation from the authenticated user's persisted Cart, splitting orders by restaurant and clearing the Cart after successful checkout.
  - `backend/routes/orderRoutes.js` — `POST /api/orders` only. Carole owns order retrieval/update and lifecycle operations in the same shared file.
  - `backend/models/Order.js` is owned by Carole. Farah must use the agreed Order schema contract and must not change the schema unilaterally.

**Additional Responsibilities / Coordination**

- Own Cart/Checkout edge-case tests: quantity bounds, unavailable meals/restaurants, server-side prices, delivery fee per restaurant, multi-restaurant order splitting, and failed checkout without clearing the Cart.

### 6. Carole Sameh Fawzy — Student ID: 2406246330

**Phase 1 — Frontend Responsibilities**

- My Orders/history/details, status/progress tracker, notifications panel, read/unread state, empty states, and responsive behavior.
- `frontend/index.html` — Orders view, notification panel, and related controls.
- `frontend/Css/style.css` — Orders/timeline and notification styles.
- `frontend/java-script/script.js` — `renderOrdersView()`, `openOrderDetailsModal()`, `renderNotificationsList()`, `initializeNotificationsUI()`, and `syncOrdersAndNotificationsFromServer()`.
- `frontend/java-script/services/orderService.js` and `frontend/java-script/services/notificationService.js` — Frontend API client modules supporting these views.

**Phase 2 — Backend Responsibilities**

- Order model and order history/details/status lifecycle APIs.
  - `backend/models/Order.js`.
  - `backend/routes/orderRoutes.js` — `GET /api/orders`, `GET /api/orders/:id`, `PUT /api/orders/:id`, and order-status/lifecycle synchronization. Farah owns `POST /api/orders` checkout creation.
- Notification model, list/read/clear APIs, and duplicate-notification prevention.
  - `backend/models/Notification.js`.
  - `backend/routes/notificationRoutes.js` — `GET`, `POST`, `PUT`, and `DELETE /api/notifications`. Coordinate initial checkout notification creation inside `POST /api/orders` with Farah.

**Additional Responsibilities / Coordination**

- Agree on Order schema and status values with Farah.
- Test order ownership, admin-only status updates, notification ownership/read state, and duplicate event handling.

### Workload Comparison

The supplied hour figures are planning estimates from the original task-distribution document; they are not recorded or measured hours.

| Member | Planning estimate | Main effort |
| :--- | :---: | :--- |
| Shehab | 42 hours | Authentication, sessions, authorization, and validation |
| Ziad | 43 hours | Restaurants, reviews, ratings, and tests |
| Maria | 42 hours | Meals, favorites, and consistency tests |
| Farah | 45 hours | Cart, pricing, and multi-restaurant checkout |
| Carole | 43 hours | Order lifecycle, notifications, and tests |
| Youssef | Not supplied | Additional home/theme scope, admin CRUD, Surprise Me, integration, and coordination; estimate separately |

The distribution document identifies Youssef's additional implementation and coordination scope but does not provide an hour estimate. No measured total should be inferred for him.

### Shared-File Boundaries

| Shared file | Split ownership | Coordination rule |
| :--- | :--- | :--- |
| `backend/routes/restaurantRoutes.js` | Ziad: customer `GET` and `GET /:id`; Youssef: admin `POST`, `PUT`, and `DELETE` | Agree on Restaurant schema and response shape before changes. |
| `backend/routes/mealRoutes.js` | Maria: customer `GET` and `GET /:id`; Youssef: admin `POST`, `PUT`, and `DELETE` | Agree on Meal schema and Restaurant reference before changes. |
| `backend/routes/authRoutes.js` | Shehab: authentication/session/profile; Youssef: `POST /surprise` | Avoid simultaneous edits; perform a joint review before merge. |
| `backend/routes/orderRoutes.js` | Farah: checkout `POST`; Carole: `GET`, `GET /:id`, `PUT`, and lifecycle | Freeze the Order schema/status contract before integration. |
| `frontend/index.html`, `frontend/Css/style.css`, and `frontend/java-script/script.js` | Feature-scoped UI areas in central shared files | Use separate branches, small commits, and review before merge. |
| `backend/server.js` | Shared integration file; Youssef coordinates changes | No route-mount/configuration changes without review and an impact notice. |

### Technical and Fairness Notes

- The base distribution follows the current code organization. Several route files are intentionally shared and must be divided by handler or HTTP method.
- Youssef's scope includes Home/Landing, theme and responsive UI, admin CRUD for restaurants and meals, Surprise Me, integration, merge coordination, and regression QA. This is broader than the other listed allocations and should not be treated as equal to the 42–45 hour estimates without a separate workload record.
- Farah owns `POST /api/orders` checkout creation from Cart; Carole owns order retrieval/update and lifecycle operations. Carole owns the `Order.js` schema; Farah implements against the agreed schema contract.
- The supplied distribution does not assign a specific owner for automated test infrastructure or ongoing seed-catalog maintenance in `backend/data.js` / `backend/seed.js`. The team should agree on these tasks without silently moving existing feature responsibilities.
- Each member tests their own feature. Youssef coordinates integration/regression testing but should not become the sole tester for every feature.

### Team Rules

1. Phase 1: implement Frontend UI responsibilities only; do not record Backend tasks as Phase 1 work.
2. Phase 2: implement Backend Models and Routes according to the ownership above. Any later UI/API wiring remains a separately identified Frontend integration task.
3. Use one feature branch per member. Do not edit the same shared file concurrently.
4. Notify every API consumer before changing a Model or response contract.
5. Each member tests valid and invalid input and relevant `400`, `401`, `403`, and `404` cases for their APIs.
6. Do not merge a feature until code review, syntax checks, and test instructions are recorded.
7. Track planning estimates separately from actual hours; the estimates above are not timesheets.


## Installation and Running the Project

### Architecture and prerequisites

The only `package.json` is `backend/package.json`. The frontend has no separate npm dependency installation. Express serves the static frontend from `frontend/` and exposes the API under `/api`. The backend package requires Node.js `>=18`.

Install:
- Node.js 18 or later (a compatible LTS release is recommended).
- npm (included with Node.js).
- Git.
- Visual Studio Code.
- MongoDB Community locally or MongoDB Atlas.
- A modern browser.

### Windows (PowerShell)

```powershell
git clone <REPOSITORY_URL>
cd FESEKAA
code .
Copy-Item backend/.env.example backend/.env
# Edit backend/.env now: set MONGODB_URI and SEED_ADMIN_PASSWORD (8+ characters)
cd backend
npm install
npm run seed
npm run dev
```

For Command Prompt, create the environment file with:

```bat
copy backend\.env.example backend\.env
```

Open `http://localhost:5000`. Stop the server with `Ctrl+C`.

### macOS (Terminal)

Install Node.js from nodejs.org, or use Homebrew if already installed:

```bash
brew install node
node -v
npm -v
git --version
```

If Git is unavailable, install Xcode Command Line Tools with `xcode-select --install`. Clone and configure:

```bash
git clone <REPOSITORY_URL>
cd FESEKAA
code .
cp backend/.env.example backend/.env
# Edit backend/.env: set MONGODB_URI and SEED_ADMIN_PASSWORD (8+ characters)
cd backend
npm install
npm run seed
npm run dev
```

Open `http://localhost:5000`. Stop the server with `Ctrl+C`. macOS uses forward slashes in paths; Windows commonly uses backslashes.

### Environment variables

Create `backend/.env` from `backend/.env.example` on each developer machine. No original `backend/.env` file was present in either supplied archive.

| Variable | Purpose | Notes |
|---|---|---|
| `PORT` | Express port | Defaults to `5000` |
| `MONGODB_URI` | MongoDB connection string | Defaults to local `fesekaa` database |
| `SESSION_SECRET` | Express session signing secret | Required in production; development fallback exists |
| `NODE_ENV` | Runtime mode | `development` locally; `production` on deployment |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins | Optional |
| `COOKIE_SAMESITE` | Session cookie SameSite policy | `lax` for same-origin; `none` for cross-origin HTTPS |
| `SEED_ADMIN_EMAIL` | Seeded admin account email | Optional |
| `SEED_ADMIN_PASSWORD` | Seeded admin password | Optional; keep private |
| `FRONTEND_URL` | Legacy CORS fallback read by `server.js` | Not present in `.env.example` |

Local MongoDB default: `mongodb://127.0.0.1:27017/fesekaa`. Start MongoDB before `npm run seed`. For Atlas, use the connection string in `MONGODB_URI`; never commit it.

### Create the administrator account (required to test Manage)

The seed script creates/synchronizes the administrator only when `SEED_ADMIN_PASSWORD` is set to a real password with at least 8 characters. The example email is `admin@fesekaa.alex.demo`.

1. Copy `backend/.env.example` to `backend/.env`.
2. Open `backend/.env` in a text editor.
3. Set `MONGODB_URI` to a MongoDB database you can access (local MongoDB or your own MongoDB Atlas URI).
4. Set `SESSION_SECRET` to a long, private random value.
5. Keep `SEED_ADMIN_EMAIL=admin@fesekaa.alex.demo`, or change it to an email you control.
6. Replace `SEED_ADMIN_PASSWORD=replace_with_admin_seed_password` with a private password of at least 8 characters. Do not share it or commit the `.env` file.
7. Save the file, then run the seed command from `backend/`:

```bash
npm run seed
```

When the command prints `Admin account synced.`, the admin account has been created or updated. Start the app with `npm run dev`, open `http://localhost:5000`, and sign in using the email and password you set above. The admin role enables the Manage Catalog create/edit/delete actions. If `Admin account synced.` does not appear, check that `SEED_ADMIN_PASSWORD` is not empty or still the example placeholder.

### Database and health check

Run `npm run seed` from `backend/` after MongoDB is available. The seed script uses `backend/data.js`. Check `http://localhost:5000/api/health`; a connected database should report `ok: true` and `dbConnected: true`.

### Troubleshooting

- `node` or `npm` not found: reinstall Node.js, check PATH, and open a new terminal.
- MongoDB connection failure: start MongoDB or verify `MONGODB_URI` and Atlas network access.
- Port already in use: change `PORT` in `backend/.env` and open the matching URL.
- Missing `.env`: copy `.env.example` to `.env` in `backend/`.
- Module not found: run `npm ci` from `backend/`.
- CORS/session problems: verify `CORS_ORIGIN`, `COOKIE_SAMESITE`, HTTPS and browser cookies.
- Frontend/API connection failure: use the Express URL, not `file://`.
- Git conflict: inspect `git status`, resolve conflict markers, stage the file, then continue merge/rebase.
- Browser error: inspect DevTools Console and Network for `/api` requests.

## Environment Variables and Security

Never publish `backend/.env`, database credentials, session secrets, admin passwords, access tokens, `node_modules`, or logs. `.gitignore` excludes local environment files and dependencies. GitHub contributors should copy `.env.example` to a private `backend/.env` on their own machine.

`server.js` reads `CORS_ORIGIN` (or the legacy `FRONTEND_URL` fallback), `COOKIE_SAMESITE`, `NODE_ENV`, `PORT`, `MONGODB_URI`, and `SESSION_SECRET`. `seed.js` uses `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

## Repository Safety

The GitHub-ready project intentionally excludes `backend/.env` and every `node_modules/` directory. Keep your working `.env` file on your own computer; never commit database credentials, session secrets, or admin passwords. The committed `backend/.env.example` is a template only and must be configured before seeding.

## Project Documentation Files

The `docs/` folder contains only the documentation and design references currently included with the project:

- [English Team Task Distribution](./docs/FESEKAA_Team_Task_Distribution_EN.docx) — detailed Phase 1 Frontend and Phase 2 Backend responsibilities, file ownership, shared-file boundaries, workload estimates, and team coordination rules.
- [Final Color System Specification](./docs/Final%20Color%20System%20Specification%20.docx) — the project's visual color-system reference.
- [Figma Design Reference](./docs/Premium_Stays_FIGMA.pdf) — the supplied design reference.
- `docs/screenshots/` — application screenshots used in this README to show Light Mode, Dark Mode, and key interface states.

The setup guides and Arabic task-distribution document are not listed as project deliverables in the current `docs/` folder. Local setup instructions are provided directly in this README and in `WINDOWS_RUNNING_GUIDE.md`.

- [Change and Verification Report](./FINAL_TESTING_REPORT.md)


## Local Windows Package Notes

For local Windows development, create `backend/.env` from `backend/.env.example`, confirm that the database configured in `MONGODB_URI` is reachable, and then run `Run_FESEKAA_Windows.bat` from the project root. The script starts the backend and opens `http://localhost:5000`. The batch file does not create the environment file or seed the database; complete those setup steps first.


## Final UI consistency update

The integrated meal/restaurant Details view now uses the same FESEKAA desktop navigation layout as the home page (brand, five navigation links, notification, cart, theme, and account controls). The extra “Back to FESEKAA” button previously displayed below the footer has been removed; the footer remains unchanged.
