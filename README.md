# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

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

## Phase 6 – Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Purpose |
| --- | --- |
| PORT | Backend server port (default: 5002) |
| MONGODB_URI | MongoDB connection string |
| CLIENT_URL | Allowed frontend origin for CORS |
| VITE_API_URL | Frontend API base URL |

### Local Setup

Install dependencies:

```bash
npm install
```

Start the backend:

```bash
npm run server
```

Start the frontend in a separate terminal:

```bash
npm run dev
```

### Security Configuration

- Environment files are excluded from Git.
- CORS restricts requests from browser origins.
- Express identification header is disabled.
- Dependency audit reported zero known vulnerabilities.

### Configuration Verification

- MongoDB connection: Passed using a temporary test database.
- Backend syntax check: Passed.
- Public recipe API integration: Passed.
- Frontend production build: Passed.

### Deployment Notes

Set the production MongoDB connection string and frontend origin
on the hosting platform.

Set VITE_API_URL to the deployed backend API URL before building
the frontend.

Production HTTPS, authentication integration, and final
end-to-end testing are pending.