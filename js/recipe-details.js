/* recipe-details.js (Person 4) - renders one recipe from storage, selected by ?id= */
(function () {
  "use strict";

  var store = window.FavoritesStore;
  var page = document.getElementById("recipe-detail-root");
  if (!page) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showNotFound() {
    page.textContent = "";
    var box = el("section", "empty-state");
    box.setAttribute("aria-live", "polite");
    box.appendChild(el("span", "empty-state-icon", "?"));
    box.lastChild.setAttribute("aria-hidden", "true");
    box.appendChild(el("h2", "", "Recipe not found"));
    box.appendChild(el("p", "", "This recipe doesn't exist or may have been removed."));
    var link = el("a", "btn btn-primary", "Back to recipes");
    link.href = "browse.html";
    box.appendChild(link);
    page.appendChild(box);
    document.title = "Cravely | Recipe not found";
  }

  function buildFavoriteControl(recipe) {
    var wrap = el("div", "favorite-toggle favorite-toggle-detail");
    var user = store.getCurrentUser();

    if (!user) {
      var login = el("a", "btn btn-outline", "♡ Log in to save this recipe");
      login.href = "login.html";
      wrap.appendChild(login);
      return wrap;
    }

    var button = el("button", "favorite-action", "");
    button.type = "button";
    var status = el("p", "visually-hidden");
    status.setAttribute("aria-live", "polite");

    function renderButton() {
      button.textContent = store.isFavorite(recipe.id)
        ? "♥ Remove from favorites"
        : "♡ Add to favorites";
      button.setAttribute("aria-pressed", String(store.isFavorite(recipe.id)));
    }

    button.addEventListener("click", function () {
      var isFavorite = store.isFavorite(recipe.id);
      var ok = isFavorite ? store.removeFavorite(recipe.id) : store.addFavorite(recipe.id);
      if (!ok) {
        status.textContent = "Could not update favorites. Please try again.";
        return;
      }
      status.textContent = isFavorite ? "Removed from favorites." : "Added to favorites.";
      renderButton();
    });

    renderButton();
    wrap.appendChild(button);
    wrap.appendChild(status);
    return wrap;
  }

  function buildIngredients(recipe) {
    var section = el("section");
    section.setAttribute("aria-labelledby", "ingredients-title");
    var h2 = el("h2", "", "Ingredients");
    h2.id = "ingredients-title";
    section.appendChild(h2);

    var list = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
    if (!list.length) {
      section.appendChild(el("p", "", "No ingredients listed for this recipe."));
      return section;
    }

    var table = el("table", "ingredient-table");
    var head = document.createElement("thead");
    var hr = document.createElement("tr");
    ["Ingredient", "Quantity"].forEach(function (t) {
      var th = el("th", "", t);
      th.scope = "col";
      hr.appendChild(th);
    });
    head.appendChild(hr);
    table.appendChild(head);

    var body = document.createElement("tbody");
    list.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", "", item.name || ""));
      tr.appendChild(el("td", "", item.quantity || ""));
      body.appendChild(tr);
    });
    table.appendChild(body);
    section.appendChild(table);
    return section;
  }

  function buildSteps(recipe) {
    var section = el("section");
    section.setAttribute("aria-labelledby", "preparation-title");
    var h2 = el("h2", "", "Instructions");
    h2.id = "preparation-title";
    section.appendChild(h2);

    var steps = store.getInstructionSteps(recipe);
    if (!steps.length) {
      section.appendChild(el("p", "", "No instructions listed for this recipe."));
      return section;
    }
    var ol = document.createElement("ol");
    steps.forEach(function (s) { ol.appendChild(el("li", "", s)); });
    section.appendChild(ol);
    return section;
  }

  function render(recipe) {
    document.title = "Cravely | " + recipe.name;
    page.textContent = "";

    var crumbs = el("nav", "breadcrumb");
    crumbs.setAttribute("aria-label", "Breadcrumb");
    var back = el("a", "", "Browse recipes");
    back.href = "browse.html";
    var sep = el("span", "", " / ");
    sep.setAttribute("aria-hidden", "true");
    var current = el("span", "", recipe.name);
    current.setAttribute("aria-current", "page");
    crumbs.appendChild(back);
    crumbs.appendChild(sep);
    crumbs.appendChild(current);
    page.appendChild(crumbs);

    var article = el("article", "recipe-detail-card");
    var img = el("img", "recipe-detail-image");
    img.src = recipeImageFor(recipe);
    img.alt = recipe.name;
    article.appendChild(img);

    var body = el("div", "recipe-detail-body");
    body.appendChild(el("p", "recipe-detail-category", recipe.course + " · Recipe #" + recipe.id));
    body.appendChild(el("h1", "", recipe.name));

    body.appendChild(buildFavoriteControl(recipe));

    var sections = el("div", "recipe-detail-sections");
    sections.appendChild(buildIngredients(recipe));
    sections.appendChild(buildSteps(recipe));
    body.appendChild(sections);

    var backBtn = el("a", "btn btn-outline back-link", "Back to recipes");
    backBtn.href = "browse.html";
    body.appendChild(backBtn);

    article.appendChild(body);
    page.appendChild(article);
  }

  var id = new URLSearchParams(window.location.search).get("id");
  var recipe = id ? store.getRecipeById(id) : null;
  if (recipe) render(recipe);
  else showNotFound();
})();
