
# Recipe Management API

## Overview

This module handles recipe management, search and filtering,
ingredient substitutions, personal recipe customizations,
and administrative recipe management.

## Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose

## Database Models

### Recipe

Stores recipe details, ingredients, instructions, dietary tags,
cooking time, servings, author information, and publication status.

### RecipeCustomization

Stores personal recipe modifications, ingredient substitutions,
personal notes, and serving adjustments.

Each customization belongs to a specific user and recipe.
Customizations do not modify the original recipe.

## API Endpoints

### Recipe Management

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/recipes | Get published recipes |
| GET | /api/recipes/:id | Get recipe details |
| POST | /api/recipes | Create a recipe |
| PUT | /api/recipes/:id | Update an owned recipe |
| DELETE | /api/recipes/:id | Delete an owned recipe |
| GET | /api/recipes/search | Search and filter recipes |
| GET | /api/recipes/:id/substitutions | Get ingredient alternatives |

### Recipe Customization

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/recipes/:id/customizations | Save or update a customization |
| GET | /api/recipes/:id/customizations | Get a personal customization |
| DELETE | /api/recipes/:id/customizations | Remove a personal customization |

### Admin Recipe Management

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/admin/recipes | Get all recipes |
| PATCH | /api/admin/recipes/:id/status | Publish or hide a recipe |
| DELETE | /api/admin/recipes/:id | Delete any recipe |

## Request Examples

### Create a Recipe

POST /api/recipes

```json
{
  "title": "Pancakes",
  "description": "A simple breakfast recipe",
  "category": "Breakfast",
  "ingredients": ["Milk", "Eggs", "Flour"],
  "instructions": ["Mix ingredients", "Cook pancakes"],
  "dietaryTags": ["Vegetarian"],
  "cookingTime": 15,
  "prepTime": 5,
  "servings": 2,
  "difficulty": "Easy"
}
```

Expected status: 201 Created.

### Update a Recipe

PUT /api/recipes/:id

```json
{
  "title": "Updated Pancakes",
  "cookingTime": 20
}
```

Expected status: 200 OK.

### Search Recipes

GET /api/recipes/search?title=Pancakes&category=Breakfast&dietaryTags=Vegetarian

Search supports partial title matching, category filtering,
and dietary tag filtering.

### Save a Customization

POST /api/recipes/:id/customizations

```json
{
  "customTitle": "My Pancakes",
  "substitutions": [
    {
      "original": "Milk",
      "replacement": "Oat milk"
    }
  ],
  "personalNotes": "My preferred version",
  "customServings": 4
}
```

Expected status: 200 OK.

### Update Recipe Status

PATCH /api/admin/recipes/:id/status

```json
{
  "status": "Hidden"
}
```

Allowed statuses: Published and Hidden.

Expected status: 200 OK.

### Delete a Recipe

DELETE /api/recipes/:id

Example response:

```json
{
  "message": "Recipe deleted successfully"
}
```

Deleting a recipe also removes its associated personal
customizations.

## Authentication and Authorization

- Published recipes can be retrieved publicly.
- Creating, updating, and deleting recipes requires authentication.
- Users can only update or delete their own recipes.
- Personal customizations are restricted to their owners.
- Administrative endpoints require the admin role.
- Controllers expect authenticated user information in req.user.

## Validation and Error Handling

The module validates required fields, ingredient lists,
instructions, cooking time, servings, categories, dietary tags,
and customization inputs.

| Status Code | Description |
| --- | --- |
| 200 | Successful request |
| 201 | Recipe created |
| 400 | Invalid input or ID |
| 401 | Authentication required |
| 403 | Access denied |
| 404 | Resource not found |
| 500 | Internal server error |

Example validation error:

```json
{
  "message": "Validation failed",
  "errors": [
    "cookingTime must be a positive integer"
  ]
}
```

## API Testing

The module was tested independently using cURL, Express,
and MongoDB Memory Server.

| Test Case | Result |
| --- | --- |
| Create a recipe | Passed |
| Retrieve recipes | Passed |
| Retrieve recipe details | Passed |
| Update an owned recipe | Passed |
| Delete an owned recipe | Passed |
| Search and filter recipes | Passed |
| Retrieve ingredient substitutions | Passed |
| Save a personal customization | Passed |
| Retrieve a personal customization | Passed |
| Delete a personal customization | Passed |
| Preserve the original recipe after customization | Passed |
| Reject invalid cooking time | Passed |
| Prevent unauthorized recipe updates | Passed |
| Prevent unauthorized recipe deletion | Passed |
| Prevent guest recipe updates | Passed |
| Protect private customizations | Passed |
| Restrict admin recipe listing | Passed |
| Hide and publish recipes | Passed |
| Allow admin deletion of another user's recipe | Passed |
| Remove customizations after owner deletion | Passed |
| Remove customizations after admin deletion | Passed |

## Integrated Backend Testing

The recipe module was also tested using the shared Express application, MongoDB Memory Server, and real JWT authentication.

| Integration Test | Result |
| --- | --- |
| Shared database connection | Passed |
| User registration and login | Passed |
| Recipe CRUD with JWT | Passed |
| Search and ingredient substitutions | Passed |
| Personal customization operations | Passed |
| Input validation and access control | Passed |
| Admin listing and visibility management | Passed |
| Admin recipe deletion | Passed |
| Bookmark and cookbook cleanup after owner deletion | Passed |
| Bookmark and cookbook cleanup after admin deletion | Passed |

Bookmark and cookbook references were checked directly in MongoDB before and after deletion.

## Integration Notes

The recipe routes are registered in the shared Express application and use shared authentication and database connections.

Recipe deletion includes interactions, bookmarks, and cookbook cleanup.
Cleanup operations are not atomic. Frontend integration and deployment belong to Phase 6.
