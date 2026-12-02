# Cravely — IS231 Recipe Finder

Cravely is a browser-based recipe finder for the IS231 project. It uses HTML, CSS, and vanilla JavaScript; records are stored in the browser rather than on a server.

## Pages

- `index.html` — landing page and course categories.
- `signup.html` and `login.html` — account creation and login for Users and Administrators.
- `browse.html` — search filters, recipe cards, and a no-results state.
- `recipe-details.html` — ingredients, quantities, description, and readable preparation steps.
- `favorites.html` — saved recipes and a remove state.
- `dashboard.html` — administrator recipe list, search, editing, and confirmed deletion.
- `recipe-form.html` — add and edit recipes; pass `?id=<recipe-id>` to edit. Recipes require a unique name, at least one ingredient, and no repeated ingredient names.
- `edit-recipe.html` — compatibility redirect to the shared recipe form.

Open `index.html` in a browser. Web Crypto password hashing is available on secure origins (HTTPS or localhost); use localhost if the browser does not expose Web Crypto for a local file.

## Storage and sessions

`js/storage.js` is the only script that accesses `localStorage`. Each table (`users`, `recipes`, and `favorites`) is stored as a JSON array under a `cravely_v2_`-prefixed key; its monotonically increasing ID counter uses a corresponding `_nextId` key. This versioned namespace keeps the new schema separate from the previous demo's incompatible keys. Recipe records contain their ingredient name/quantity pairs and creator ID; favorites link user and recipe IDs. All administrators share one recipe catalogue and can edit any recipe; `createdBy` is retained on every recipe. User sessions contain only the user's ID, username, and role in `sessionStorage`, so they last for the current tab and are cleared on logout. Passwords are SHA-256 digests created with the Web Crypto API, not plain text.

The stored tables are `users` (`id`, `username`, `email`, `password`, `role`), `recipes` (`id`, `name`, `course`, `ingredients`, `description`, `createdBy`), and `favorites` (`id`, `userId`, `recipeId`). The password column stores a hash, never the entered password.

Recipe browsing has separate recipe-name and ingredient filters plus a course selector. Each filled filter must match; text filters trim whitespace, ignore case, and match partial words. The ingredient filter checks every ingredient. Clearing all filters shows every recipe. The home-page quick search matches either a recipe name or an ingredient. The administrator search matches part of a recipe name or course; an empty search also shows all recipes.

Browser storage is not safe for real credentials: anyone with access to the browser can read or alter `localStorage` in DevTools, and client-side hashing does not make it a trusted authentication system. Phase 3 moves authentication and protected data to a server, where credentials can be handled securely.