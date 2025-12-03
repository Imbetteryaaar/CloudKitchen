
function validateInventory(req, res, next) {
  const {
    userId,
    ingredientName,
    quantity,
    unit,
    category,
    purchaseDate,
    expirationDate,
    location,
    cost
  } = req.body;

  const errors = [];

  // Required fields
  if (!userId || userId.trim() === "") errors.push("User ID is required.");
  if (!ingredientName || ingredientName.trim() === "") errors.push("Ingredient name is required.");
  if (!quantity || isNaN(parseFloat(quantity))) errors.push("Quantity is required and must be a number.");
  if (!unit || unit.trim() === "") errors.push("Unit is required.");
  if (!category || category.trim() === "") errors.push("Category is required.");
  if (!purchaseDate || isNaN(Date.parse(purchaseDate))) errors.push("Purchase date is required and must be valid.");
  if (expirationDate && isNaN(Date.parse(expirationDate))) errors.push("Expiration date must be valid.");
  if (!location || location.trim() === "") errors.push("Location is required.");
  if (!cost || isNaN(parseFloat(cost))) errors.push("Cost is required and must be a number.");


  if (errors.length > 0) {
    return res.status(400).render("error", { errors });
  }

  next();
}

module.exports = validateInventory;
