# Authentication, Users, Bookmarks & Cookbooks API

## Overview

This module handles user accounts and everything that belongs to a
single user: registration and login, token authentication, the profile
and dietary preferences, admin user management (suspend/reactivate),
bookmarks, and Personal Cookbook collections.

It also provides the authentication middleware that sets `req.user` for
every request with a valid token.

Live API: https://recipe-share-kfupm.vercel.app/api (for example
`POST https://recipe-share-kfupm.vercel.app/api/auth/login`). Locally the
same routes run on `http://localhost:5002/api`.

Owner: Member 1 (Jomanah Alshammary)

## Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose
- bcryptjs (password hashing)
- jsonwebtoken (JWT)

## Running the Server

1. Install dependencies from the project root:

   ```
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values:

   | Variable | Example | Notes |
   | --- | --- | --- |
   | PORT | 5002 | API port |
   | MONGODB_URI | mongodb://127.0.0.1:27017/recipe-share | local MongoDB or an Atlas connection string |
   | CLIENT_URL | http://localhost:5173 | front-end URL allowed by CORS |
   | JWT_SECRET | (long random string) | required, the server will not start without it |
   | JWT_EXPIRES_IN | 7d | token lifetime |
   | ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD | | only used by `npm run seed:admin` |

3. Create the first admin account (registration never creates admins):

   ```
   npm run seed:admin
   ```

   Running it again is safe. If the email already has an account, that
   account is promoted to admin and keeps its password.

4. Start the API:

   ```
   npm run server       # or: npm run server:dev (restarts on changes)
   ```

   `GET http://localhost:5002/api/health` should return `{ "status": "ok" }`.
   The live API answers the same at
   https://recipe-share-kfupm.vercel.app/api/health.

## Folder Structure

```
server/
  app.js                    Express app, mounts every module's routes
  server.js                 connects to MongoDB, then starts listening
  config/
    env.js                  loads .env
    database.js
  middleware/
    auth.js                 authenticate, requireAuth, requireAdmin
    errorHandler.js         JSON 404 and error responses
  scripts/
    createAdmin.js          npm run seed:admin
  modules/auth-users/
    models/                 User, Bookmark, Cookbook
    controllers/            auth, user, adminUser, bookmark, cookbook
    routes/                 one router per controller
    validators/             auth, user, cookbook and id validation
    data/dietaryOptions.js  same option lists as the Profile page
    utils/
      token.js              sign / verify JWT
      savedRecipes.js       keeps bookmarks and cookbooks in sync
      recipeCleanup.js      removes a deleted recipe from user data
      recipeSummary.js      recipe fields shown on cards
```

## Database Models

### User

| Field | Type | Notes |
| --- | --- | --- |
| name | String | required, max 60 characters |
| email | String | required, unique, stored lowercase |
| username | String | optional, unique ignoring case once set |
| password | String | bcrypt hash, never returned by the API |
| role | String | `user` (default) or `admin` |
| status | String | `active` (default) or `suspended` |
| avatar | String | image URL or image data URL |
| dietPreferences | [String] | from the Profile page diet list |
| allergensToAvoid | [String] | from the Profile page allergen list |
| customDietaryRestrictions | [String] | free text, max 20 items of 50 characters |
| createdAt / updatedAt | Date | automatic |

### Bookmark

| Field | Type | Notes |
| --- | --- | --- |
| userId | ObjectId (User) | set from the token |
| recipeId | ObjectId (Recipe) | required |
| createdAt / updatedAt | Date | automatic |

A recipe can be bookmarked once per user (unique index on `userId + recipeId`).

### Cookbook

| Field | Type | Notes |
| --- | --- | --- |
| userId | ObjectId (User) | set from the token |
| name | String | required, max 40 characters, unique per user ignoring case |
| description | String | optional, max 200 characters |
| icon | String | an emoji, default 📁 |
| recipeIds | [ObjectId] (Recipe) | the recipes in this cookbook |
| createdAt / updatedAt | Date | automatic |

## Authentication

Log in or register to get a token, then send it with every protected request:

```
Authorization: Bearer <token>
```

`authenticate` runs before every `/api` route:

- No `Authorization` header: the request continues as a guest, so public
  routes keep working.
- Valid token: `req.user` is set to `{ id, name, email, role }`.
- Invalid or expired token: `401`. Suspended account: `403`.

The token only stores the user id. Role and status are read from the
database on each request, so suspending a user takes effect immediately.

In the tables below, Auth is `public` (no token needed), `user` (any logged-in user) or `admin`.

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | /api/auth/register | public | Create an account, returns token and user |
| POST | /api/auth/login | public | Log in, returns token and user |
| GET | /api/auth/me | user | The logged-in user |

### Profile & Preferences

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/users/profile | user | Profile and dietary preferences |
| PUT | /api/users/profile | user | Update any of name, email, username, avatar |
| PUT | /api/users/preferences | user | Update any of the three preference lists |

Renaming a user also updates the author name shown on their recipes and
reviews.

### Admin User Management

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/admin/users | admin | All users, newest first (`?status=active\|suspended`, `?q=` name or email) |
| PATCH | /api/admin/users/:id/status | admin | Suspend or reactivate a user |

Admins can not change their own status or suspend another admin.

### Bookmarks

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/bookmarks | user | Your bookmarks, newest first, with recipe details |
| POST | /api/bookmarks | user | Bookmark a published recipe `{ "recipeId": "..." }` |
| DELETE | /api/bookmarks/:recipeId | user | Remove a bookmark |

### Cookbooks

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/cookbooks | user | Your cookbooks with their recipes |
| GET | /api/cookbooks/:id | user | One cookbook |
| POST | /api/cookbooks | user | Create `{ name, description?, icon? }` |
| PUT | /api/cookbooks/:id | user | Rename or change description/icon |
| DELETE | /api/cookbooks/:id | user | Delete a cookbook |
| POST | /api/cookbooks/:id/recipes/:recipeId | user | Add a recipe |
| DELETE | /api/cookbooks/:id/recipes/:recipeId | user | Remove a recipe |

Bookmarks and cookbooks stay in sync the same way the Personal Cookbook
page works:

- Adding a recipe to a cookbook also bookmarks it.
- Removing a bookmark also removes the recipe from your cookbooks.
- Removing a recipe from one cookbook, or deleting a cookbook, keeps the bookmark.

Another user's cookbook always answers `404`, the same as a cookbook that
does not exist. Recipes hidden by an admin are left out of bookmark and
cookbook lists, and come back if the recipe is published again.

## Request & Response Examples

### Register

`POST /api/auth/register`

```json
{
  "name": "Amal",
  "email": "amal@kfupm.edu.sa",
  "password": "password1"
}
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

### Login

`POST /api/auth/login`

```json
{ "email": "amal@kfupm.edu.sa", "password": "password1" }
```

Response `200 OK`: same shape as register. A wrong email or password
returns `401` with `{ "message": "Incorrect email or password" }`.

### Update dietary preferences

`PUT /api/users/preferences`

```json
{
  "dietPreferences": ["vegetarian", "Gluten-free"],
  "allergensToAvoid": ["Peanuts"],
  "customDietaryRestrictions": ["No onions"]
}
```

Response `200 OK`: the updated user. Values are matched to their official
spelling (`"vegetarian"` is saved as `"Vegetarian"`) and duplicates are
removed.

### Suspend a user

`PATCH /api/admin/users/6b140babe2911841bcfa53e3/status`

```json
{ "status": "suspended" }
```

Response `200 OK`

```json
{
  "_id": "6b140babe2911841bcfa53e3",
  "id": "6b140babe2911841bcfa53e3",
  "name": "Nora Fahad",
  "email": "nora@kfupm.edu.sa",
  "role": "user",
  "status": "suspended",
  "joined": "2026-12-05",
  "createdAt": "2026-12-05T13:03:39.033Z",
  "updatedAt": "2026-12-05T13:03:39.433Z"
}
```

(preference fields left out for space)

### Create a cookbook

`POST /api/cookbooks`

```json
{
  "name": "Weeknight dinners",
  "description": "Quick meals for busy evenings",
  "icon": "🍲"
}
```

Response `201 Created`: the new cookbook with an empty `recipeIds` list.

### Add a recipe to a cookbook

`POST /api/cookbooks/6b140babe2911841bcfa53e7/recipes/6b140babe2911841bcfa53e4`

Response `200 OK`

```json
{
  "_id": "6b140babe2911841bcfa53e7",
  "userId": "6b140ba8e2911841bcfa53e2",
  "name": "Weeknight dinners",
  "description": "Quick meals for busy evenings",
  "icon": "🍲",
  "recipeIds": [
    {
      "_id": "6b140babe2911841bcfa53e4",
      "title": "Chicken Kabsa",
      "category": "Dinner",
      "cookingTime": 30,
      "servings": 2,
      "difficulty": "Easy",
      "image": "",
      "status": "Published",
      "authorName": "Admin"
    }
  ],
  "createdAt": "2026-12-05T13:03:39.878Z",
  "updatedAt": "2026-12-05T13:03:39.916Z"
}
```

(some recipe fields left out for space)

### Get bookmarks

`GET /api/bookmarks`

Response `200 OK`. `collectionIds` lists your cookbooks that contain the recipe.

```json
[
  {
    "_id": "6b140babe2911841bcfa53e5",
    "userId": "6b140ba8e2911841bcfa53e2",
    "recipeId": {
      "_id": "6b140babe2911841bcfa53e4",
      "title": "Chicken Kabsa",
      "category": "Dinner",
      "cookingTime": 30,
      "status": "Published"
    },
    "collectionIds": ["6b140babe2911841bcfa53e7"],
    "createdAt": "2026-12-05T13:03:39.811Z",
    "updatedAt": "2026-12-05T13:03:39.811Z"
  }
]
```

## Error Responses

All errors use the team's JSON format:

```json
{
  "message": "Validation failed",
  "errors": ["name is required", "A valid email is required", "password must be at least 8 characters"]
}
```

| Status | When |
| --- | --- |
| 400 | Invalid id, invalid body or query, malformed JSON |
| 401 | No token, invalid or expired token, wrong email or password |
| 403 | Suspended account, not an admin, suspending another admin |
| 404 | User, recipe, bookmark or cookbook not found (including another user's cookbook) |
| 409 | Email or username already used, recipe already bookmarked, duplicate cookbook name |
| 500 | Unexpected server error |

## Integration Notes

- **Deleted recipes:** `removeRecipeFromUserData(recipeId)` in
  `utils/recipeCleanup.js` removes a deleted recipe from all bookmarks and
  cookbooks. It runs when a recipe is deleted. Lists also skip recipes
  that no longer exist, so the helper only keeps the database clean.
- **Front end:** the API uses the same field names as the front end
  (`dietPreferences`, `allergensToAvoid`, `customDietaryRestrictions`,
  bookmark `collectionIds`). The login, sign-up, profile and Personal
  Cookbook pages call these endpoints through `src/services/authApi.js`,
  `userApi.js` and `savedRecipesApi.js`; the token is kept in
  `AuthContext` (`useAuth().token`). The admin login and the Manage Users
  list use `src/services/adminUsersApi.js` with their own admin token.
  How the pages use each endpoint is described in the root README under
  "Login in the front end".

## Testing

`postman/auth-users.postman_collection.json` has 38 requests with
test assertions covering success and error cases for every endpoint.

1. Import the collection into Postman.
2. Set the collection variables `baseUrl` (default
   `http://localhost:5002/api`; for the live API use
   `https://recipe-share-kfupm.vercel.app/api`), `adminEmail` and
   `adminPassword` (the values used with `npm run seed:admin`).
3. Run the collection. The folders run in order: Auth saves the tokens,
   and the later folders reuse them.

It can also run from the command line with newman:

```
npx newman run server/modules/auth-users/postman/auth-users.postman_collection.json --env-var "adminPassword=<your admin password>"
```

Last run: 38 requests, 51 assertions, 0 failures.

| Area | Checked |
| --- | --- |
| Auth | register, duplicate email, invalid data, login, wrong password, admin login, me, missing token |
| Profile | get, update, invalid email, preferences with spelling normalized, unknown diet |
| Admin | list, search, non-admin blocked, suspend, suspended user blocked, reactivate, invalid status |
| Bookmarks | add, duplicate, invalid id, list, remove, remove twice |
| Cookbooks | create, duplicate name, list, rename, add recipe (also bookmarks it), private to owner, remove recipe, delete |
