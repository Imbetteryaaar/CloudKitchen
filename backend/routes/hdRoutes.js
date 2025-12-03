const express = require("express");
const router = express.Router();
const hdController = require("../controllers/hdController");

// Only Chefs can access the dashboard
router.get("/hd-analysis-34380884", hdController.getAdvancedAnalysis);

module.exports = router;
