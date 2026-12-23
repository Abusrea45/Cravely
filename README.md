# Cravely — IS231 Recipe Finder

Cravely is an HTML and CSS Recipe Finder website created for the IS231 Phase 1 project. It uses no JavaScript or framework.

## Pages

- `index.html` — landing page and course categories.
- `signup.html` and `login.html` — account forms with a role selector.
- `browse.html` — search controls, course links, recipe cards, and a no-results state.
- `recipe-details.html` — ingredients, quantities, description, and readable preparation steps.
- `favorites.html` — saved recipes and a remove state.
- `dashboard.html` — administrator recipe list and delete confirmation.
- `recipe-form.html` and `edit-recipe.html` — add and edit forms with repeated ingredient/quantity rows.

Open `index.html` directly in a browser. All stylesheets and images are local project files. Forms and recipe-management controls are front-end only and do not connect to a server or database.

STORAGE (localStorage as the database)
======================================

All data lives in the browser. Each table is one localStorage key that holds a
JSON array of objects (saved with JSON.stringify, read with JSON.parse). If a
key is missing or its JSON is corrupted, the table is treated as empty.
Only js/storage.js touches localStorage; every page script uses its functions.

Storage keys (all prefixed with "recipeFinder_" so they cannot clash with
another site served from the same address):

  recipeFinder_users                 table of users
  recipeFinder_recipes               table of recipes
  recipeFinder_favorites             table of favorites

Counter keys (one per table, so an id is never reused after a delete):

  recipeFinder_users_nextId
  recipeFinder_recipes_nextId
  recipeFinder_favorites_nextId

Every record has a unique numeric id assigned by insert() from the table's
counter. The id never comes from a form field and is never changed by update().

Fields of each record
---------------------

users
  id         number, system-generated
  username   string, unique ignoring case
  email      string, unique ignoring case
  password   string (see the password note below)
  role       "user" or "admin"

recipes
  id           number, system-generated
  name         string, unique among recipes ignoring case
  course       "Appetizer", "Main Course" or "Dessert"
  ingredients  array of { name, quantity } objects, at least one
  description  string (instructions)
  createdBy    id of the admin who created the recipe

favorites
  id        number, system-generated
  userId    id of the user who saved the recipe
  recipeId  id of the saved recipe

Tables are related by id. A favorite stores only userId and recipeId; pages
look up the recipe name from the recipes table when they display the list.

Session
-------

The current session is kept in sessionStorage (see js/auth.js) and holds only
{ id, username, role }. The password is never stored in the session. It is
cleared on logout and disappears when the tab is closed.

Storage functions (js/storage.js)
---------------------------------

  getAll(table)             returns the array ([] if empty or corrupted)
  getById(table, id)        returns the record or null
  insert(table, record)     assigns the next id, saves, returns the new record
  update(table, id, ch)     merges the changes, keeps the id, returns the record
  remove(table, id)         deletes the record, returns true or false
  find(table, predicate)    returns the records that match the predicate

Navigation (js/nav.js)
----------------------

One navbar is built in JavaScript from the session role. Guests see Home,
Log in and Sign up. A user sees Home, Browse recipes, My favorites, the
username and Log out. An admin sees Home, Admin dashboard, Add recipe, the
username and Log out.
