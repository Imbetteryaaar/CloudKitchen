const Recipe = require("../models/Recipe");

// Validation helper
function validateRecipeInput(data) {
  const errors = [];

  if (!data.title || data.title.length < 3 || data.title.length > 100)
    errors.push("Title must be 3-100 characters.");

  if (!data.chef || data.chef.length < 2 || data.chef.length > 50)
    errors.push("Chef name must be 2-50 characters.");

  if (!data.ingredients || !Array.isArray(data.ingredients) || data.ingredients.length < 1)
    errors.push("At least 1 ingredient is required.");

  if (!data.instructions || !Array.isArray(data.instructions) || data.instructions.length < 1)
    errors.push("At least 1 instruction step is required.");
  else {
    data.instructions.forEach((step, i) => {
      if (step.length < 10) errors.push(`Instruction step ${i + 1} must be at least 10 characters.`);
    });
  }

  if (!["Breakfast", "Lunch", "Dinner", "Snack"].includes(data.mealType))
    errors.push("Invalid meal type.");

  if (![
    "Italian", "Asian", "Mexican", "American",
    "French", "Indian", "Mediterranean", "Other"
  ].includes(data.cuisineType))
    errors.push("Invalid cuisine type.");

  if (typeof data.prepTime !== "number" || data.prepTime < 1 || data.prepTime > 480)
    errors.push("Prep time must be 1-480 minutes.");

  if (!["Easy", "Medium", "Hard"].includes(data.difficulty))
    errors.push("Invalid difficulty.");

  if (typeof data.servings !== "number" || data.servings < 1 || data.servings > 20)
    errors.push("Servings must be 1-20.");

  return errors;
}


//   ADD NEW RECIPE

exports.addRecipe = async (req, res) => {
  try {
    const {
      title, chef, ingredientName, ingredientQuantity, ingredientUnit,
      instructions, mealType, cuisineType, prepTime, difficulty, servings,
      nutrition, userId
    } = req.body;

    if (!userId || !/^U-\d{5}$/.test(userId)) {
      return res.status(400).json({ success: false, message: "Invalid or missing userId (must be U-XXXXX)." });
    }

    // Parse ingredients & instructions
    const names = (ingredientName || "").split(",").map(n => n.trim()).filter(Boolean);
    const quantities = (ingredientQuantity || "").split(",").map(q => parseFloat(q.trim())).filter(n => !isNaN(n));
    const units = (ingredientUnit || "").split(",").map(u => u.trim()).filter(Boolean);

    const ingredients = names.map((name, i) => ({
      name,
      quantity: quantities[i] || 0,
      unit: units[i] || ""
    }));

    const instructionArray = (instructions || "").split(",").map(s => s.trim()).filter(Boolean);

    const recipeData = {
      title,
      chef,
      ingredients,
      instructions: instructionArray,
      mealType,
      cuisineType,
      prepTime: parseInt(prepTime),
      difficulty,
      servings: parseInt(servings),
      nutrition: {
        calories: parseFloat(nutrition?.calories) || 0,
        protein: parseFloat(nutrition?.protein) || 0,
        carbs: parseFloat(nutrition?.carbs) || 0,
        fat: parseFloat(nutrition?.fat) || 0
      }
    };

    // Validate data
    const errors = validateRecipeInput(recipeData);
    if (errors.length) return res.status(400).json({ success: false, errors });

    // Generate sequential recipeId
    const lastRecipe = await Recipe.findOne().sort({ recipeId: -1 });
    let newIdNumber = 1;

    if (lastRecipe) {
      const match = lastRecipe.recipeId.match(/\d+$/);
      if (match) newIdNumber = parseInt(match[0], 10) + 1;
    }

    const recipeId = `R-${String(newIdNumber).padStart(5, "0")}`;

    const newRecipe = new Recipe({
      ...recipeData,
      recipeId,
      userId,
      createdDate: new Date()
    });

    await newRecipe.save();

    res.status(201).json({
      success: true,
      message: "Recipe added successfully",
      recipe: newRecipe
    });
  } catch (err) {
    console.error("Add recipe error:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, message: "Validation failed", error: err.message });
    }
    res.status(500).json({ success: false, message: "Error saving recipe", error: err.message });
  }
};


//GET ALL RECIPES

exports.getAllRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({});
    res.status(200).json(recipes);
  } catch (err) {
    console.error("Get all recipes error:", err);
    res.status(500).json({ success: false, message: "Error fetching recipes" });
  }
};



exports.getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ recipeId: req.params.id });
    if (!recipe)
      return res.status(404).json({ success: false, message: `Recipe ${req.params.id} not found` });
    res.status(200).json(recipe);
  } catch (err) {
    console.error("Get recipe by id error:", err);
    res.status(500).json({ success: false, message: "Error fetching recipe" });
  }
};


//UPDATE RECIPE

exports.updateRecipe = async (req, res) => {
  try {
    const {
      title, ingredientName, ingredientQuantity, ingredientUnit,
      instructions, mealType, cuisineType, prepTime, difficulty, servings, nutrition
    } = req.body;

    const names = (ingredientName || "").split(",").map(n => n.trim()).filter(Boolean);
    const quantities = (ingredientQuantity || "").split(",").map(q => parseFloat(q.trim())).filter(n => !isNaN(n));
    const units = (ingredientUnit || "").split(",").map(u => u.trim()).filter(Boolean);

    const ingredients = names.map((name, i) => ({
      name,
      quantity: quantities[i] || 0,
      unit: units[i] || ""
    }));

    const instructionArray = (instructions || "").split(",").map(s => s.trim()).filter(Boolean);

    const updateData = {
      title,
      ingredients,
      instructions: instructionArray,
      mealType,
      cuisineType,
      prepTime: Number(prepTime),
      difficulty,
      servings: Number(servings),
      nutrition: {
        calories: Number(nutrition?.calories) || 0,
        protein: Number(nutrition?.protein) || 0,
        carbs: Number(nutrition?.carbs) || 0,
        fat: Number(nutrition?.fat) || 0
      },
      updatedAt: new Date()
    };

    const updated = await Recipe.findOneAndUpdate(
      { recipeId: req.params.id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updated)
      return res.status(404).json({ success: false, message: "Recipe not found" });

    res.status(200).json({ success: true, message: "Recipe updated", recipe: updated });
  } catch (err) {
    console.error("Update recipe error:", err);
    res.status(500).json({ success: false, message: "Error updating recipe", error: err.message });
  }
};

//DELETE RECIPE

exports.deleteRecipe = async (req, res) => {
  try {
    const deleted = await Recipe.findOneAndDelete({ recipeId: req.params.id });
    if (!deleted)
      return res.status(404).json({ success: false, message: `No recipe found with ID ${req.params.id}` });
    res.status(200).json({ success: true, message: "Recipe deleted successfully" });
  } catch (err) {
    console.error("Delete recipe error:", err);
    res.status(500).json({ success: false, message: "Error deleting recipe" });
  }
};
