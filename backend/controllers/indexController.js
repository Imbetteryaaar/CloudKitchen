const Recipe = require("../models/Recipe");
const Inventory = require("../models/UserInventory");
const User = require("../models/User");

exports.getDashboardData = async (req, res) => {
  try {
    const recipeCount = await Recipe.countDocuments();
    const inventoryCount = await Inventory.countDocuments();
    const userCount = await User.countDocuments();

    res.json({
      user: null, 
      recipeCount,
      inventoryCount,
      userCount
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      recipeCount: 0,
      inventoryCount: 0,
      userCount: 0
    });
  }
};
