function validateRecipe(req, res, next) {
  const {
    title,
    chef,
    ingredientName,
    ingredientQuantity,
    ingredientUnit,
    instructions,
    mealType,
    cuisineType,
    prepTime,
    difficulty,
    servings,
    nutrition
  } = req.body;

  const errors = [];

  // Required fields
  if (!title || title.trim() === "") errors.push("Recipe title is required.");
  if (!chef || chef.trim() === "") errors.push("Chef name is required.");
  if (!instructions || instructions.trim() === "") errors.push("Instructions are required.");


  // Ingredients validation
if (!ingredientName || !ingredientQuantity || !ingredientUnit) {
  errors.push("Ingredients are required.");
} else {

  const names = [];
  const quantities = [];
  const units = [];

  let start = 0;
  for (let i = 0; i <= ingredientName.length; i++) {
    if (i === ingredientName.length || ingredientName[i] === ",") {
      names.push(ingredientName.slice(start, i).trim());
      start = i + 1;
    }
  }

  start = 0;
  for (let i = 0; i <= ingredientQuantity.length; i++) {
    if (i === ingredientQuantity.length || ingredientQuantity[i] === ",") {
      quantities.push(ingredientQuantity.slice(start, i).trim());
      start = i + 1;
    }
  }

  start = 0;
  for (let i = 0; i <= ingredientUnit.length; i++) {
    if (i === ingredientUnit.length || ingredientUnit[i] === ",") {
      units.push(ingredientUnit.slice(start, i).trim());
      start = i + 1;
    }
  }

  if (names.length !== quantities.length || names.length !== units.length) {
    errors.push("Each ingredient must have a name, quantity, and unit.");
  } else {
    for (let i = 0; i < names.length; i++) {
      if (!names[i]) errors.push(`Ingredient ${i + 1} name is required.`);
      if (!quantities[i] || isNaN(parseFloat(quantities[i]))) errors.push(`Ingredient ${i + 1} quantity must be a number.`);
      if (!units[i]) errors.push(`Ingredient ${i + 1} unit is required.`);
    }
  }
}

  if (prepTime && isNaN(parseInt(prepTime))) errors.push("Preparation time must be a number.");
  if (servings && isNaN(parseInt(servings))) errors.push("Servings must be a number.");

  // Nutrition checks
  if (nutrition) {
    const { calories, protein, carbs, fat } = nutrition;
    if (calories && isNaN(parseFloat(calories))) errors.push("Calories must be a number.");
    if (protein && isNaN(parseFloat(protein))) errors.push("Protein must be a number.");
    if (carbs && isNaN(parseFloat(carbs))) errors.push("Carbs must be a number.");
    if (fat && isNaN(parseFloat(fat))) errors.push("Fat must be a number.");
  }

  if (errors.length > 0) {
    return res.status(400).render("error", { errors });
  }

  next();
}

module.exports = validateRecipe;
