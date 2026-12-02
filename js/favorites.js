/* favorites.js (Person 4) - My Favorites page: guard, render from storage, remove */
(function () {
  "use strict";

  var store = window.FavoritesStore;
  var list = document.getElementById("favorites-list");
  var empty = document.getElementById("favorites-empty");
  var count = document.getElementById("favorites-count");
  if (!list || !empty) return;

  // Access control: favorites are for logged-in users only.
  if (!store.getCurrentUser()) {
    window.location.replace("login.html");
    return;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buildCard(recipe) {
    var card = el("article", "browse-recipe-card favorite-card");
    card.dataset.id = recipe.id;

    var wrap = el("div", "browse-recipe-image-wrap");
    var img = el("img", "browse-recipe-image");
    img.src = recipeImageFor(recipe);
    img.alt = recipe.name;
    wrap.appendChild(img);
    wrap.appendChild(el("span", "browse-recipe-category", recipe.course || ""));
    card.appendChild(wrap);

    var body = el("div", "browse-recipe-body");
    body.appendChild(el("h2", "browse-recipe-title", recipe.name));
    body.appendChild(el("p", "browse-recipe-description",
      String(recipe.description || "").split(/\r?\n/)[0]));

    var action = el("a", "browse-recipe-action");
    action.href = "recipe-details.html?id=" + encodeURIComponent(recipe.id);
    action.appendChild(el("span", "", "View recipe"));
    var arrow = el("span", "", "→");
    arrow.setAttribute("aria-hidden", "true");
    action.appendChild(arrow);
    body.appendChild(action);

    var removeButton = el("button", "favorite-remove", "Remove from favorites");
    removeButton.type = "button";
    removeButton.dataset.id = recipe.id;
    body.appendChild(removeButton);

    card.appendChild(body);
    return card;
  }

  function updateState() {
    var n = list.children.length;
    list.hidden = n === 0;
    empty.hidden = n !== 0;
    if (count) count.textContent = n === 0 ? "" : (n === 1 ? "1 saved recipe" : n + " saved recipes");
  }

  function render() {
    list.textContent = "";
    var ids = store.getFavoriteIds();
    ids.forEach(function (id) {
      var recipe = store.getRecipeById(id);
      if (recipe) list.appendChild(buildCard(recipe));
      else store.removeFavorite(id); // recipe was deleted by admin: drop the stale favorite
    });
    updateState();
  }

  list.addEventListener("click", function (event) {
    var button = event.target.closest(".favorite-remove");
    if (!button) return;
    if (store.removeFavorite(button.dataset.id)) {
      var card = button.closest(".favorite-card");
      if (card) card.remove();
      updateState();
    } else {
      window.alert("Could not remove this favorite. Please try again.");
    }
  });

  render();
})();
