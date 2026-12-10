# FESEKAA — Official University Requirements Checklist

Source: Alexandria University, Faculty of Computers and Data Science, Web Programming, Fall 2026 Phase 1 and Phase 2 PDFs supplied with this project.

Status key: **Verified statically** means confirmed by source inspection; **Implemented, runtime unverified** means code/data is present but execution against MongoDB/browser was not possible in this environment; **Manual** means team action or external submission is required.

## Phase 1 — Front-End Web Development

| Official requirement | Status | Evidence / notes |
|---|---|---|
| Choose one realistic, non-trivial real-world application | Verified statically | FESEKAA is a restaurant and meal discovery/food ordering application. |
| Landing page recreated from the provided Figma reference | Implemented; visual match not independently verified | Existing `frontend/index.html` and `frontend/Css/style.css` retained. The original Figma source/frame was not included as an inspectable design file, so pixel-exact comparison cannot be certified. |
| Landing page supports Light and Dark themes | Implemented; browser runtime unverified | Existing theme bootstrap/service and styles retained; screenshots are in `docs/screenshots/`. |
| HTML, CSS and JavaScript only; no page builder/template | Verified statically | Vanilla HTML/CSS/JavaScript frontend; no page-builder dependency found. |
| At least three meaningful pages beyond landing | Implemented; browser runtime unverified | Existing app includes auth, listing, cart, checkout, orders, favorites, profile, settings and manage views; added independent `frontend/details.html` for restaurant/meal details. |
| Team of 6–7 for Phase 1; each member contributes | Manual | README lists six members. Each member must confirm their own contribution; contribution cells remain intentionally unclaimed placeholders. |

## Phase 2 — Back-End and API

| Official requirement | Status | Evidence / notes |
|---|---|---|
| One project folder with `backend/` and `frontend/` | Verified statically | Both directories exist under `FESEKAA/`. |
| Node.js, Express and MongoDB/Mongoose | Verified statically | Backend package and server use Express, Mongoose, MongoDB sessions. |
| `npm install`, `npm run seed`, `npm run dev` workflow | Implemented; clean install not verified | Scripts exist in `backend/package.json`; run them from `backend/` as described in README and Windows guide. |
| At least two Mongoose collections/models | Verified statically | Eight models exist: User, Restaurant, Meal, Cart, Order, Favorite, Review, Notification. |
| At least five fields per each of two collections, with required fields | Verified statically | Restaurant and Meal schemas each define more than five fields and required validation. Other models also present. |
| Main collection seeded with at least 10 realistic documents | Verified in seed source | `RESTAURANTS_DATA` contains 17 restaurant records; `MEAL_OFFERS_DATA` contains 78 meal offers. Database insertion itself was not run. |
| Main collection GET all + filter | Implemented; runtime unverified | `GET /api/restaurants` supports cuisine/category/area/search/orderable/sort; `GET /api/meals` supports restaurant/category/search/available/sort. |
| Main collection GET by ID | Implemented; runtime unverified | `GET /api/restaurants/:id` and `GET /api/meals/:id`. |
| Main collection POST | Implemented; runtime unverified | Admin-protected restaurant and meal creation routes. |
| Main collection PUT | Implemented; runtime unverified | Admin-protected restaurant and meal update routes. |
| Main collection DELETE | Implemented; runtime unverified | Admin-protected restaurant and meal delete routes. |
| Second collection GET and POST | Implemented; runtime unverified | Reviews provide public GET and POST; additional visitor-created and user-created resources are implemented in other routes. |
| Invalid/missing input or invalid ID returns 400; missing record returns 404 | Implemented in inspected routes; runtime unverified | Explicit validation and ID checks are present in restaurant/meal routes; global CastError/ValidationError handling is present. |
| Landing page fetches at least one API-backed card section | Implemented; runtime unverified | Existing frontend service modules and main application script load catalog data via Fetch API. |
| Listing and independent Details page use API data | Implemented; runtime unverified | Existing listing fetches catalog; new `details.html?type=restaurant&id=...` and `details.html?type=meal&id=...` fetch detail records by ID. |
| Manage page can add/edit/delete items | Implemented; runtime unverified | Existing `#manage` interface and admin-protected CRUD routes. |
| Second-collection form creates one | Implemented; runtime unverified | Existing review submission form posts to `/api/reviews`. |
| Data persists after server restart | Implemented by MongoDB persistence; runtime unverified | Models and MongoDB connection are configured; restart persistence could not be exercised without MongoDB. |
| README with project, team, tech stack, run instructions, API routes and screenshots | Implemented; team contributions incomplete | README and screenshots included. Contribution descriptions need member confirmation. |
| Public GitHub repository; `.env` and `node_modules` excluded; verify incognito access | Manual | ZIP is prepared to be public-safe; repository creation/publication and incognito check require the team. |
| Team size | Manual | Phase 2 allows up to 7 special-department members or up to 10 general-department members. Six names are listed in README; department classification should be confirmed by the team. |
| Team registration and project submission through Google Form by 16 Dec 2026, 10:00 PM | Manual | External form submission is not performed here. |

## Additional requested application scope (not extra official PDF requirements)

The project also includes authentication, cart/checkout, orders, favorites, reviews, notifications, profile/settings, theme switching, and admin management. Their source implementations were inspected, but end-to-end runtime behavior remains unverified without a running MongoDB instance and browser test session.
