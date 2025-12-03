const Recipe = require("../models/Recipe");
const UserInventory = require("../models/UserInventory");

// Admin analytics dashboard (restaurant manager)
exports.getAdminAnalytics = async (req, res) => {
  try {
    const userRole = req.currentUser.role;
    if (userRole !== "admin") {
      return res.status(403).send("Access denied: Admins only");
    }

 
    //Recipe Performance Analytics

    const popularRecipes = await Recipe.aggregate([
      {
        $group: {
          _id: "$title",
          cuisineType: { $first: "$cuisineType" },
          difficulty: { $first: "$difficulty" },
          timesCreated: { $sum: 1 },
          views: { $sum: { $size: "$reviews" } } 
        }
      },
      { $sort: { timesCreated: -1, views: -1 } },
      {
        $project: {
          _id: 0,
          title: "$_id",
          cuisineType: 1,
          difficulty: 1,
          timesCreated: 1,
          views: 1
        }
      }
    ]);

  // Recipe Cost Analysis - Calculate estimated cost per recipe
    const recipeCostAnalysis = await Recipe.aggregate([
      { $unwind: "$ingredients" },
      {
        $lookup: {
          from: "inventory",
          let: { ingName: "$ingredients.name" },
          pipeline: [
            { $match: { $expr: { $eq: ["$ingredientName", "$$ingName"] } } },
            { $project: { ingredientName: 1, cost: 1, quantity: 1 } }
          ],
          as: "inventoryMatch"
        }
      },
      {
        $addFields: {
          ingredientUnitCost: {
            $cond: [
              { $gt: [{ $size: "$inventoryMatch" }, 0] },
              { $arrayElemAt: ["$inventoryMatch.cost", 0] },
              0 // Default cost if ingredient not found in inventory
            ]
          },
          // Calculate cost for this specific ingredient in the recipe
          ingredientCost: {
            $multiply: [
              "$ingredients.quantity",
              {
                $cond: [
                  { $gt: [{ $size: "$inventoryMatch" }, 0] },
                  { $arrayElemAt: ["$inventoryMatch.cost", 0] },
                  0
                ]
              }
            ]
          }
        }
      },
      {
        $group: {
          _id: "$_id", 
          title: { $first: "$title" },
          chef: { $first: "$chef" },
          cuisineType: { $first: "$cuisineType" },
          estimatedCost: { $sum: "$ingredientCost" },
          ingredientCount: { $sum: 1 }
        }
      },
      { $sort: { estimatedCost: -1 } }, 
      {
        $project: {
          _id: 0,
          recipeId: "$_id",
          title: 1,
          chef: 1,
          cuisineType: 1,
          estimatedCost: { $round: ["$estimatedCost", 2] }, 
          ingredientCount: 1
        }
      }
    ]);
    //Ingredient Usage & Cost Analysis
    //https://www.mongodb.com/docs/manual/reference/operator/aggregation/cond/ there are advanced cond statements which I used this to take help from

    const ingredientStats = await Recipe.aggregate([
        { $unwind: "$ingredients" },
        {
          $lookup: {
            from: "inventory",
            let: { ingName: "$ingredients.name" },
            pipeline: [
              { $match: { $expr: { $eq: ["$ingredientName", "$$ingName"] } } },
              { $project: { ingredientName: 1, cost: 1, quantity: 1 } }
            ],
            as: "inventoryMatch"
          }
        },
        {
          $addFields: {
            ingredientUsageCost: {
              $multiply: [
                "$ingredients.quantity",
                {
                  $cond: [
                    { $gt: [{ $size: "$inventoryMatch" }, 0] },
                    { $arrayElemAt: ["$inventoryMatch.cost", 0] },
                    0
                  ]
                }
              ]
            }
          }
        },
        {
          $group: {
            _id: "$ingredients.name",
            totalUsed: { $sum: "$ingredients.quantity" },
            totalCost: { $sum: "$ingredientUsageCost" }  
          }
        },
        {
          $project: {
            
            _id: "$_id",  
            totalUsed: 1,
            totalCost: { $round: ["$totalCost", 2] }
          }
        },
        { $sort: { totalUsed: -1 } }
      ]);


    
    // Chef Recipe Insights
   
    const chefInsights = await Recipe.aggregate([
      {
        $group: {
          _id: "$chef",
          totalRecipes: { $sum: 1 },
          cuisines: { $addToSet: "$cuisineType" },
          difficulties: { $push: "$difficulty" }
        }
      }
    ]);

    // Smart Recipe Suggestions (90%+ ingredients in inventory)

    const suggestions = await Recipe.aggregate([
      { $unwind: "$ingredients" },
      {
        $lookup: {
          from: "inventory",
          let: { ingName: "$ingredients.name", ingQty: "$ingredients.quantity" },
          pipeline: [
            {
              $match: { $expr: { $eq: ["$ingredientName", "$$ingName"] } }
            },
            {
              $project: {
                fractionAvailable: {
                  $cond: [
                    { $gte: ["$quantity", "$$ingQty"] },
                    1,
                    { $divide: ["$quantity", "$$ingQty"] }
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
          title: { $first: "$title" },
          chef: { $first: "$chef" },
          totalFraction: { $sum: "$ingredientFraction" },
          totalIngredients: { $sum: 1 }
        }
      },
      {
        $addFields: {
          cookabilityPercent: {
            $multiply: [{ $divide: ["$totalFraction", "$totalIngredients"] }, 100]
          }
        }
      },
      { $match: { cookabilityPercent: { $gte: 90 } } },
      { $sort: { cookabilityPercent: -1 } }
    ]);

    // Seasonal Trends
    //https://www.mongodb.com/docs/manual/reference/operator/aggregation/month/
    //https://www.mongodb.com/docs/manual/reference/operator/aggregation/year/


    const seasonalTrends = await Recipe.aggregate([
      {
        $group: {
          _id: { month: { $month: "$createdDate" }, year: { $year: "$createdDate" } },
          recipesCreated: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    res.render("adminAnalytics.ejs", {
      popularRecipes,
      recipeCostAnalysis,
      ingredientStats,
      chefInsights,
      suggestions,
      seasonalTrends
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating admin analytics: " + err.message);
  }
};
