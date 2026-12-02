var defaultRecipes = [
  {
    name: 'Classic Bechamel Pasta', course: 'Main Course',
    description: 'Tender pasta baked in a creamy, golden bechamel sauce.',
    ingredients: [{ name: 'Pasta', quantity: '300 g' }, { name: 'Milk', quantity: '2 cups' }],
    instructions: 'Cook the pasta until tender.\nPrepare a smooth bechamel sauce.\nCombine and bake until golden.'
  },
  {
    name: 'Fresh Caesar Salad', course: 'Appetizer',
    description: 'Crisp romaine, crunchy croutons, and a bright, creamy dressing.',
    ingredients: [{ name: 'Romaine lettuce', quantity: '1 head' }, { name: 'Croutons', quantity: '1 cup' }],
    instructions: 'Wash and chop the lettuce.\nToss with dressing and croutons.'
  },
  {
    name: 'Chocolate Cake', course: 'Dessert',
    description: 'A soft, rich chocolate cake for a simple and satisfying treat.',
    ingredients: [{ name: 'Flour', quantity: '2 cups' }, { name: 'Cocoa powder', quantity: '3/4 cup' }],
    instructions: 'Mix the dry ingredients.\nAdd the wet ingredients and stir.\nBake until a toothpick comes out clean.'
  },
  {
    name: 'Warm Vegetable Soup', course: 'Main Course',
    description: 'Seasonal vegetables simmered in a savory broth.',
    ingredients: [{ name: 'Mixed vegetables', quantity: '4 cups' }, { name: 'Vegetable broth', quantity: '5 cups' }],
    instructions: 'Chop the vegetables.\nSimmer in broth until tender.'
  },
  {
    name: 'Spicy Chicken Curry', course: 'Main Course',
    description: 'Tender chicken simmered with warming spices.',
    ingredients: [{ name: 'Chicken', quantity: '500 g' }, { name: 'Curry spices', quantity: '2 tbsp' }],
    instructions: 'Brown the chicken.\nAdd spices and simmer until cooked through.'
  },
  {
    name: 'Classic Margherita Pizza', course: 'Main Course',
    description: 'Tomato, mozzarella, and fresh basil on a crisp crust.',
    ingredients: [{ name: 'Pizza dough', quantity: '1 base' }, { name: 'Mozzarella', quantity: '150 g' }],
    instructions: 'Top the dough with tomato and mozzarella.\nBake until crisp and finish with basil.'
  },
  {
    name: 'Refreshing Lemonade', course: 'Appetizer',
    description: 'Freshly squeezed lemons make a bright drink in minutes.',
    ingredients: [{ name: 'Lemons', quantity: '4' }, { name: 'Water', quantity: '4 cups' }],
    instructions: 'Squeeze the lemons.\nStir with water and sweeten to taste.'
  },
  {
    name: 'Tropical Fruit Salad', course: 'Dessert',
    description: 'Seasonal fruit tossed with citrus for a fresh snack.',
    ingredients: [{ name: 'Mixed fruit', quantity: '4 cups' }, { name: 'Lime juice', quantity: '1 tbsp' }],
    instructions: 'Chop the fruit.\nToss with lime juice and serve chilled.'
  }
];

if (!hasTable('recipes')) {
  defaultRecipes.forEach(function (recipe) {
    var description = [recipe.description, recipe.instructions].filter(Boolean).join('\n\n');
    if (!insert('recipes', {
      name: recipe.name,
      course: recipe.course,
      ingredients: recipe.ingredients,
      description: description,
      createdBy: null
    })) {
      throw new Error('Could not initialize the recipe collection.');
    }
  });
} else {
  var currentRecipes = getAll('recipes');
  var normalizedRecipes = currentRecipes.map(function (recipe) {
    var description = [recipe.description, recipe.instructions]
      .filter(Boolean).join('\n\n').trim();
    return {
      id: Number(recipe.id),
      name: String(recipe.name || '').trim(),
      course: String(recipe.course || ''),
      ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients.map(function (item) {
        return { name: String(item.name || '').trim(), quantity: String(item.quantity || '').trim() };
      }) : [],
      description: description,
      createdBy: recipe.createdBy === undefined ? null : recipe.createdBy
    };
  });
  if (!replaceAll('recipes', normalizedRecipes)) {
    throw new Error('Could not update the recipe collection schema.');
  }
}

function recipeImageFor(recipe) {
  var imageByName = {
    'classic bechamel pasta': 'images/Bechamel Pasta.jpg',
    'fresh caesar salad': 'images/Caesar Salad.jpg',
    'chocolate cake': 'images/Chocolate Cake.jpg',
    'warm vegetable soup': 'images/Warm Vegetable Soup.jpg',
    'spicy chicken curry': 'images/Spicy Chicken Curry.jpg',
    'classic margherita pizza': 'images/Classic Margherita Pizza.jpg',
    'refreshing lemonade': 'images/Refreshing Lemonade.jpg',
    'tropical fruit salad': 'images/Tropical Fruit Salad.jpg'
  };
  return imageByName[String(recipe.name || '').toLowerCase()] ||
    (recipe.course === 'Dessert' ? 'images/dessert.jpg' :
      recipe.course === 'Appetizer' ? 'images/appetizer.jpg' : 'images/main-course.jpg');
}
