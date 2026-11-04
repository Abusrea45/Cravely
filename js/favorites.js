(function () {
  var SESSION_KEY = "cravely_session";
  var KEY_PREFIX = "cravely_favorites_";
  var EVENT_NAME = "cravely:favorites-changed";

  function getSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      return raw === null ? null : JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function storageKey() {
    var session = getSession();
    return KEY_PREFIX + (session && session.email ? session.email : "guest");
  }

  function idOf(recipe) {
    return String(recipe.name || "").trim().toLowerCase();
  }

  function readAll() {
    try {
      var raw = localStorage.getItem(storageKey());
      var list = raw === null ? [] : JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.error("Unable to read favorites.", error);
      return [];
    }
  }

  function writeAll(list) {
    localStorage.setItem(storageKey(), JSON.stringify(list));
  }

  function isFavorite(recipe) {
    var id = idOf(recipe);
    return readAll().some(function (item) { return idOf(item) === id; });
  }

  function toggle(recipe) {
    var id = idOf(recipe);
    var list = readAll();
    var exists = list.some(function (item) { return idOf(item) === id; });
    if (exists) {
      list = list.filter(function (item) { return idOf(item) !== id; });
    } else {
      list.push({
        name: recipe.name,
        image: recipe.image,
        category: recipe.category,
        minutes: recipe.minutes,
        servings: recipe.servings,
        description: recipe.description,
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || []
      });
    }
    try {
      writeAll(list);
    } catch (error) {
      console.error("Unable to save favorites.", error);
      return exists;
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
    return !exists;
  }

  function paint(button, saved) {
    var label = button.dataset.label === "true";
    button.classList.toggle("is-saved", saved);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", (saved ? "Remove from favorites: " : "Save to favorites: ") + button.dataset.recipeName);
    button.textContent = (saved ? "♥" : "♡") + (label ? (saved ? " Saved" : " Save") : "");
  }

  function createButton(recipe, withLabel) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "favorite-btn" + (withLabel ? " favorite-btn-label" : "");
    button.dataset.recipeName = recipe.name;
    button.dataset.recipeId = idOf(recipe);
    button.dataset.label = withLabel ? "true" : "false";
    paint(button, isFavorite(recipe));
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      toggle(recipe);
    });
    return button;
  }

  window.addEventListener(EVENT_NAME, function () {
    var saved = readAll().map(idOf);
    document.querySelectorAll(".favorite-btn").forEach(function (button) {
      paint(button, saved.indexOf(button.dataset.recipeId) !== -1);
    });
  });

  window.CravelyFavorites = {
    getAll: readAll,
    isFavorite: isFavorite,
    toggle: toggle,
    createButton: createButton
  };

  /* ===== My Favorites page ===== */
  var grid = document.getElementById("favorites-grid");
  if (!grid) return;

  var session = getSession();
  if (!session || (session.role !== "user" && session.role !== "admin")) {
    window.location.replace("login.html");
    return;
  }

  var countEl = document.getElementById("favorites-count");
  var emptyState = document.getElementById("favorites-empty");
  var dialog = document.getElementById("recipe-dialog");
  var dialogContent = document.getElementById("recipe-dialog-content");

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function createCard(recipe, index) {
    var article = el("article", "browse-recipe-card");
    var imageWrap = el("div", "browse-recipe-image-wrap");
    var image = el("img", "browse-recipe-image");
    image.src = recipe.image;
    image.alt = recipe.name;
    image.loading = "lazy";
    imageWrap.appendChild(image);
    imageWrap.appendChild(el("span", "browse-recipe-category", recipe.category));
    imageWrap.appendChild(createButton(recipe, false));

    var body = el("div", "browse-recipe-body");
    var meta = el("div", "browse-recipe-meta");
    meta.appendChild(el("span", "", recipe.minutes + " min"));
    meta.appendChild(el("span", "", recipe.servings + " servings"));
    var action = el("button", "browse-recipe-action");
    action.type = "button";
    action.dataset.favIndex = String(index);
    action.setAttribute("aria-haspopup", "dialog");
    action.appendChild(el("span", "", "View recipe"));
    action.appendChild(el("span", "", "→"));

    body.appendChild(meta);
    body.appendChild(el("h3", "browse-recipe-title", recipe.name));
    body.appendChild(el("p", "browse-recipe-description", recipe.description));
    body.appendChild(action);
    article.appendChild(imageWrap);
    article.appendChild(body);
    return article;
  }

  function addList(parent, heading, items, ordered) {
    var section = el("section");
    section.appendChild(el("h3", "", heading));
    var list = document.createElement(ordered ? "ol" : "ul");
    items.forEach(function (item) { list.appendChild(el("li", "", item)); });
    section.appendChild(list);
    parent.appendChild(section);
  }

  function openDetails(recipe) {
    dialogContent.replaceChildren();
    var image = el("img", "recipe-detail-image");
    image.src = recipe.image;
    image.alt = recipe.name;
    var body = el("div", "recipe-detail-body");
    body.appendChild(el("p", "recipe-detail-category", recipe.category));
    var title = el("h2", "", recipe.name);
    title.id = "recipe-dialog-title";
    body.appendChild(title);

    var stats = el("div", "recipe-detail-stats");
    stats.appendChild(el("span", "", "⏱ " + recipe.minutes + " minutes"));
    stats.appendChild(el("span", "", "🍽 " + recipe.servings + " servings"));
    body.appendChild(stats);
    body.appendChild(createButton(recipe, true));
    body.appendChild(el("p", "recipe-detail-description", recipe.description));

    var sections = el("div", "recipe-detail-sections");
    var ingredients = recipe.ingredients && recipe.ingredients.length ? recipe.ingredients : ["See the recipe description for details."];
    var steps = recipe.instructions && recipe.instructions.length ? recipe.instructions : [recipe.description];
    addList(sections, "Ingredients", ingredients, false);
    addList(sections, "Preparation", steps, true);
    body.appendChild(sections);
    dialogContent.appendChild(image);
    dialogContent.appendChild(body);
    if (!dialog.open) dialog.showModal();
  }

  function render() {
    var list = readAll();
    grid.replaceChildren();
    list.forEach(function (recipe, index) {
      grid.appendChild(createCard(recipe, index));
    });
    countEl.textContent = list.length + (list.length === 1 ? " saved recipe" : " saved recipes");
    emptyState.hidden = list.length !== 0;
    grid.hidden = list.length === 0;
  }

  grid.addEventListener("click", function (event) {
    var action = event.target.closest("[data-fav-index]");
    if (!action) return;
    var recipe = readAll()[Number(action.dataset.favIndex)];
    if (recipe) openDetails(recipe);
  });
  document.querySelector(".dialog-close").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  window.addEventListener(EVENT_NAME, render);
  render();
})();
