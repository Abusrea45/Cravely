(function () {
  var form = document.getElementById('recipe-form');
  var rows = document.getElementById('ingredient-rows');
  var message = document.getElementById('recipe-message');
  var editId = new URLSearchParams(window.location.search).get('id');
  var session = getSession();
  var rowNumber = 1;

  function showMessage(text, type) {
    message.textContent = text;
    message.className = 'auth-message ' + type;
    message.style.display = 'block';
  }

  function setTextValidity(field) {
    field.setCustomValidity(field.value.trim() ? '' : 'Please enter a value that is not only spaces.');
  }

  function textFields() {
    return Array.prototype.slice.call(form.querySelectorAll('input[type="text"], textarea'));
  }

  function checkRecipeName() {
    var nameField = document.getElementById('recipe-name');
    nameField.setCustomValidity('');
    if (!nameField.value.trim()) {
      nameField.setCustomValidity('Please enter a value that is not only spaces.');
      return;
    }
    var name = nameField.value.trim().toLowerCase();
    var duplicate = find('recipes', function (recipe) {
      return Number(recipe.id) !== Number(editId) &&
        String(recipe.name).trim().toLowerCase() === name;
    }).length > 0;
    if (duplicate) nameField.setCustomValidity('A recipe with this name already exists.');
  }

  function checkIngredientNames() {
    var fields = Array.prototype.slice.call(rows.querySelectorAll('[name="ingredientName"]'));
    var counts = {};
    fields.forEach(function (field) {
      field.setCustomValidity('');
      var value = field.value.trim().toLowerCase();
      if (!value) {
        field.setCustomValidity('Please enter a value that is not only spaces.');
        return;
      }
      counts[value] = (counts[value] || 0) + 1;
    });
    fields.forEach(function (field) {
      var value = field.value.trim().toLowerCase();
      if (value && counts[value] > 1) {
        field.setCustomValidity('Each ingredient can only be listed once.');
      }
    });
  }

  function ingredientRow(number, ingredient, quantity) {
    var row = document.createElement('div');
    row.className = 'ingredient-row';
    var nameWrap = document.createElement('div');
    var nameId = 'ingredient-name-' + number;
    var nameLabel = document.createElement('label');
    nameLabel.htmlFor = nameId;
    nameLabel.textContent = 'Ingredient name ';
    var nameCue = document.createElement('span');
    nameCue.className = 'required';
    nameCue.setAttribute('aria-label', 'required');
    nameCue.textContent = '*';
    nameLabel.appendChild(nameCue);
    var name = document.createElement('input');
    name.id = nameId;
    name.name = 'ingredientName';
    name.type = 'text';
    name.minLength = 2;
    name.maxLength = 40;
    name.required = true;
    name.placeholder = 'e.g. Pasta';
    name.value = ingredient || '';
    nameWrap.appendChild(nameLabel);
    nameWrap.appendChild(name);

    var quantityWrap = document.createElement('div');
    var quantityId = 'ingredient-quantity-' + number;
    var quantityLabel = document.createElement('label');
    quantityLabel.htmlFor = quantityId;
    quantityLabel.textContent = 'Quantity ';
    var quantityCue = document.createElement('span');
    quantityCue.className = 'required';
    quantityCue.setAttribute('aria-label', 'required');
    quantityCue.textContent = '*';
    quantityLabel.appendChild(quantityCue);
    var quantityInput = document.createElement('input');
    quantityInput.id = quantityId;
    quantityInput.name = 'ingredientQuantity';
    quantityInput.type = 'text';
    quantityInput.required = true;
    quantityInput.placeholder = 'e.g. 300 g';
    quantityInput.value = quantity || '';
    quantityWrap.appendChild(quantityLabel);
    quantityWrap.appendChild(quantityInput);

    var removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'btn btn-outline remove-ingredient';
    removeButton.textContent = 'Remove';
    removeButton.setAttribute('aria-label', 'Remove ingredient');
    row.appendChild(nameWrap);
    row.appendChild(quantityWrap);
    row.appendChild(removeButton);
    return row;
  }

  function refreshRemoveButtons() {
    var buttons = rows.querySelectorAll('.remove-ingredient');
    buttons.forEach(function (button) { button.disabled = buttons.length === 1; });
  }

  function loadRecipe(recipe) {
    document.getElementById('recipe-form-title').textContent = 'Edit recipe';
    document.title = 'Cravely | Edit a recipe';
    document.getElementById('save-recipe').textContent = 'Save changes';
    document.getElementById('recipe-name').value = recipe.name;
    document.getElementById('recipe-course').value = recipe.course;
    document.getElementById('recipe-description').value =
      recipe.description || recipe.instructions || '';
    var ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
    rows.textContent = '';
    (ingredients.length ? ingredients : [{ name: '', quantity: '' }]).forEach(function (item, index) {
      rowNumber = index + 1;
      rows.appendChild(ingredientRow(rowNumber, item.name, item.quantity));
    });
    refreshRemoveButtons();
  }

  if (editId) {
    var existing = getById('recipes', editId);
    if (!existing) {
      form.hidden = true;
      showMessage('Recipe not found. It may have been removed.', 'error');
    } else {
      loadRecipe(existing);
    }
  }

  document.getElementById('add-ingredient').addEventListener('click', function () {
    rowNumber += 1;
    rows.appendChild(ingredientRow(rowNumber));
    refreshRemoveButtons();
  });
  rows.addEventListener('click', function (event) {
    if (event.target.classList.contains('remove-ingredient') && rows.children.length > 1) {
      event.target.closest('.ingredient-row').remove();
      refreshRemoveButtons();
    }
  });
  form.addEventListener('input', function (event) {
    if (event.target.matches('input[type="text"], textarea')) {
      setTextValidity(event.target);
      if (event.target.id === 'recipe-name') checkRecipeName();
      if (event.target.name === 'ingredientName') checkIngredientNames();
    }
  });
  form.addEventListener('change', function (event) {
    if (event.target.matches('input[type="text"], textarea')) {
      setTextValidity(event.target);
      if (event.target.id === 'recipe-name') checkRecipeName();
      if (event.target.name === 'ingredientName') checkIngredientNames();
    }
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!requireRole('admin')) return;
    textFields().forEach(setTextValidity);
    checkRecipeName();
    checkIngredientNames();
    if (!form.reportValidity()) return;

    var ingredients = Array.prototype.slice.call(rows.querySelectorAll('.ingredient-row')).map(function (row) {
      return {
        name: row.querySelector('[name="ingredientName"]').value.trim(),
        quantity: row.querySelector('[name="ingredientQuantity"]').value.trim()
      };
    });
    var changes = {
      name: document.getElementById('recipe-name').value.trim(),
      course: document.getElementById('recipe-course').value,
      description: document.getElementById('recipe-description').value.trim(),
      ingredients: ingredients
    };

    var saved = editId
      ? update('recipes', editId, changes)
      : insert('recipes', Object.assign({}, changes, { createdBy: Number(session.id) }));
    if (!saved) {
      showMessage('The recipe could not be saved. Please try again.', 'error');
      return;
    }
    showMessage(editId ? 'Recipe updated successfully.' : 'Recipe added successfully.', 'success');
    window.setTimeout(function () { window.location.href = 'dashboard.html'; }, 800);
  });
})();
