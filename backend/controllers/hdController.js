const Recipe = require("../models/Recipe");
const UserInventory = require("../models/UserInventory");

exports.getAdvancedAnalysis = async (req, res) => {
  try {
    const userId = req.currentUser.userId; 

    // Recipe-Inventory Matching (Cookability Score)
    const cookabilityPipeline = [
    { $match: { userId } }, 
    { $unwind: "$ingredients" },
    {
    $lookup: {
      from: "inventory",
      let: { ingName: "$ingredients.name", ingQty: "$ingredients.quantity" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$ingredientName", "$$ingName"] } // match ingredient by name
          }
        },
        {
          $project: {
            fractionAvailable: {
              $cond: [
                { $gte: ["$quantity", "$$ingQty"] },  // if enough quantity
                1,
                { $divide: ["$quantity", "$$ingQty"] } // fraction user has
              ]
            }
          }
        }
      ],
      as: "matchingInventory"
    }
  },
  {
    $addFields: {
      ingredientFraction: {
        $cond: [
          { $gt: [{ $size: "$matchingInventory" }, 0] },
          { $min: "$matchingInventory.fractionAvailable" }, 
          0
        ]
      }
    }
  },
  {
    $group: {
      _id: "$_id",
      recipeId: { $first: "$recipeId" },
      title: { $first: "$title" },
      ingredients: { $push: "$ingredients" },
      totalFractionAvailable: { $sum: "$ingredientFraction" },
      totalIngredients: { $sum: 1 }
    }
  },
  {
    $addFields: {
      cookabilityPercent: {
        $multiply: [
          { $divide: ["$totalFractionAvailable", "$totalIngredients"] },
          100
        ]
      }
    }
  },
  { $sort: { cookabilityPercent: -1 } }
];

const cookableRecipes = await Recipe.aggregate(cookabilityPipeline);

    // Recipe Popularity Analysis

    const popularityPipeline = [
  {
    $group: {
      _id: "$title",       
      recipeIds: { $push: "$recipeId" }, 
      count: { $sum: 1 }   
    }
  },
  { $sort: { count: -1 } }, 
  {
    $project: {
      _id: 0,
      title: "$_id",
      recipeIds: 1,
      popularity: "$count"
    }
  }
];
    const popularRecipes = await Recipe.aggregate(popularityPipeline);

    // Inventory Optimization (Low stock / soon-to-expire ingredients)
    const inventoryPipeline = [
      { $match: { userId } },
      {
        $facet: {
          lowStock: [
            { $match: { quantity: { $lte: 5 } } }, 
            { $sort: { quantity: 1 } }
          ],
          expiringSoon: [
            { $match: { expirationDate: { $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } } },
            { $sort: { expirationDate: 1 } }
          ]
        }
      }
    ];

    const inventoryAlerts = await UserInventory.aggregate(inventoryPipeline);


    // All Personal Recipes 
    const myRecipes = await Recipe.find({ userId });

    // All Inventory Items 
    const allInventory = await UserInventory.find({});

    res.render("hdAnalysis.ejs", {
      cookableRecipes,
      popularRecipes,
      lowStock: inventoryAlerts[0].lowStock,
      expiringSoon: inventoryAlerts[0].expiringSoon,
      myRecipes,
      allInventory
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating advanced analysis: " + err.message);
  }
};
