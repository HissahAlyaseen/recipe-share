# Recipe Share

Recipe Share is a web app for sharing and organizing recipes.

## Live Application

| | URL |
| --- | --- |
| Website | https://recipe-share-kfupm.vercel.app |
| Admin login | https://recipe-share-kfupm.vercel.app/admin/login |
| API | https://recipe-share-kfupm.vercel.app/api |
| API health check | https://recipe-share-kfupm.vercel.app/api/health |

Anyone can open the website and create an account from the sign-up page.
The admin account is `admin@recipeshare.com`; its password is given in
the Blackboard submission and is not stored in this repository.

## Back-End Setup

The Express server, the MongoDB connection and authentication are set up
by Member 1 (Jomanah Alshammary). Every back-end module runs inside this
one server.

### Requirements

- Node.js 20 or newer
- MongoDB, either installed locally or a MongoDB Atlas cluster

### 1. Install

```bash
git clone https://github.com/HissahAlyaseen/recipe-share.git
cd recipe-share
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill it in. `.env` is ignored by Git, so
secrets never reach the repository.

| Variable | Example | Purpose |
| --- | --- | --- |
| PORT | 5002 | port of the API server |
| MONGODB_URI | mongodb://127.0.0.1:27017/recipe-share | MongoDB connection string (local or Atlas) |
| CLIENT_URL | http://localhost:5173 | front-end URL allowed by CORS |
| VITE_API_URL | /api | base path of the API for the front end |
| JWT_SECRET | a long random string | signs login tokens; the server will not start without it |
| JWT_EXPIRES_IN | 7d | how long a login token stays valid |
| ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD | Admin, admin@recipeshare.com, ... | used once by `npm run seed:admin` |

### 3. Create the first admin (optional)

Sign-up only creates normal users. To get an admin account:

```bash
npm run seed:admin
```

If the email already has an account, that account is made an admin.

### 4. Run the API

```bash
npm run server        # API on http://localhost:5002
npm run server:dev    # same, but restarts when a file changes
```

Check that it is up: `GET http://localhost:5002/api/health` returns
`{ "status": "ok" }`. On the live site the same check is
https://recipe-share-kfupm.vercel.app/api/health.

### 5. Run the front end

Keep the API running and, in a second terminal in the same folder:

```bash
npm run dev           # front end on http://localhost:5173
```

The Vite dev server forwards every `/api` request to the API on port
5002 (see `vite.config.js`), so the front end calls `/api/...` directly.

### 6. Deployment (Vercel and MongoDB Atlas)

The live site at https://recipe-share-kfupm.vercel.app runs the front
end and the API in one Vercel project, with the data in a free MongoDB
Atlas cluster:

- `vercel.json` sends every `/api/...` request to the API and every other
  path to the React app, so a page such as `/home` also opens on refresh.
  It also adds security headers to every response. Vercel serves the site
  over HTTPS and redirects `http://` to `https://`.
- `api/index.js` runs the same Express app (`server/app.js`) as a Vercel
  function and keeps one MongoDB connection between requests.
- `npm run build` creates the minified front end in `dist/`.

Environment variables in Vercel (Project → Settings → Environment
Variables). They are set only in Vercel, never in the code:

| Variable | Value |
| --- | --- |
| MONGODB_URI | the MongoDB Atlas connection string, with `/recipe-share` as the database name |
| JWT_SECRET | a long random string, different from the local one |
| JWT_EXPIRES_IN | 7d |
| CLIENT_URL | https://recipe-share-kfupm.vercel.app |

In MongoDB Atlas, Network Access must allow `0.0.0.0/0`, because Vercel
does not use fixed IP addresses. The admin account on Atlas is created
once with `npm run seed:admin`, with `MONGODB_URI` in `.env` pointing to
Atlas.

### Server files

```
server/
  app.js                  Express app: CORS, JSON body parsing, every module's routes
  server.js               loads .env, connects to MongoDB, then starts the API
  config/
    env.js                loads .env
    database.js           MongoDB connection
  middleware/
    auth.js               reads the login token and sets req.user
    errorHandler.js       JSON 404 and error responses
  scripts/
    createAdmin.js        npm run seed:admin
  modules/auth-users/     users, login, profile, bookmarks, cookbooks
```

### Authentication

Register or log in to get a token, then send it with every protected
request:

```
Authorization: Bearer <token>
```

Requests without a token continue as a guest. With a valid token the
server sets `req.user = { id, name, email, role }`, which any module can
read. An invalid or expired token returns `401`, and a suspended account
returns `403`.

Example: `POST /api/auth/register`

```json
{ "name": "Amal", "email": "amal@kfupm.edu.sa", "password": "password1" }
```

Response `201 Created`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "6b140ba8e2911841bcfa53e2",
    "id": "6b140ba8e2911841bcfa53e2",
    "name": "Amal",
    "email": "amal@kfupm.edu.sa",
    "role": "user",
    "status": "active",
    "avatar": "",
    "dietPreferences": [],
    "allergensToAvoid": [],
    "customDietaryRestrictions": [],
    "createdAt": "2026-12-05T13:03:36.139Z",
    "updatedAt": "2026-12-05T13:03:36.139Z"
  }
}
```

### Login in the front end

The login, sign-up, profile and Personal Cookbook pages use this API:

| Page | What it does |
| --- | --- |
| Sign up | `POST /api/auth/register`, then the user logs in |
| Log in | `POST /api/auth/login`; the token is saved in the browser |
| Any page after a refresh | `GET /api/auth/me` checks the saved token; an expired token or suspended account logs the user out |
| Profile | name, email and dietary preferences are saved with `PUT /api/users/profile` and `PUT /api/users/preferences` |
| Personal Cookbook, bookmark icon | bookmarks and cookbooks are loaded at login and every change is sent to `/api/bookmarks` and `/api/cookbooks` |
| Log out (profile page) | removes the token |
| Admin login | `POST /api/auth/login`; only accounts with the `admin` role get in. The admin token is saved apart from the normal login |
| Admin, Manage Users | the list comes from `GET /api/admin/users`; Suspend / Reactivate use `PATCH /api/admin/users/:id/status` |

To open the admin pages with the API running, create the admin account
first (step 3, `npm run seed:admin`) and log in at `/admin/login` with
the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env`. On the live site
the admin login is https://recipe-share-kfupm.vercel.app/admin/login.

Front-end code that calls a protected route can get the token from
`useAuth()`:

```js
import { useAuth } from '../hooks/useAuth'
import { apiRequest } from '../services/authApi'

const { token } = useAuth()
const data = await apiRequest('/users/profile', { token })
// or: fetch(url, { headers: { Authorization: `Bearer ${token}` } })
```

`token` is `null` when nobody has logged in. In that case the app shows
the sample user (Amal) from the earlier phases, whose data stays in the
browser only, so every page still works without the API.

Front-end files for this part:

```
src/
  context/AuthContext.jsx        user, token, login, register, logout, saveProfile, savePreferences
  services/
    authApi.js                   apiRequest helper, register/login/me, token storage
    userApi.js                   profile and preferences requests
    savedRecipesApi.js           bookmark and cookbook requests
    savedRecipesSync.js          loads bookmarks/cookbooks at login and sends every change
    savedRecipeCards.js          card data of saved recipes that come from the API
    adminUsersApi.js             admin login, user list, suspend/reactivate
  utils/recipeIds.js             compares sample recipe ids (numbers) and MongoDB ids
```

Only recipes stored in MongoDB can be bookmarked on the server. The
sample recipes (ids 1, 2, 3, ...) can still be saved, but only in the
browser.

### Authentication & User Management API

All endpoints of this module (authentication, profile and preferences,
admin user management, bookmarks and cookbooks), with request and
response examples, are documented in
[server/modules/auth-users/README.md](server/modules/auth-users/README.md).

A Postman collection for these endpoints is in
[server/modules/auth-users/postman/](server/modules/auth-users/postman/).
Import it, set `baseUrl` to `http://localhost:5002/api` (or
`https://recipe-share-kfupm.vercel.app/api` for the live API), and run
the whole collection.

### Recipe Management API

Recipe CRUD, search, ingredient substitutions, customization, and admin recipe APIs are documented in [Recipe API Documentation](server/modules/recipes/README.md).

## AI Usage

The AI tools used in each phase are listed in [AI_USAGE.md](AI_USAGE.md).

---

# Reviews, Ratings & Meal Planning API

## Overview

This module handles how users interact with recipes: reviews and star
ratings, average-rating calculation, admin review moderation, and the
weekly meal planner.

Owner: Member 3 (Leen Bahubayl)

## Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose

## Folder Structure

```
interactions/
├── models/
│   ├── Review.js              review + rating (1–5) of a recipe
│   └── MealPlanEntry.js       one filled meal slot in a user's planner
├── controllers/
│   ├── reviewController.js    reviews, ratings, reporting
│   ├── adminReviewController.js
│   └── mealPlanController.js
├── routes/
│   ├── recipeInteractionRoutes.js   /api/recipes/:recipeId/...
│   ├── reviewRoutes.js              /api/reviews
│   ├── mealPlanRoutes.js            /api/meal-plans
│   └── adminReviewRoutes.js         /api/admin/reviews
├── validators/
│   ├── idValidator.js
│   ├── reviewValidator.js
│   └── mealPlanValidator.js
└── utils/
    └── recipeCleanup.js       removes reviews/meals of a deleted recipe
```

## Database Models

### Review

| Field | Type | Notes |
| --- | --- | --- |
| recipeId | ObjectId (Recipe) | required |
| userId | ObjectId (User) | required, set from the token |
| userName | String | copied from the logged-in user |
| rating | Number | required, whole number 1–5 |
| comment | String | required, max 1000 characters |
| flagged | Boolean | `true` after a user reports it |
| flaggedBy | [ObjectId] | users who reported it (not returned publicly) |
| createdAt / updatedAt | Date | automatic |

A user can review a recipe only once (unique index on `recipeId + userId`).

### MealPlanEntry

| Field | Type | Notes |
| --- | --- | --- |
| userId | ObjectId (User) | required, set from the token |
| date | String | `YYYY-MM-DD` |
| mealType | String | `breakfast`, `lunch` or `dinner` |
| recipeId | ObjectId (Recipe) | required |

Each slot holds one recipe (unique index on `userId + date + mealType`).
An empty slot has no document.

## Authentication

Routes marked 🔒 need a logged-in user, and 🛡️ need an admin. Send the
token from the login endpoint in the header:

```
Authorization: Bearer <token>
```

## API Endpoints

### Reviews & Ratings

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/recipes/:recipeId/reviews | – | Get a recipe's reviews |
| POST | /api/recipes/:recipeId/reviews | 🔒 | Add a review and rating |
| GET | /api/recipes/:recipeId/ratings | – | Average rating and star breakdown |
| PUT | /api/reviews/:id | 🔒 owner | Update your review |
| DELETE | /api/reviews/:id | 🔒 owner | Delete your review |
| POST | /api/reviews/:id/flag | 🔒 | Report a review as inappropriate |

### Weekly Meal Planner

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/meal-plans | 🔒 | Get your meal plan (optional `?start=&end=`) |
| POST | /api/meal-plans | 🔒 | Add a recipe to an empty slot |
| PUT | /api/meal-plans/:id | 🔒 owner | Replace the recipe in a slot |
| DELETE | /api/meal-plans/:id | 🔒 owner | Remove a recipe from a slot |

### Admin Review Moderation

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/admin/reviews | 🛡️ | All reviews, flagged first (`?flagged=true` for flagged only) |
| DELETE | /api/admin/reviews/:id | 🛡️ | Remove an inappropriate review |
| PATCH | /api/admin/reviews/:id/dismiss-flag | 🛡️ | Keep a flagged review (clear the flag) |

## Request & Response Examples

### Add a review

`POST /api/recipes/6751a0f2c3b4d5e6f7a8b9c0/reviews`

```json
{
  "rating": 5,
  "comment": "Tastes just like home!"
}
```

Response `201 Created`

```json
{
  "_id": "6751b3e1a2b4c5d6e7f8a901",
  "recipeId": "6751a0f2c3b4d5e6f7a8b9c0",
  "userId": "6751a011b2c3d4e5f6a7b8c9",
  "userName": "Leen",
  "rating": 5,
  "comment": "Tastes just like home!",
  "flagged": false,
  "flaggedBy": [],
  "createdAt": "2026-12-05T09:30:00.000Z",
  "updatedAt": "2026-12-05T09:30:00.000Z"
}
```

### Get ratings

`GET /api/recipes/6751a0f2c3b4d5e6f7a8b9c0/ratings`

Response `200 OK`

```json
{
  "recipeId": "6751a0f2c3b4d5e6f7a8b9c0",
  "averageRating": 4.3,
  "totalReviews": 3,
  "breakdown": { "1": 0, "2": 0, "3": 1, "4": 0, "5": 2 }
}
```

### Update a review

`PUT /api/reviews/6751b3e1a2b4c5d6e7f8a901`

```json
{ "rating": 4 }
```

Response `200 OK`: the updated review.

### Get this week's meal plan

`GET /api/meal-plans?start=2026-12-07`

Response `200 OK` (recipe details are included):

```json
[
  {
    "_id": "6751c0aa1b2c3d4e5f6a7b8c",
    "userId": "6751a011b2c3d4e5f6a7b8c9",
    "date": "2026-12-07",
    "mealType": "lunch",
    "recipeId": {
      "_id": "6751a0f2c3b4d5e6f7a8b9c0",
      "title": "Chicken Kabsa",
      "image": "",
      "category": "Lunch",
      "cookingTime": 60,
      "servings": 4,
      "dietaryTags": ["Halal"],
      "status": "Published"
    }
  }
]
```

### Add a meal

`POST /api/meal-plans`

```json
{
  "date": "2026-12-07",
  "mealType": "lunch",
  "recipeId": "6751a0f2c3b4d5e6f7a8b9c0"
}
```

Response `201 Created`: the new entry with recipe details.

### Replace a meal

`PUT /api/meal-plans/6751c0aa1b2c3d4e5f6a7b8c`

```json
{ "recipeId": "6751a0f2c3b4d5e6f7a8b9d1" }
```

## Error Responses

All errors use the team's JSON format:

```json
{ "message": "Validation failed", "errors": ["rating must be a whole number from 1 to 5"] }
```

| Status | When |
| --- | --- |
| 400 | Invalid id, invalid body or query (validation) |
| 401 | No or invalid token |
| 403 | Editing/deleting someone else's review, or not an admin |
| 404 | Recipe, review or meal plan entry not found |
| 409 | Second review of the same recipe, or meal slot already filled |
| 500 | Unexpected server error |

## Testing

All endpoints were tested in Postman.

## Phase 6 – Deployment Configuration

### Production Environment

- Set MONGODB_URI to the hosted MongoDB database.
- Set CLIENT_URL to the deployed frontend URL.
- Set VITE_API_URL to the deployed backend API URL.
- Configure a strong JWT_SECRET.
- Keep environment secrets outside GitHub.
- Use HTTPS for production connections.

### Configuration Verification

- Production build: Passed.
- Dependency security audit: 0 known vulnerabilities.
- Backend health check: Passed.
- MongoDB test connection: Passed.
- Admin authentication API: Passed.

### Pending Verification

- Admin recipe management through the browser.
- Production database connectivity.
- Live application testing and HTTPS verification.

### Performance and Accessibility

- JavaScript and CSS minification: Passed.
- Production build size: 592 KB.
- Image alt attribute review: Passed.
- Responsive layout and live accessibility testing: Pending.