const express = require("express");
const router = express.Router();
const recipeController = require("../controllers/recipeController");

router.get("/34380884/recipes", recipeController.getAllRecipes);
router.get("/34380884/recipes/:id", recipeController.getRecipeById);
router.post("/34380884/recipes/add", recipeController.addRecipe);
router.post("/34380884/recipes/update/:id", recipeController.updateRecipe);
router.delete("/34380884/recipes/delete/:id", recipeController.deleteRecipe);

module.exports = router;
