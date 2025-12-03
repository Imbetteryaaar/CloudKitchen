const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analyticsController");

// Admin dashboard route
router.get("/admin-analytics-34380884", analyticsController.getAdminAnalytics);

module.exports = router;
