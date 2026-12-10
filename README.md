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
- **Independent Details pages:** Restaurant and meal cards open `frontend/details.html?type=restaurant&id=...` or `?type=meal&id=...`. The page fetches the requested record by ID, so direct links and refreshes resolve independently of the main page's modal state.
- **Persistent checkout reconciliation:** entering Checkout refreshes the signed-in user's cart from MongoDB before rendering, rather than trusting a potentially stale in-memory snapshot. Order creation reads only the authenticated user's persisted cart; stale client-submitted item arrays are not used as a fallback.
- **Meal Details purchasing:** the standalone Meal Details page supports quantity selection (1–20), Add to Cart, and Buy Now. Buy Now persists the selection through the existing cart API and opens the existing checkout route.
- **Restaurant menu cards:** Restaurant Details displays responsive meal cards with availability, price, detail navigation, and Add to Cart actions.
- **Windows one-click startup:** run `Run_FESEKAA_Windows.bat` from the extracted project folder. See `WINDOWS_RUNNING_GUIDE.md`.

---

## Team Members

| Member | Full Name | Student ID | Role / Contribution |
| :--- | :--- | :--- | :--- |
| 1 | يوسف وليد السيد محمود | `2406247932` | Home/Landing UI, admin catalog management, Surprise Me, integration |
| 2 | شهاب الدين محمد حجازي | `2406244831` | Authentication UI, users, sessions and authentication middleware |
| 3 | زياد محمد عبدالنبي علي حسن | `2406241225` | Restaurant listing/details, reviews and ratings |
| 4 | ماريا تامر حلمي | `2406246708` | Meal listing/details and favorites |
| 5 | فرح شادي نبيل | `2406241797` | Cart, pricing, checkout and order creation |
| 6 | كارول سامح فوزي | `2406246330` | Order history/status lifecycle and notifications |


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
│   ├── details.html                 # Standalone restaurant/meal Details page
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
│   │   ├── details.js                 # API-backed standalone Details page
│   │   ├── entry.js                   # App module entry point
│   │   ├── init.js                    # Pre-paint theme initialization (cookie only)
│   │   └── script.js                  # Core frontend UI & Fetch integration
│   ├── webfonts/                      # Bundled FontAwesome assets
│   └── index.html                     # Single-page frontend shell
├── docs/
│   ├── screenshots/                   # Light & dark mode application screenshots
│   ├── FESEKAA_Project_Setup_Guide_AR.docx
│   ├── FESEKAA_Project_Setup_Guide_EN.docx
│   ├── FESEKAA_Team_Task_Distribution_AR.docx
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

## Share the Website Online (Render + MongoDB Atlas)

**Important:** Uploading source code to GitHub does not run the backend or provide a database. To let friends use FESEKAA from their own devices, deploy the complete application and connect it to a cloud MongoDB database.

This project is configured for a **single Render web service**: Express serves the frontend and `/api` from the same public HTTPS domain. This avoids cross-domain session-cookie and CORS problems.

### 1. Create a cloud MongoDB database
1. Create a MongoDB Atlas cluster.
2. Create a database user and a strong password.
3. In Atlas Network Access, allow the Render service to connect (for a student demo, `0.0.0.0/0` is commonly used; use a strong database password and do not share it).
4. Copy the Atlas connection string and replace the password placeholder. Use database name `fesekaa`, for example:
   `mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/fesekaa?retryWrites=true&w=majority`

### 2. Upload the project source
Upload the `FESEKAA` project folder to a Git repository that you control. Do not upload `backend/.env`, `node_modules`, or credentials. The root `.gitignore` excludes these sensitive/generated files. Keep `.gitignore`; it is a safety file, not a deployment dependency.

### 3. Create the Render service
1. In Render, choose **New + → Blueprint** and connect the repository.
2. Render detects the root `render.yaml`. The service is intentionally configured with the repository root as its working directory so both `backend/` and `frontend/` are included.
3. In the service environment settings, set:
   - `MONGODB_URI`: your MongoDB Atlas connection string.
   - `SEED_ADMIN_PASSWORD`: a strong password of at least 8 characters for the seeded admin account.
   - `SESSION_SECRET`: keep the generated secret created by the Blueprint.
   - `NODE_ENV`: `production`.
   - `COOKIE_SAMESITE`: `lax` (the frontend and API use the same domain).
4. Deploy and wait for the service to become **Live**.

### 4. Seed the online database once
From your own Windows computer, open CMD in `FESEKAA/backend`, then temporarily point the seed command to the Atlas database.

PowerShell:
```powershell
$env:MONGODB_URI="YOUR_MONGODB_ATLAS_CONNECTION_STRING"
$env:SEED_ADMIN_PASSWORD="YOUR_STRONG_ADMIN_PASSWORD"
npm run seed
Remove-Item Env:MONGODB_URI
Remove-Item Env:SEED_ADMIN_PASSWORD
```

CMD:
```bat
set "MONGODB_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING"
set "SEED_ADMIN_PASSWORD=YOUR_STRONG_ADMIN_PASSWORD"
npm run seed
set MONGODB_URI=
set SEED_ADMIN_PASSWORD=
```

This inserts the restaurants, meal offers, featured reviews, and configured admin account into Atlas. The seed is idempotent and can be safely repeated. Keep the connection string and admin password private.

### 5. Verify and share
Open `https://YOUR-SERVICE.onrender.com/api/health`. A healthy response must include:
- `"ok": true`
- `"dbConnected": true`

Then share `https://YOUR-SERVICE.onrender.com` with friends. They do not need Node.js, MongoDB, or a local server.

### Local use versus online use
- **Local Windows development:** run MongoDB locally, create `backend/.env`, run `npm install`, then `npm run dev` from `backend`. The default API port is `5000`; open `http://localhost:5000` (not the HTML file directly).
- **Online demo:** the hosted Render URL uses the Render-assigned port automatically and the cloud Atlas database. Do not hard-code `5000` or `5055` in the hosted environment.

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


## Independent Details pages

Restaurant and meal cards link to a standalone Details page. Examples (replace the IDs with real MongoDB IDs):

- `http://localhost:5000/details.html?type=restaurant&id=RESTAURANT_ID`
- `http://localhost:5000/details.html?type=meal&id=MEAL_ID`

The page requests the record from the API on each load; it does not depend on a previous modal or in-memory selection. Existing modal-based details used by in-app workflows are retained.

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

| No. | Team Member | Student ID | Primary Ownership |
|---:|---|---|---|
| 1 | Youssef Waleed El-Sayed Mahmoud | 2406247932 | Home/Landing UI, admin catalog CRUD, Surprise Me, integration |
| 2 | Shehab El-Din Mohamed Hegazy | 2406244831 | Authentication, users, sessions |
| 3 | Ziad Mohamed Abdelnaby Ali Hassan | 2406241225 | Customer-facing restaurants, reviews, ratings |
| 4 | Maria Tamer Helmy | 2406246708 | Customer-facing meals, favorites |
| 5 | Farah Shady Nabil | 2406241797 | Cart, pricing, checkout, order creation |
| 6 | Carol Sameh Fawzy | 2406246330 | Order history/status lifecycle, notifications |

### Official Phase 1 scope (Frontend only)

Phase 1 consists of the Figma-matched Landing Page, Light/Dark Mode, at least three additional pages, HTML5, CSS3, JavaScript, and responsive UI. Backend development is not part of the official Phase 1 scope. Any extra pages or interactions are internal additional work.

### Phase 1 allocation

- **Youssef:** Home/Landing Page, hero, categories, featured restaurants/meals, navigation, themes, responsive behavior, shared UI and final frontend integration. Additional internal work includes extra sections/pages, animations, Surprise Me UI, visual consistency, integration and responsive QA.
- **Shehab:** Login and Registration UI, forms, password visibility, client-side validation, loading/error/success states and guest/authenticated UI.
- **Ziad:** Restaurant listing/cards, search/filter/sort where supported, Restaurant Details, restaurant meals and reviews UI.
- **Maria:** Meal listing/cards, Meal Details, meal search and Favorites UI.
- **Farah:** Cart, quantities, restaurant grouping, totals, Checkout, delivery information and Cash on Delivery UI.
- **Carol:** My Orders, order details/status tracker and Notifications UI.

### Phase 2 allocation (Backend)

- **Youssef:** Admin restaurant/meal CRUD (`POST`, `PUT`, `DELETE` in the existing route files), `/api/auth/surprise` with a maximum of three reveals per user, API coordination and final integration.
- **Shehab:** `User.js`, registration/login/logout/session/current-user routes, password hashing, session handling and authentication middleware.
- **Ziad:** Restaurant customer-facing `GET` routes, `Restaurant.js`, `Review.js`, review routes and rating aggregation.
- **Maria:** Meal customer-facing `GET` routes, `Meal.js`, `Favorite.js`, favorites routes and duplicate/ownership validation.
- **Farah:** `Cart.js`, cart routes, cart pricing/quantity/availability validation and `POST /api/orders` checkout order creation.
- **Carol:** `Order.js`, order history/detail/status routes, `Notification.js`, notification routes and post-checkout lifecycle.

### Actual file ownership and shared-file boundaries

The current frontend is not separated into one file per page. The main application markup is in `frontend/index.html`; most application views and interactions are in `frontend/java-script/script.js`; global styles are in `frontend/Css/style.css`. The standalone details page is `frontend/details.html` with behavior in `frontend/java-script/details.js`. API client modules are in `frontend/java-script/services/`.

Backend files are organized as follows:

- `backend/server.js`, `backend/config/db.js`
- `backend/models/` — `User.js`, `Restaurant.js`, `Meal.js`, `Review.js`, `Cart.js`, `Order.js`, `Favorite.js`, `Notification.js`
- `backend/routes/` — `authRoutes.js`, `restaurantRoutes.js`, `mealRoutes.js`, `reviewRoutes.js`, `cartRoutes.js`, `orderRoutes.js`, `favoriteRoutes.js`, `notificationRoutes.js`
- `backend/middleware/authMiddleware.js`
- `backend/utils/validators.js`
- `backend/data.js`, `backend/seed.js`

Some route files are shared and must be edited by ownership region, not concurrently:
- `restaurantRoutes.js`: Ziad owns customer `GET`; Youssef owns admin `POST/PUT/DELETE`.
- `mealRoutes.js`: Maria owns customer `GET`; Youssef owns admin `POST/PUT/DELETE`.
- `authRoutes.js`: Shehab owns auth/session routes; Youssef owns `/surprise`.
- `orderRoutes.js`: Farah owns `POST` checkout creation; Carol owns order retrieval and lifecycle operations.

### Backend workload estimate

These are planning estimates, not measured hours. Youssef is excluded because of additional integration duties.

| Member | Estimated hours | Main effort |
|---|---:|---|
| Shehab | 42 | Authentication, sessions, security and tests |
| Ziad | 43 | Restaurants, reviews, ratings and tests |
| Maria | 42 | Meals, favorites and consistency tests |
| Farah | 45 | Cart, pricing and multi-restaurant checkout |
| Carol | 43 | Order lifecycle, notifications and tests |

Farah's estimate is slightly higher because checkout and pricing require additional edge-case verification. Peer review and domain-specific test ownership help keep the five workloads close.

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

- [Arabic Team Task Distribution](./docs/FESEKAA_Team_Task_Distribution_AR.docx)
- [English Team Task Distribution](./docs/FESEKAA_Team_Task_Distribution_EN.docx)
- [Arabic Windows/macOS Setup Guide](./docs/FESEKAA_Project_Setup_Guide_AR.docx)
- [English Windows/macOS Setup Guide](./docs/FESEKAA_Project_Setup_Guide_EN.docx)
- [Color System Specification](./docs/Final%20Color%20System%20Specification%20.docx)
- [Figma Design Reference](./docs/Premium_Stays_FIGMA.pdf)
- [Change and Verification Report](./FINAL_TESTING_REPORT.md)


## Local Windows Package Notes

For local Windows development, create `backend/.env` from `backend/.env.example`, confirm that the database configured in `MONGODB_URI` is reachable, and then run `Run_FESEKAA_Windows.bat` from the project root. The script starts the backend and opens `http://localhost:5000`. The batch file does not create the environment file or seed the database; complete those setup steps first.


## Final UI consistency update

The meal/restaurant details page now uses the same FESEKAA desktop navigation layout as the home page (brand, five navigation links, notification, cart, theme, and account controls). The extra “Back to FESEKAA” button previously displayed below the footer has been removed; the footer remains unchanged.
