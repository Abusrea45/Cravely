(function () {
  var form = document.getElementById('recipe-search');
  var nameField = document.getElementById('recipe-name-filter');
  var ingredientField = document.getElementById('ingredient-filter');
  var courseField = document.getElementById('recipe-course');
  var list = document.getElementById('recipe-list');
  var summary = document.getElementById('results-summary');
  var empty = document.getElementById('recipes-empty');
  var params = new URLSearchParams(window.location.search);
  var quickSearch = (params.get('q') || '').trim();
  nameField.value = params.get('name') || quickSearch;
  ingredientField.value = params.get('ingredient') || '';
  courseField.value = params.get('course') || '';

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function recipeMatches(recipe, name, ingredient, course, quickQuery) {
    var matchesName = quickQuery || !name || recipe.name.toLowerCase().includes(name);
    var matchesQuickQuery = !quickQuery ||
      recipe.name.toLowerCase().includes(quickQuery) ||
      (recipe.ingredients || []).some(function (item) {
        return String(item.name || '').toLowerCase().includes(quickQuery);
      });
    var matchesIngredient = !ingredient || (recipe.ingredients || []).some(function (item) {
      return String(item.name || '').toLowerCase().includes(ingredient);
    });
    return matchesQuickQuery && matchesName &&
      matchesIngredient && (!course || recipe.course === course);
  }

  function buildCard(recipe) {
    var card = element('article', 'browse-recipe-card');
    var imageWrap = element('div', 'browse-recipe-image-wrap');
    var image = element('img', 'browse-recipe-image');
    image.src = recipeImageFor(recipe);
    image.alt = recipe.name;
    imageWrap.appendChild(image);
    imageWrap.appendChild(element('span', 'browse-recipe-category', recipe.course));
    card.appendChild(imageWrap);

    var body = element('div', 'browse-recipe-body');
    body.appendChild(element('h3', 'browse-recipe-title', recipe.name));
    body.appendChild(element('p', 'browse-recipe-description',
      String(recipe.description || '').split(/\r?\n/)[0]));

    var action = element('a', 'browse-recipe-action');
    action.href = 'recipe-details.html?id=' + encodeURIComponent(recipe.id);
    action.appendChild(element('span', '', 'View recipe'));
    action.appendChild(element('span', '', '→')).setAttribute('aria-hidden', 'true');
    body.appendChild(action);

    var toggle = element('div', 'favorite-toggle');
    var input = document.createElement('input');
    input.type = 'checkbox';
    input.id = 'favorite-' + recipe.id;
    input.checked = FavoritesStore.isFavorite(recipe.id);
    input.dataset.id = recipe.id;
    var label = document.createElement('label');
    label.htmlFor = input.id;
    label.appendChild(element('span', 'saved-label', '♥ Saved'));
    label.appendChild(element('span', 'unsaved-label', '♡ Save to favorites'));
    input.addEventListener('change', function () {
      var saved = input.checked
        ? FavoritesStore.addFavorite(recipe.id)
        : FavoritesStore.removeFavorite(recipe.id);
      if (!saved) {
        input.checked = !input.checked;
        window.alert('Could not update favorites. Please try again.');
      }
    });
    toggle.appendChild(input);
    toggle.appendChild(label);
    body.appendChild(toggle);
    card.appendChild(body);
    return card;
  }

  function render() {
    var name = nameField.value.trim().toLowerCase();
    var ingredient = ingredientField.value.trim().toLowerCase();
    var course = courseField.value;
    var recipes = find('recipes', function (recipe) {
      return recipeMatches(recipe, name, ingredient, course, quickSearch.trim().toLowerCase());
    });
    list.textContent = '';
    recipes.forEach(function (recipe) { list.appendChild(buildCard(recipe)); });
    list.hidden = recipes.length === 0;
    empty.hidden = recipes.length !== 0;
    summary.textContent = recipes.length === 1
      ? 'Showing 1 recipe'
      : 'Showing ' + recipes.length + ' recipes';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    render();
  });
  form.addEventListener('reset', function () {
    window.setTimeout(render, 0);
  });
  nameField.addEventListener('input', function () {
    quickSearch = '';
    render();
  });
  ingredientField.addEventListener('input', render);
  courseField.addEventListener('change', render);
  render();
})();
