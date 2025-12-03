const mongoose = require("mongoose");

const allowedUnits = ["pcs", "kg", "g", "liters", "ml", "cups", "tbsp", "tsp", "dozen"];
const allowedCategories = ["Vegetables", "Fruits", "Meat", "Dairy", "Grains", "Spices", "Beverages", "Frozen", "Canned", "Other"];
const allowedLocations = ["Fridge", "Freezer", "Pantry", "Counter", "Cupboard"];

const userInventorySchema = new mongoose.Schema({
  inventoryId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },

  ingredientName: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 50,
    match: [/^[A-Za-z\s\-]+$/, "Ingredient name contains invalid characters"]
  },

  quantity: { type: Number, required: true, min: 0.001, max: 9999 },
  unit: { type: String, required: true, enum: allowedUnits, default: "pcs" },
  category: { type: String, required: true, enum: allowedCategories, default: "Other" },

  purchaseDate: {
    type: Date,
    required: [true, "Purchase date is required"],
    validate: {
      validator: v => /^\d{4}-\d{2}-\d{2}$/.test(v.toISOString().split("T")[0]),
      message: "Purchase date must follow YYYY-MM-DD format"
    }
  },

  expirationDate: {
  type: Date,
  required: [true, "Expiration date is required"],
  validate: [
    {
      validator: v => /^\d{4}-\d{2}-\d{2}$/.test(v.toISOString().split("T")[0]),
      message: "Expiration date must follow YYYY-MM-DD format"
    },
    {
      validator: function (v) {
        if (!v || !this.purchaseDate) return true;
        return v >= this.purchaseDate;
      },
      message: "Expiration date must be after purchase date"
    }
  ]
}
,

  location: { type: String, required: true, enum: allowedLocations, default: "Pantry" },

  cost: {
    type: Number,
    required: true,
    min: [0.01, "Cost must be at least $0.01"],
    max: [999.99, "Cost cannot exceed $999.99"],
    set: v => Math.round(v * 100) / 100
  },

  createdDate: {
    type: Date,
    required: true,
    default: Date.now,
    validate: [
      {
        validator: v => v <= new Date(),
        message: "Created date cannot be in the future"
      },
      {
        validator: v => /^\d{4}-\d{2}-\d{2}$/.test(v.toISOString().split("T")[0]),
        message: "Created date must follow YYYY-MM-DD format"
      }
    ]
  }
}, { collection: "inventory" });

module.exports = mongoose.model("UserInventory", userInventorySchema);
