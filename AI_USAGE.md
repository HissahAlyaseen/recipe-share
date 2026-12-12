# AI Usage

This file lists the generative AI tools used in this project and the files they affected.
Full conversations and intermediate artifacts are submitted on Blackboard with each phase's AI Declaration. They are not stored in this repository.

Commits that contain AI-assisted code include a trailer such as:

```
Assisted-by: Claude (Claude Opus 5.5)
Assisted-by: ChatGPT (GPT-6)
Assisted-by: Google Gemini (Gemini 3.8 Flash)
```

## Phase 4 – Front-End

| Log ID | Member | Tool (model) | Date | Purpose | Files affected |
|--------|--------|--------------|------|---------|----------------|
| C01 / A01 | Leen Bahubayl | Claude (Claude Opus 5.5) | 2026-11-13 | Set up AI-usage documentation | `AI_USAGE.md` |
| A02 | Leen Bahubayl  | Claude (Claude Opus 5.5) | 2026-11-13 | Meal Planner & Admin pages (Member 3) | `src/pages/MealPlanner/`, `src/pages/Admin/`, `src/context/MealPlanContext.jsx`, `src/context/AdminContext.jsx`, `src/components/Modal.jsx`, `src/components/Modal.css`, `src/components/ConfirmDialog.jsx`, `src/hooks/usePersistentState.js`, `src/data/mockData.js`, `src/styles/shared.css`, `src/member3Routes.jsx` |
| A03 | Leen Bahubayl  | Claude (Claude Opus 5.5) | 2026-11-13 | Integrated Member 3 pages into the app | `src/App.jsx`, `src/member3Routes.jsx` |
| A04 | Leen Bahubayl  | Claude (Claude Opus 5.5) | 2026-11-13 | Use team's shared Modal in Member 3 popups | `src/components/ConfirmDialog.jsx`, `src/pages/MealPlanner/RecipePickerModal.jsx`, `src/styles/shared.css` |
| A05 | Leen Bahubayl  | Claude (Claude Opus 5.5) | 2026-11-13 | Use team's `recipes.js` in Meal Planner & Admin | `src/data/mockData.js`, `src/context/AdminContext.jsx`, `src/context/MealPlanContext.jsx`, `src/pages/MealPlanner/`, `src/pages/Admin/AdminDashboard.jsx`, `src/pages/Admin/ManageRecipes.jsx`, `src/pages/Admin/Admin.css` |
| A06 | Leen Bahubayl  | Claude (Claude Opus 5.5) | 2026-11-13 | Match Member 3 pages to the Figma design | `src/styles/shared.css`, `src/pages/MealPlanner/`, `src/context/MealPlanContext.jsx`, `src/components/ConfirmDialog.jsx`, `src/pages/Admin/Admin.css`, `src/pages/Admin/ManageRecipes.jsx`, `src/pages/Admin/ManageReviews.jsx`, `src/pages/Admin/ManageUsers.jsx` |
| A07 | Leen Bahubayl  | Claude (Claude Opus 5.5) | 2026-11-13 | Resolve merge conflict (Member 1 + Member 3 routes) | `src/App.jsx` |
| A08 | Leen bahubayl | Claude (Claude Opus 5.5) | 2026-11-13 | Resolve second merge conflict | `src/App.jsx` |
| C02 | Hissah Alyaseen | ChatGPT (GPT-6) | 2026-11-13 to 2026-11-14 | Frontend guidance, debugging, validation, styling, testing, and GitHub support | `src/pages/`, `src/components/recipes/`, `src/data/ingredientSubstitutions.js`, `src/App.jsx` |
| A09 | Hissah Alyaseen | ChatGPT (GPT-6) | 2026-11-13 to 2026-11-14 | AI-assisted code suggestions for authentication pages, recipe search, dietary filters, ingredient substitutions, and ratings and reviews | `src/pages/LoginPage.jsx`, `src/pages/SignUpPage.jsx`, `src/pages/ForgotPasswordPage.jsx`, `src/pages/HomePage.jsx`, `src/pages/SearchPage.jsx`, `src/pages/RecipeDetailsPage.jsx`, `src/components/recipes/`, `src/data/ingredientSubstitutions.js` |
| C01 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-10 | Scaffold Add Recipe, Edit Recipe, and My Recipes forms with validation and image upload | `AddRecipePage.jsx`, `EditRecipePage.jsx`, `MyRecipesPage.jsx`, `recipeStorage.js` |
| C02 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-10 | Implement Personal Cookbook collections (Create, Rename, Delete, Organize) matching Figma wireframes | `CookbookPage.jsx`, `CookbookPage.css`, `CreateCookbookModal.jsx`, `RenameCookbookModal.jsx`, `DeleteCookbookModal.jsx`, `cookbookStorage.js` |
| C03 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-10 | Reusable UI Modals, Action Buttons, and Navigation components adhering to Figma mobile screens | `BookmarkButton.jsx`, `SaveToCookbookModal.jsx`, `CreateCookbookModal.jsx`, `RenameCookbookModal.jsx`, `DeleteCookbookModal.jsx`, `ResetCustomizationModal.jsx`, `BottomNav.jsx` |
| C04 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-10 to 2026-11-11 | Implement persistent bookmark button and bidirectional sync between bookmarks and cookbook saves | `BookmarkButton.jsx`, `BookmarkButton.css`, `bookmarkStorage.js`, `cookbookStorage.js`, `RecipeCard.jsx` |
| C05 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-10 to 2026-11-11 | Scaffold Customize Saved Recipes feature (ingredient swap, servings adjustment, notes, tags) keeping original recipe intact | `CustomizeRecipePage.jsx`, `CustomizeRecipePage.css`, `customizationUtils.js`, `cookbookStorage.js` |
| C06 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-11 to 2026-11-12 | Implement User Profile, Dietary Preferences (Halal, Keto, Low-Carb, Wheat, Fish), and Custom Restrictions | `ProfilePage.jsx`, `ProfilePage.css`, `profileStorage.js`, `dietaryUtils.js`, `AuthContext.jsx` |
| C07 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-12 | Implement cascade deletion cleanup when an author deletes their own recipe | `recipeStorage.js`, `cookbookStorage.js`, `bookmarkStorage.js`, `MyRecipesPage.jsx` |
| C08 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-12 | Implement duplicate cookbook collection name validation at storage and UI levels | `cookbookStorage.js`, `CreateCookbookModal.jsx`, `RenameCookbookModal.jsx`, `SaveToCookbookModal.jsx` |
| C09 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-12 | Implement Reset Customization feature and confirmation dialog | `ResetCustomizationModal.jsx`, `CustomizeRecipePage.jsx`, `RecipeDetailsPage.jsx`, `cookbookStorage.js` |
| C10 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-12 | Responsive layout fixes and overflow prevention across mobile and desktop | `CookbookPage.css`, `MyRecipesPage.css`, `ProfilePage.css`, `BottomNav.css`, `Header.css` |
| C11 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-12 | Typography scale refinement, Inter font weight imports, and Save to Cookbook modal single-selection radio | `index.html`, `src/index.css`, `SaveToCookbookModal.jsx`, `CookbookModals.css` |
| C12 | Jomanah Alshammary | Google Gemini / Google Antigravity (Gemini 3.8 Flash) | 2026-11-12 | Generated reusable storage service modules for client-side persistence and cross-tab storage events | `recipeStorage.js`, `cookbookStorage.js`, `bookmarkStorage.js`, `profileStorage.js`, `storageKeys.js` |


## Phase 5 – Back-End

| Log ID | Member | Tool (model) | Date | Purpose | Files affected |
|--------|--------|--------------|------|---------|----------------|
| C03 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-05 | Backend implementation guidance, debugging, API testing, validation, documentation, and GitHub support | `server/modules/recipes/` |
| A10 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-05 | AI-assisted implementation of recipe models, CRUD APIs, ownership checks, search and filtering, ingredient substitutions, personal customizations, admin APIs, and input validation; cross-module recipe deletion cleanup | `server/modules/recipes/models/`, `server/modules/recipes/controllers/`, `server/modules/recipes/routes/`, `server/modules/recipes/data/`, `server/modules/recipes/validators/` |
| A11 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-05 | Independent and integrated API testing using cURL, mock and real JWT authentication, MongoDB Memory Server, and cross-module cleanup verification | `server/modules/recipes/controllers/` |
| A12 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-05 | API documentation, testing results, and integration notes | `server/modules/recipes/README.md` |
| C13 | Leen Bahubayl | Claude (Claude Opus 5.5) | 2026-12-05 | Phase 5 AI documentation setup; back-end code suggestions and explanations for the Member 3 module | `AI_USAGE.md`, `server/modules/interactions/` |
| A13 | Leen Bahubayl | Claude (Claude Opus 5.5) | 2026-12-05 | Phase 5 AI usage documentation | `AI_USAGE.md` |
| A14 | Leen Bahubayl | Claude (Claude Opus 5.5) | 2026-12-05 | Reviews, ratings, average-rating calculation, weekly meal planner and admin review moderation: models, controllers, routes, validators, recipe-cleanup helper | `server/modules/interactions/models/`, `server/modules/interactions/controllers/`, `server/modules/interactions/routes/`, `server/modules/interactions/validators/`, `server/modules/interactions/utils/` |
| A15 | Leen Bahubayl | Claude (Claude Opus 5.5) | 2026-12-05 | API documentation for the interactions module | `server/modules/interactions/README.md` |
| C14 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | Planning the Member 1 back-end module from the team work division, code generation, connecting the front end to the API, debugging, API and browser testing, and documentation | `server/`, `src/`, `package.json`, `eslint.config.js`, `vite.config.js`, `.env.example`, `README.md`, `AI_USAGE.md` |
| A16 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | Express server setup, MongoDB connection, route mounting for all modules, JSON error handling | `server/app.js`, `server/server.js`, `server/config/`, `server/middleware/errorHandler.js`, `package.json`, `eslint.config.js`, `.env.example` |
| A17 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | User model, password hashing, registration, login, JWT authentication middleware and role checks | `server/middleware/auth.js`, `server/modules/auth-users/models/User.js`, `server/modules/auth-users/controllers/authController.js`, `server/modules/auth-users/routes/authRoutes.js`, `server/modules/auth-users/validators/authValidator.js`, `server/modules/auth-users/utils/token.js`, `server/modules/auth-users/data/` |
| A18 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | Profile and dietary preference APIs | `server/modules/auth-users/controllers/userController.js`, `server/modules/auth-users/routes/userRoutes.js`, `server/modules/auth-users/validators/userValidator.js` |
| A19 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | Admin user listing, suspend/reactivate, and the create-admin script | `server/modules/auth-users/controllers/adminUserController.js`, `server/modules/auth-users/routes/adminUserRoutes.js`, `server/modules/auth-users/validators/idValidator.js`, `server/scripts/createAdmin.js` |
| A20 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | Bookmark and Cookbook models and APIs, bookmark/cookbook sync, deleted-recipe cleanup helper | `server/modules/auth-users/models/Bookmark.js`, `server/modules/auth-users/models/Cookbook.js`, `server/modules/auth-users/controllers/bookmarkController.js`, `server/modules/auth-users/controllers/cookbookController.js`, `server/modules/auth-users/routes/`, `server/modules/auth-users/validators/cookbookValidator.js`, `server/modules/auth-users/utils/` |
| A21 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | Back-end setup section of the README, API documentation, Postman collection, and the Phase 5 rows in this file | `README.md`, `server/modules/auth-users/README.md`, `server/modules/auth-users/postman/`, `AI_USAGE.md` |
| A22 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-05 | Connecting the login, sign-up, profile, preferences, bookmark and cookbook pages and the admin login / Manage Users list to the API (JWT kept in AuthContext, separate admin token, bookmark/cookbook sync, ObjectId support for recipe ids) | `src/context/AuthContext.jsx`, `src/services/authApi.js`, `src/services/userApi.js`, `src/services/savedRecipesApi.js`, `src/services/savedRecipesSync.js`, `src/services/savedRecipeCards.js`, `src/services/bookmarkStorage.js`, `src/services/cookbookStorage.js`, `src/utils/recipeIds.js`, `src/pages/LoginPage.jsx`, `src/pages/SignUpPage.jsx`, `src/pages/ProfilePage.jsx`, `src/pages/CookbookPage.jsx`, `src/components/common/BookmarkButton.jsx`, `src/components/cookbook/`, `src/services/adminUsersApi.js`, `src/context/AdminContext.jsx` (login and user list only), `src/pages/Admin/AdminLogin.jsx`, `src/pages/Admin/ManageUsers.jsx` (error line only), `vite.config.js`, `README.md` |

## Phase 6 – Deployment

| Log ID | Member | Tool (model) | Date | Purpose | Files affected |
|--------|--------|--------------|------|---------|----------------|
| C15 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-06 | Planning the free deployment (Vercel for the front end and the API, MongoDB Atlas for the database), the Vercel entry point for the API, security headers, the live deployment docs, and testing on the live site | `api/`, `vercel.json`, `eslint.config.js`, `README.md`, `server/modules/auth-users/README.md`, `AI_USAGE.md` |
| A23 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-06 | Vercel serverless entry point that reuses the Express app and keeps one MongoDB connection; rewrites that send `/api` requests to the API and every other path to the React app | `api/index.js`, `vercel.json`, `eslint.config.js` |
| A24 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-06 | Security headers for every response, and the live URLs and deployment steps in the documentation (no passwords) | `vercel.json`, `README.md`, `server/modules/auth-users/README.md` |
| C16 | Hissah Alyaseen | ChatGPT | 2026-12-06 | Configuration review, recipe API integration, debugging, build verification, and documentation | `src/`, `README.md`, `AI_USAGE.md` |
| A25 | Hissah Alyaseen | ChatGPT | 2026-12-06 | Frontend and admin recipe API integration | `src/services/recipeApi.js`, `src/context/AdminContext.jsx`, `src/pages/` |
| A26 | Hissah Alyaseen | ChatGPT | 2026-12-06 | Build verification, dependency audit, health check, authentication API testing, and image accessibility review | `README.md` |


## Phase 7

| Log ID | Member | Tool (model) | Date | Purpose | Files affected |
|--------|--------|--------------|------|---------|----------------|
| C17 / A28 | Leen Bahubayl | Claude (Claude Opus 5.5) | 2026-12-12 | Phase 7 AI usage documentation | `AI_USAGE.md` |
| A29 | Leen Bahubayl | Claude (Claude Opus 5.5) | 2026-12-12 | Demo video presentation slides and narration script (opening, technical insights, closing) | None in the repository (demo video only) |
| C18 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-09 to 2026-12-12 | Presentation preparation, final report writing, source code review, and AI documentation | Final report, presentation script, AI_USAGE.md |
| A30 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-09 | Presentation script preparation and language refinement | Presentation script |
| A31 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-12 | Final report sections A–D, annotated GUI screenshots, source code explanations, and individual contribution details | Final report |
| A32 | Hissah Alyaseen | ChatGPT (GPT-6.2) | 2026-12-12 | AI declaration preparation and evidence organization | AI Declaration, AI Evidence, AI_USAGE.md |
| C19 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-08 to 2026-12-12 | Checking the latest merged changes and running the recipe seed script on the live database; checking my part on the live site and building my presentation; final report sections e–h; Phase 7 AI documentation | None in the repository (no code changed) |
| A33 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-08 | Presentation of my part (16 slides, HTML/PDF) with screenshots from the live site | None in the repository (presentation only) |
| A34 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-12 | Final report sections e–h: open-source reusability, learnings and reflections, time-sheet, AI usage statement | Final report |
| A35 | Jomanah Alshammary | Claude (Claude Opus 5.5) | 2026-12-12 | My AI Declaration entries and Phase 7 usage log rows | AI Declaration, `AI_USAGE.md` |
