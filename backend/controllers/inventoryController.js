const Inventory = require("../models/UserInventory");

/** ---------- Validation Helper ---------- **/
function validateInventoryInput(data) {
  const errors = [];

  if (!data.ingredientName || data.ingredientName.length < 2 || data.ingredientName.length > 50)
    errors.push("Ingredient name must be 2-50 characters long.");

  if (typeof data.quantity !== "number" || isNaN(data.quantity) || data.quantity <= 0)
    errors.push("Quantity must be a positive number.");

  if (!data.unit) errors.push("Unit is required.");
  if (!data.category) errors.push("Category is required.");
  if (!data.location) errors.push("Location is required.");
  if (!data.purchaseDate) errors.push("Purchase date is required.");

  if (data.cost === undefined || isNaN(data.cost) || data.cost <= 0)
    errors.push("Cost must be a positive number.");

  if (data.expirationDate && new Date(data.expirationDate) <= new Date(data.purchaseDate))
    errors.push("Expiration date must be after purchase date.");

  return errors;
}

/** ---------- Get All Inventory ---------- **/
exports.getAllInventory = async (req, res) => {
  try {
    const query = {};

    if (req.query.filterCategory) {
      query.category = { $regex: new RegExp("^" + req.query.filterCategory + "$", "i") };
    }

    const sort = {};
    if (req.query.sortBy) {
      const order = req.query.order === "desc" ? -1 : 1;
      sort[req.query.sortBy] = order;
    }

    const items = await Inventory.find(query).sort(sort);

    // Aggregate stats
    const statsAgg = await Inventory.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ["$quantity", "$cost"] } },
          totalItems: { $sum: 1 },
          lowStockCount: { $sum: { $cond: [{ $lt: ["$quantity", 5] }, 1, 0] } },
          categoryCount: { $addToSet: "$category" }
        }
      },
      {
        $project: {
          _id: 0,
          totalValue: 1,
          totalItems: 1,
          lowStockCount: 1,
          categoryCount: { $size: "$categoryCount" }
        }
      }
    ]);

    const stats = statsAgg.length > 0
      ? statsAgg[0]
      : { totalValue: 0, totalItems: 0, lowStockCount: 0, categoryCount: 0 };

    const today = new Date();
    const next7 = new Date(today);
    next7.setDate(today.getDate() + 7);

    const inventoryWithFlags = items.map(i => ({
      ...i._doc,
      isExpired: i.expirationDate && i.expirationDate < today,
      expiringSoon: i.expirationDate && i.expirationDate >= today && i.expirationDate <= next7
    }));

    res.status(200).json({
      success: true,
      items: inventoryWithFlags,
      stats
    });
  } catch (err) {
    console.error("Get inventory error:", err);
    res.status(500).json({ success: false, message: "Error fetching inventory" });
  }
};

exports.getInventoryById = async (req, res) => {
  try {
    const item = await Inventory.findOne({ inventoryId: req.params.id });
    if (!item)
      return res.status(404).json({ success: false, message: "Inventory item not found" });

    const today = new Date();
    const next7 = new Date(today);
    next7.setDate(today.getDate() + 7);

    const itemWithFlags = {
      ...item._doc,
      isExpired: item.expirationDate && item.expirationDate < today,
      expiringSoon: item.expirationDate && item.expirationDate >= today && item.expirationDate <= next7
    };

    res.status(200).json({ success: true, item: itemWithFlags });
  } catch (err) {
    console.error("Get inventory by ID error:", err);
    res.status(500).json({ success: false, message: "Error fetching inventory item" });
  }
};

exports.addInventory = async (req, res) => {
  try {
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

    const data = {
      userId: userId || "U-00001", 
      ingredientName,
      quantity: Number(quantity),
      unit,
      category,
      purchaseDate,
      expirationDate,
      location,
      cost: Number(cost)
    };

    const errors = validateInventoryInput(data);
    if (errors.length) return res.status(400).json({ success: false, errors });

    const lastItem = await Inventory.findOne().sort({ inventoryId: -1 });
    let newIdNumber = 1;

    if (lastItem) {
      const match = lastItem.inventoryId.match(/\d+$/);
      if (match) newIdNumber = parseInt(match[0], 10) + 1;
    }

    const inventoryId = `I-${String(newIdNumber).padStart(5, "0")}`;


    const newItem = new Inventory({
      ...data,
      inventoryId,
      createdDate: new Date()
    });

    await newItem.save();
    console.log("Inventory saved:", newItem);

    res.status(201).json({
      success: true,
      message: "Inventory item added successfully",
      item: newItem
    });
  } catch (err) {
    console.error("Add inventory error:", err);
    res.status(500).json({ success: false, message: "Error saving inventory", error: err.message });
  }
};

exports.updateInventory = async (req, res) => {
  try {
    const updateData = {
      ...req.body,
      quantity: Number(req.body.quantity),
      cost: Number(req.body.cost),
      purchaseDate: req.body.purchaseDate ? new Date(req.body.purchaseDate) : undefined,
      expirationDate: req.body.expirationDate ? new Date(req.body.expirationDate) : undefined
    };

    const existing = await Inventory.findOne({ inventoryId: req.params.id });
    if (!existing)
      return res.status(404).json({ success: false, message: "Inventory item not found" });

    const purchase = updateData.purchaseDate || existing.purchaseDate;
    const expiry = updateData.expirationDate || existing.expirationDate;

    if (expiry && purchase && expiry <= purchase) {
      return res.status(400).json({
        success: false,
        errors: ["Expiration date must be after purchase date."]
      });
    }

    const errors = validateInventoryInput({
      ...updateData,
      purchaseDate: purchase
    });
    if (errors.length) return res.status(400).json({ success: false, errors });

    const updated = await Inventory.findOneAndUpdate(
      { inventoryId: req.params.id },
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Inventory item updated successfully",
      item: updated
    });

  } catch (err) {
    console.error("Update error:", err);

    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ success: false, errors: messages });
    }

    res.status(500).json({
      success: false,
      message: "Error updating inventory",
      error: err.message
    });
  }
};


/** ---------- Delete Inventory ---------- **/
exports.deleteInventory = async (req, res) => {
  try {
    const deleted = await Inventory.findOneAndDelete({ inventoryId: req.params.id });
    if (!deleted)
      return res.status(404).json({ success: false, message: `No inventory found with ID ${req.params.id}` });

    res.status(200).json({ success: true, message: "Inventory item deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error deleting inventory" });
  }
};
