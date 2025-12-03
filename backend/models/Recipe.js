const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema({
  recipeId: { 
    type: String, 
    required: true, 
    unique: true, 
    match: [/^R-\d{5}$/, "Recipe ID must be in format R-XXXXX"] 
  },
  userId: { 
    type: String, 
    required: true, 
    match: [/^U-\d{5}$/, "User ID must be in format U-XXXXX"] 
  },
  title: { 
    type: String, 
    required: true, 
    minlength: 3, 
    maxlength: 100 
  },
  chef: { 
    type: String, 
    required: true, 
    minlength: 2, 
    maxlength: 50,
    match: [/^[A-Za-z\s\-']+$/, "Chef name contains invalid characters"]
  },
  ingredients: {
    type: [
      {
        name: { type: String, required: true, minlength: 3 },
        quantity: { type: Number, required: true, min: 0 },
        unit: { type: String, required: true }
      }
    ],
    validate: [
    {
      validator: function(arr) {
        return arr.length > 0 && arr.length <= 20;
      },
      message: "Ingredients must have 1-20 items"
    },
    {
      validator: function(arr) {
        return arr.every(ing => ing.name && ing.name.length >= 3);
      },
      message: "Each ingredient name must be at least 3 characters"
    }
  ]
  
  },
  instructions: {
    type: [String],
    validate: [
      {
        validator: function(arr) {
          return arr.length > 0 && arr.length <= 15;
        },
        message: "Instructions must have 1-15 steps"
      },
      {
        validator: function(arr) {
          return arr.every(step => step.length >= 10);
        },
        message: "Each instruction step must be at least 10 characters"
      }
    ]
  },

  mealType: { 
    type: String, 
    enum: ["Breakfast", "Lunch", "Dinner", "Snack"], 
    required: true 
  },
  cuisineType: { 
    type: String, 
    enum: ["Italian", "Asian", "Mexican", "American", "French", "Indian", "Mediterranean", "Other"], 
    required: true 
  },
  prepTime: { 
    type: Number, 
    min: 1, 
    max: 480, 
    required: true 
  },
  difficulty: { 
    type: String, 
    enum: ["Easy", "Medium", "Hard"], 
    required: true 
  },
  servings: { 
    type: Number, 
    min: 1, 
    max: 20, 
    required: true 
  },
  createdDate: { 
    type: Date, 
    default: Date.now,
    validate: {
      validator: v => v <= new Date(),
      message: "Created date cannot be in the future"
    }
  },
  nutrition: {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 }
  },
  reviews: [
    {
      user: { type: String, default: "Anonymous" },
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, default: "" },
      date: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model("Recipe", recipeSchema);
