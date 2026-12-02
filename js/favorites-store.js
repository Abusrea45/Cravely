/* favorites-store.js (Person 4)
   Shared helpers for reading recipes and managing the current user's favorites.
   Assumptions (see README): recipes live in localStorage under RECIPES_KEY as an array;
   the logged-in user lives in sessionStorage under SESSION_KEY as JSON with an id or email;
   favorites are stored per user under FAVORITES_PREFIX + userKey as an array of recipe ids.
   If storage.js / auth.js use other key names, change the three constants below only. */
(function () {
  "use strict";

  var RECIPES_KEY = "recipes";
  var SESSION_KEY = "currentUser";
  var FAVORITES_PREFIX = "favorites_";

  function readJSON(storage, key, fallback) {
    try {
      var raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getCurrentUser() {
    var user = readJSON(window.sessionStorage, SESSION_KEY, null);
    return user && typeof user === "object" ? user : null;
  }

  function userKey(user) {
    return user ? String(user.id !== undefined ? user.id : user.email) : null;
  }

  function getRecipes() {
    var list = readJSON(window.localStorage, RECIPES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function getRecipeById(id) {
    var recipes = getRecipes();
    for (var i = 0; i < recipes.length; i++) {
      if (String(recipes[i].id) === String(id)) return recipes[i];
    }
    return null;
  }

  function getFavoriteIds() {
    var key = userKey(getCurrentUser());
    if (!key) return [];
    var ids = readJSON(window.localStorage, FAVORITES_PREFIX + key, []);
    return Array.isArray(ids) ? ids.map(String) : [];
  }

  function saveFavoriteIds(ids) {
    var key = userKey(getCurrentUser());
    if (!key) return false;
    try {
      window.localStorage.setItem(FAVORITES_PREFIX + key, JSON.stringify(ids));
      return true;
    } catch (e) {
      return false;
    }
  }

  function isFavorite(id) {
    return getFavoriteIds().indexOf(String(id)) !== -1;
  }

  function addFavorite(id) {
    var ids = getFavoriteIds();
    if (ids.indexOf(String(id)) === -1) ids.push(String(id));
    return saveFavoriteIds(ids);
  }

  function removeFavorite(id) {
    var ids = getFavoriteIds().filter(function (x) { return x !== String(id); });
    return saveFavoriteIds(ids);
  }

  function getInstructionSteps(recipe) {
    var src = recipe.instructions;
    if (Array.isArray(src)) return src.filter(Boolean);
    if (typeof src === "string") {
      return src.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return [];
  }

  window.FavoritesStore = {
    getCurrentUser: getCurrentUser,
    getRecipes: getRecipes,
    getRecipeById: getRecipeById,
    getFavoriteIds: getFavoriteIds,
    isFavorite: isFavorite,
    addFavorite: addFavorite,
    removeFavorite: removeFavorite,
    getInstructionSteps: getInstructionSteps
  };
})();
