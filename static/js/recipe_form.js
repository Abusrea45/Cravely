const form = document.getElementById('recipe-form');
const rows = document.getElementById('ingredients');
const total = document.getElementById('id_ingredients-TOTAL_FORMS');
const nameInput = document.getElementById('id_name');

document.getElementById('add-ingredient').addEventListener('click', () => {
  const html = document.getElementById('empty-ingredient').innerHTML;
  rows.insertAdjacentHTML('beforeend', html.replace(/__prefix__/g, total.value));
  total.value = Number(total.value) + 1;
});

// The same ingredient can't appear twice (rows marked for deletion are ignored).
function checkDuplicates() {
  const seen = new Set();
  rows.querySelectorAll('.ingredient').forEach((row) => {
    const input = row.querySelector('.ingredient-name');
    const remove = row.querySelector('input[name$="-DELETE"]');
    const value = input.value.trim().toLowerCase();
    const skip = remove && remove.checked;
    input.setCustomValidity(!skip && seen.has(value) ? 'This ingredient is already listed.' : '');
    if (!skip && value) seen.add(value);
  });
}

// Ask the server whether the recipe name is taken.
async function checkName() {
  const value = nameInput.value.trim();
  nameInput.setCustomValidity('');
  if (value.length < 3) return;
  const query = new URLSearchParams({ name: value, exclude: form.dataset.recipeId });
  const response = await fetch(`${form.dataset.checkUrl}?${query}`);
  const data = await response.json();
  if (value === nameInput.value.trim()) {
    nameInput.setCustomValidity(data.taken ? 'A recipe with this name already exists.' : '');
  }
}

['input', 'change'].forEach((type) => form.addEventListener(type, checkDuplicates));
['input', 'change'].forEach((type) => nameInput.addEventListener(type, checkName));
form.addEventListener('submit', checkDuplicates);
