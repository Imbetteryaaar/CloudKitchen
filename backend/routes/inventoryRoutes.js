const express = require("express");
const router = express.Router();
const inventoryController = require("../controllers/inventoryController");

//  Get all inventory (with filtering/sorting)
router.get("/34380884/inventory", inventoryController.getAllInventory);

//  Get single inventory item by ID
router.get("/34380884/inventory/:id", inventoryController.getInventoryById);

//  Add new inventory item
router.post("/34380884/inventory/add", inventoryController.addInventory);

//  Update existing inventory item
router.post("/34380884/inventory/update/:id", inventoryController.updateInventory);

//  Delete inventory item
router.delete("/34380884/inventory/delete/:id", inventoryController.deleteInventory);

module.exports = router;
