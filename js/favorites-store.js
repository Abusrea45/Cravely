(function () {
  "use strict";

  function getCurrentUser() {
    return typeof getSession === "function" ? getSession() : null;
  }

  function getRecipes() {
    return getAll("recipes");
  }

  function getRecipeById(id) {
    return getById("recipes", id);
  }

  function getFavoriteIds() {
    var user = getCurrentUser();
    return user ? find("favorites", function (favorite) {
      return Number(favorite.userId) === Number(user.id);
    }).map(function (favorite) { return Number(favorite.recipeId); }) : [];
  }

  function isFavorite(id) {
    return getFavoriteIds().indexOf(Number(id)) !== -1;
  }

  function addFavorite(id) {
    var user = getCurrentUser();
    if (!user || !getRecipeById(id)) return false;
    if (isFavorite(id)) return true;
    return Boolean(insert("favorites", { userId: Number(user.id), recipeId: Number(id) }));
  }

  function removeFavorite(id) {
    var user = getCurrentUser();
    if (!user) return false;
    var favorite = find("favorites", function (item) {
      return Number(item.userId) === Number(user.id) && Number(item.recipeId) === Number(id);
    })[0];
    return favorite ? remove("favorites", favorite.id) : true;
  }

  function getInstructionSteps(recipe) {
    var src = recipe.description || recipe.instructions;
    if (Array.isArray(src)) return src.filter(Boolean);
    if (typeof src === "string") {
      return src.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return [];
  }

  window.FavoritesStore = {
    getCurrentUser: getCurrentUser,
    getFavoriteIds: getFavoriteIds,
    getRecipes: getRecipes,
    getRecipeById: getRecipeById,
    getFavoriteIds: getFavoriteIds,
    isFavorite: isFavorite,
    addFavorite: addFavorite,
    removeFavorite: removeFavorite,
    getInstructionSteps: getInstructionSteps
  };
})();
