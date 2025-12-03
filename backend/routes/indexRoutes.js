const express = require("express");
const router = express.Router();
const indexController = require("../controllers/indexController");

router.get('/34380884/dashboard-data', indexController.getDashboardData);

module.exports = router;