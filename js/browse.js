(function () {
  var ADMIN_RECIPES_KEY = "cravely_recipes";
  var PAGE_SIZE = 6;
  var recipes = [
    {
      name: "Classic Bechamel Pasta",
      image: "images/Bechamel Pasta.jpg",
      category: "Dinner",
      tags: ["Dinner"],
      minutes: 45,
      description: "Tender pasta baked in a creamy, golden bechamel sauce.",
      ingredients: ["Pasta", "Butter", "Flour", "Milk", "Mozzarella", "Nutmeg"],
      instructions: [
        "Cook the pasta in salted water until just tender, then drain.",
        "Melt butter, whisk in flour, and gradually add milk to make a smooth sauce.",
        "Layer pasta and sauce in a baking dish, top with cheese, and bake until golden."
      ],
      servings: 4
    },
    {
      name: "Fresh Caesar Salad",
      image: "images/Caesar Salad.jpg",
      category: "Lunch",
      tags: ["Lunch", "Quick Meals", "Appetizers"],
      minutes: 15,
      description: "Crisp romaine, crunchy croutons, and a bright, creamy dressing.",
      ingredients: ["Romaine lettuce", "Croutons", "Parmesan", "Lemon", "Olive oil", "Garlic"],
      instructions: [
        "Wash, dry, and chop the romaine lettuce.",
        "Whisk lemon juice, olive oil, garlic, and parmesan into a dressing.",
        "Toss the lettuce with dressing and croutons, then finish with parmesan."
      ],
      servings: 2
    },
    {
      name: "Chocolate Cake",
      image: "images/Chocolate Cake.jpg",
      category: "Desserts",
      tags: ["Desserts", "Vegetarian"],
      minutes: 50,
      description: "A soft, rich chocolate cake for a simple and satisfying treat.",
      ingredients: ["Flour", "Cocoa powder", "Sugar", "Eggs", "Milk", "Butter"],
      instructions: [
        "Whisk the flour, cocoa, and sugar together in a large bowl.",
        "Mix in the eggs, milk, and melted butter until the batter is smooth.",
        "Pour into a prepared cake pan and bake until a tester comes out clean."
      ],
      servings: 8
    },
    {
      name: "Warm Vegetable Soup",
      image: "images/Warm Vegetable Soup.jpg",
      category: "Dinner",
      tags: ["Dinner", "Vegetarian"],
      minutes: 30,
      description: "A comforting bowl of seasonal vegetables simmered in a savory broth.",
      ingredients: ["Carrots", "Potatoes", "Celery", "Onion", "Vegetable broth", "Parsley"],
      instructions: [
        "Chop the vegetables into bite-size pieces.",
        "Soften the onion in a pot, then add the remaining vegetables and broth.",
        "Simmer until tender and season with parsley, salt, and pepper."
      ],
      servings: 4
    },
    {
      name: "Spicy Chicken Curry",
      image: "images/Spicy Chicken Curry.jpg",
      category: "Dinner",
      tags: ["Dinner"],
      minutes: 40,
      description: "Tender chicken simmered with warming spices in a rich, fragrant sauce.",
      ingredients: ["Chicken", "Tomatoes", "Onion", "Garlic", "Curry spices", "Coconut milk"],
      instructions: [
        "Brown the chicken pieces in a warm pan, then set them aside.",
        "Cook the onion and garlic, stir in the spices, and add tomatoes and coconut milk.",
        "Return the chicken to the pan and simmer until cooked through and tender."
      ],
      servings: 4
    },
    {
      name: "Classic Margherita Pizza",
      image: "images/Classic Margherita Pizza.jpg",
      category: "Dinner",
      tags: ["Dinner", "Vegetarian", "Quick Meals"],
      minutes: 25,
      description: "A crisp, easy pizza topped with tomato, mozzarella, and fresh basil.",
      ingredients: ["Pizza dough", "Tomato sauce", "Mozzarella", "Fresh basil", "Olive oil"],
      instructions: [
        "Heat the oven and stretch the pizza dough onto a baking tray.",
        "Spread with tomato sauce and add mozzarella.",
        "Bake until the crust is crisp, then finish with basil and olive oil."
      ],
      servings: 2
    },
    {
      name: "Refreshing Lemonade",
      image: "images/Refreshing Lemonade.jpg",
      category: "Quick Meals",
      tags: ["Quick Meals", "Vegetarian"],
      minutes: 10,
      description: "Freshly squeezed lemons make a bright, refreshing drink in minutes.",
      ingredients: ["Fresh lemons", "Cold water", "Sugar", "Ice", "Mint"],
      instructions: [
        "Stir sugar into a little warm water until dissolved.",
        "Add fresh lemon juice and cold water, then adjust to taste.",
        "Serve over ice with mint."
      ],
      servings: 4
    },
    {
      name: "Tropical Fruit Salad",
      image: "images/Tropical Fruit Salad.jpg",
      category: "Breakfast",
      tags: ["Breakfast", "Vegetarian", "Quick Meals"],
      minutes: 15,
      description: "Juicy seasonal fruit tossed with citrus for a fresh start or snack.",
      ingredients: ["Mango", "Pineapple", "Strawberries", "Orange", "Lime", "Mint"],
      instructions: [
        "Peel and chop the fruit into bite-size pieces.",
        "Toss with a squeeze of lime and a little orange juice.",
        "Chill briefly and garnish with fresh mint."
      ],
      servings: 4
    }
  ];

  var searchForm = document.getElementById("recipe-search");
  var searchInput = document.getElementById("recipe-query");
  var categoryButtons = document.querySelectorAll(".category-chip");
  var sortSelect = document.getElementById("recipe-sort");
  var recipeGrid = document.getElementById("recipe-grid");
  var resultsCount = document.getElementById("results-count");
  var clearFiltersButton = document.getElementById("clear-filters");
  var emptyClearButton = document.getElementById("empty-clear-filters");
  var emptyState = document.getElementById("empty-state");
  var browseWarning = document.getElementById("browse-warning");
  var pagination = document.getElementById("recipe-pagination");
  var previousPageButton = document.getElementById("previous-page");
  var nextPageButton = document.getElementById("next-page");
  var pageStatus = document.getElementById("page-status");
  var recipeDialog = document.getElementById("recipe-dialog");
  var dialogContent = document.getElementById("recipe-dialog-content");
  var activeCategory = "all";
  var currentPage = 1;

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  function readAdminRecipes() {
    var stored = localStorage.getItem(ADMIN_RECIPES_KEY);
    if (stored === null) return [];

    var parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      throw new Error("Stored recipes are not in a valid format.");
    }

    return parsed.map(function (recipe) {
      if (!recipe || typeof recipe.name !== "string" || typeof recipe.description !== "string") {
        throw new Error("A saved recipe is missing its name or description.");
      }

      var sourceCategory = String(recipe.category || "Dinner");
      var category = sourceCategory.toLowerCase().indexOf("dessert") !== -1 ? "Desserts" :
        sourceCategory.toLowerCase().indexOf("breakfast") !== -1 ? "Breakfast" :
        sourceCategory.toLowerCase().indexOf("appetizer") !== -1 ? "Appetizers" :
        sourceCategory.toLowerCase().indexOf("salad") !== -1 ? "Lunch" : "Dinner";
      var minutes = Number(recipe.prepTime) || 30;
      var tags = [category];
      if (minutes <= 30) tags.push("Quick Meals");

      return {
        name: recipe.name,
        image: "images/main-course.jpg",
        category: category,
        tags: tags,
        minutes: minutes,
        description: recipe.description,
        ingredients: [],
        instructions: [recipe.description],
        servings: 2
      };
    });
  }

  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function createRecipeCard(recipe, recipeIndex) {
    var article = createElement("article", "browse-recipe-card");
    var imageWrap = createElement("div", "browse-recipe-image-wrap");
    var image = createElement("img", "browse-recipe-image");
    image.src = recipe.image;
    image.alt = recipe.name;
    image.loading = "lazy";

    var badge = createElement("span", "browse-recipe-category", recipe.category);
    imageWrap.appendChild(image);
    imageWrap.appendChild(badge);
    if (window.CravelyFavorites) imageWrap.appendChild(window.CravelyFavorites.createButton(recipe, false));

    var body = createElement("div", "browse-recipe-body");
    var meta = createElement("div", "browse-recipe-meta");
    meta.appendChild(createElement("span", "", recipe.minutes + " min"));
    meta.appendChild(createElement("span", "", recipe.servings + " servings"));
    var title = createElement("h3", "browse-recipe-title", recipe.name);
    var description = createElement("p", "browse-recipe-description", recipe.description);
    var action = createElement("button", "browse-recipe-action");
    action.type = "button";
    action.dataset.recipeIndex = String(recipeIndex);
    action.setAttribute("aria-haspopup", "dialog");
    action.appendChild(createElement("span", "", "View recipe"));
    action.appendChild(createElement("span", "", "→"));

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(description);
    body.appendChild(action);
    article.appendChild(imageWrap);
    article.appendChild(body);
    return article;
  }

  function getVisibleRecipes() {
    var query = normalize(searchInput.value);
    var visible = recipes.filter(function (recipe) {
      var matchesCategory = activeCategory === "all" || recipe.tags.indexOf(activeCategory) !== -1;
      var searchable = [recipe.name, recipe.description, recipe.category].concat(recipe.ingredients).join(" ");
      return matchesCategory && (!query || normalize(searchable).indexOf(query) !== -1);
    });

    if (sortSelect.value === "name") {
      visible.sort(function (a, b) { return a.name.localeCompare(b.name); });
    } else if (sortSelect.value === "time-asc") {
      visible.sort(function (a, b) { return a.minutes - b.minutes || a.name.localeCompare(b.name); });
    } else if (sortSelect.value === "time-desc") {
      visible.sort(function (a, b) { return b.minutes - a.minutes || a.name.localeCompare(b.name); });
    }
    return visible;
  }

  function renderRecipes() {
    var visible = getVisibleRecipes();
    var pageCount = Math.ceil(visible.length / PAGE_SIZE);
    currentPage = Math.min(currentPage, Math.max(pageCount, 1));
    var firstRecipe = (currentPage - 1) * PAGE_SIZE;
    var pageRecipes = visible.slice(firstRecipe, firstRecipe + PAGE_SIZE);
    recipeGrid.replaceChildren();
    pageRecipes.forEach(function (recipe) {
      recipeGrid.appendChild(createRecipeCard(recipe, recipes.indexOf(recipe)));
    });

    resultsCount.textContent = visible.length + (visible.length === 1 ? " recipe" : " recipes");
    emptyState.hidden = visible.length !== 0;
    recipeGrid.hidden = visible.length === 0;
    clearFiltersButton.hidden = !searchInput.value && activeCategory === "all";
    pagination.hidden = pageCount < 2;
    pageStatus.textContent = "Page " + currentPage + " of " + Math.max(pageCount, 1);
    previousPageButton.disabled = currentPage <= 1;
    nextPageButton.disabled = currentPage >= pageCount;
  }

  function addDetailList(parent, headingText, items, ordered) {
    var section = createElement("section");
    section.appendChild(createElement("h3", "", headingText));
    var list = document.createElement(ordered ? "ol" : "ul");
    items.forEach(function (item) {
      list.appendChild(createElement("li", "", item));
    });
    section.appendChild(list);
    parent.appendChild(section);
  }

  function openRecipeDetails(index) {
    var recipe = recipes[index];
    if (!recipe) return;

    dialogContent.replaceChildren();
    var image = createElement("img", "recipe-detail-image");
    image.src = recipe.image;
    image.alt = recipe.name;
    var body = createElement("div", "recipe-detail-body");
    body.appendChild(createElement("p", "recipe-detail-category", recipe.category));
    var title = createElement("h2", "", recipe.name);
    title.id = "recipe-dialog-title";
    body.appendChild(title);

    var stats = createElement("div", "recipe-detail-stats");
    stats.appendChild(createElement("span", "", "⏱ " + recipe.minutes + " minutes"));
    stats.appendChild(createElement("span", "", "🍽 " + recipe.servings + " servings"));
    body.appendChild(stats);
    if (window.CravelyFavorites) body.appendChild(window.CravelyFavorites.createButton(recipe, true));
    body.appendChild(createElement("p", "recipe-detail-description", recipe.description));

    var sections = createElement("div", "recipe-detail-sections");
    addDetailList(
      sections,
      "Ingredients",
      recipe.ingredients.length ? recipe.ingredients : ["See the recipe description for details."],
      false
    );
    addDetailList(sections, "Preparation", recipe.instructions, true);
    body.appendChild(sections);
    dialogContent.appendChild(image);
    dialogContent.appendChild(body);

    if (!recipeDialog.open) recipeDialog.showModal();
  }

  function clearFilters() {
    searchInput.value = "";
    activeCategory = "all";
    categoryButtons.forEach(function (button) {
      var isSelected = button.dataset.category === "all";
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
    sortSelect.value = "featured";
    renderRecipes();
    searchInput.focus();
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    currentPage = 1;
    renderRecipes();
  });
  searchInput.addEventListener("input", function () {
    currentPage = 1;
    renderRecipes();
  });
  sortSelect.addEventListener("change", function () {
    currentPage = 1;
    renderRecipes();
  });
  categoryButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeCategory = button.dataset.category;
      currentPage = 1;
      categoryButtons.forEach(function (categoryButton) {
        var isSelected = categoryButton === button;
        categoryButton.classList.toggle("is-selected", isSelected);
        categoryButton.setAttribute("aria-pressed", String(isSelected));
      });
      renderRecipes();
    });
  });
  recipeGrid.addEventListener("click", function (event) {
    var action = event.target.closest("[data-recipe-index]");
    if (action) openRecipeDetails(Number(action.dataset.recipeIndex));
  });
  document.querySelector(".dialog-close").addEventListener("click", function () {
    recipeDialog.close();
  });
  recipeDialog.addEventListener("click", function (event) {
    if (event.target === recipeDialog) recipeDialog.close();
  });
  clearFiltersButton.addEventListener("click", clearFilters);
  emptyClearButton.addEventListener("click", clearFilters);
  previousPageButton.addEventListener("click", function () {
    if (currentPage > 1) {
      currentPage--;
      renderRecipes();
    }
  });
  nextPageButton.addEventListener("click", function () {
    currentPage++;
    renderRecipes();
  });

  var params = new URLSearchParams(window.location.search);
  searchInput.value = params.get("q") || "";
  var course = normalize(params.get("course"));
  if (course === "dessert" || course === "desserts") activeCategory = "Desserts";
  else if (course === "main course" || course === "dinner") activeCategory = "Dinner";
  else if (course === "appetizer" || course === "appetizers") activeCategory = "Appetizers";

  try {
    recipes = recipes.concat(readAdminRecipes());
  } catch (error) {
    browseWarning.textContent = "Some saved recipes could not be loaded. The featured recipes are still available.";
    browseWarning.hidden = false;
    console.error("Unable to load saved recipes.", error);
  }

  categoryButtons.forEach(function (button) {
    var isSelected = button.dataset.category === activeCategory;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
  renderRecipes();
})();
