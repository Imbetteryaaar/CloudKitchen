const express = require('express');
const router = express.Router();
const { translateRecipe } = require('../controllers/translateController');

router.post('/34380884/translate', translateRecipe);

module.exports = router;
