(function () {
  var RECIPES_KEY = "cravely_recipes";
  var recipeForm = document.getElementById("recipe-form");
  var recipesGrid = document.querySelector(".recipes-grid");

  function readRecipes() {
    var saved = localStorage.getItem(RECIPES_KEY);
    var recipes = saved === null ? [] : JSON.parse(saved);
    if (!Array.isArray(recipes)) {
      throw new Error("Stored recipes are not in a valid format.");
    }
    return recipes;
  }

  function appendRecipeCard(grid, recipe) {
    var card = document.createElement("article");
    card.className = "recipe-card";

    var body = document.createElement("div");
    body.className = "recipe-body";

    var badge = document.createElement("span");
    badge.className = "recipe-badge";
    badge.textContent = recipe.category;

    var title = document.createElement("h3");
    title.className = "recipe-title";
    title.textContent = recipe.name;

    var prepTime = document.createElement("span");
    prepTime.className = "recipe-info";
    prepTime.textContent = "Prep Time: " + recipe.prepTime + " mins";

    var description = document.createElement("p");
    description.textContent = recipe.description;

    body.appendChild(badge);
    body.appendChild(title);
    body.appendChild(prepTime);
    body.appendChild(description);
    card.appendChild(body);
    grid.appendChild(card);
  }

  if (recipesGrid) {
    try {
      var recipes = readRecipes();
      for (var i = 0; i < recipes.length; i++) {
        appendRecipeCard(recipesGrid, recipes[i]);
      }

      var totalRecipes = document.querySelector(".stat-card .number");
      if (totalRecipes) totalRecipes.textContent = String(8 + recipes.length);
    } catch (error) {
      console.error("Unable to load saved recipes.", error);
    }
  }

  if (recipeForm) {
    recipeForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = recipeForm.querySelector(".form-alert");
      status.hidden = true;

      try {
        var formData = new FormData(recipeForm);
        var recipes = readRecipes();
        recipes.push({
          name: formData.get("name").trim(),
          category: formData.get("category"),
          prepTime: Number(formData.get("prepTime")),
          description: formData.get("description").trim()
        });
        localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes));
        window.location.href = "dashboard.html";
      } catch (error) {
        status.textContent = "Unable to save the recipe. Please try again.";
        status.hidden = false;
        console.error("Unable to save recipe.", error);
      }
    });
  }
})();
