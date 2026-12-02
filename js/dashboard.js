(function () {
  var container = document.getElementById('recipes-container');
  var search = document.getElementById('search-input');
  var count = document.getElementById('recipe-count');
  var empty = document.getElementById('recipes-empty');
  var dialog = document.getElementById('confirm-dialog');
  var pendingDeleteId = null;

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function recipeCard(recipe) {
    var card = element('article', 'recipe-card');
    var imageWrap = element('div', 'recipe-img-container');
    var image = element('img');
    image.src = recipeImageFor(recipe);
    image.alt = recipe.name;
    imageWrap.appendChild(image);
    imageWrap.appendChild(element('span', 'recipe-badge', recipe.course));
    card.appendChild(imageWrap);
    var body = element('div', 'recipe-body');
    body.appendChild(element('h3', 'recipe-title', recipe.name));
    body.appendChild(element('p', 'recipe-info',
      String(recipe.description || '').split(/\r?\n/)[0]));
    body.appendChild(element('p', 'recipe-info', 'Recipe ID: #' + recipe.id));
    card.appendChild(body);
    var footer = element('div', 'recipe-footer');
    var edit = element('a', 'action-btn btn-edit', 'Edit');
    edit.href = 'recipe-form.html?id=' + encodeURIComponent(recipe.id);
    footer.appendChild(edit);
    var removeButton = element('button', 'action-btn btn-delete', 'Delete');
    removeButton.type = 'button';
    removeButton.dataset.id = recipe.id;
    removeButton.addEventListener('click', function () { requestDelete(recipe); });
    footer.appendChild(removeButton);
    card.appendChild(footer);
    return card;
  }

  function render() {
    var recipes = getAll('recipes');
    var query = search.value.trim().toLowerCase();
    var matches = recipes.filter(function (recipe) {
      return !query || recipe.name.toLowerCase().includes(query) ||
        recipe.course.toLowerCase().includes(query);
    });
    container.textContent = '';
    matches.forEach(function (recipe) { container.appendChild(recipeCard(recipe)); });
    container.hidden = matches.length === 0;
    empty.hidden = matches.length !== 0;
    count.textContent = 'Showing ' + matches.length +
      (matches.length === 1 ? ' recipe' : ' recipes');
    document.getElementById('total-recipes').textContent = String(recipes.length);
    document.getElementById('total-users').textContent = String(getAll('users').length);
    var favorites = getAll('favorites');
    var savedCount = {};
    favorites.forEach(function (favorite) {
      savedCount[favorite.recipeId] = (savedCount[favorite.recipeId] || 0) + 1;
    });
    var top = recipes.reduce(function (best, recipe) {
      var recipeSaves = savedCount[recipe.id] || 0;
      return recipeSaves > 0 && (!best || recipeSaves > savedCount[best.id]) ? recipe : best;
    }, null);
    document.getElementById('most-saved').textContent = top ? top.name : '-';
  }

  function requestDelete(recipe) {
    pendingDeleteId = recipe.id;
    document.getElementById('confirm-message').textContent =
      'Delete ' + recipe.name + ' from the recipe catalogue and every user\'s favorites? This cannot be undone.';
    dialog.showModal();
  }

  function deleteRecipe(id) {
    if (!requireRole('admin')) return;
    var recipe = getById('recipes', id);
    if (!recipe) {
      window.alert('This recipe no longer exists.');
      render();
      return;
    }
    if (!remove('recipes', id)) {
      window.alert('The recipe could not be deleted. Please try again.');
      return;
    }
    find('favorites', function (favorite) {
      return Number(favorite.recipeId) === Number(id);
    }).forEach(function (favorite) {
      if (!remove('favorites', favorite.id)) {
        window.alert('The recipe was deleted, but a related favorite could not be cleaned up.');
      }
    });
    pendingDeleteId = null;
    render();
  }

  document.getElementById('dashboard-search').addEventListener('submit', function (event) {
    event.preventDefault();
    render();
  });
  search.addEventListener('input', render);
  document.getElementById('dashboard-search').addEventListener('reset', function () {
    window.setTimeout(render, 0);
  });
  document.getElementById('confirm-cancel').addEventListener('click', function () {
    pendingDeleteId = null;
    dialog.close();
  });
  document.getElementById('confirm-delete').addEventListener('click', function () {
    var id = pendingDeleteId;
    dialog.close();
    if (id !== null) deleteRecipe(id);
  });
  render();
})();
