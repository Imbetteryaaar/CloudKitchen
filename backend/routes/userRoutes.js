const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Student-ID specific API endpoints
router.get("/34380884/users", userController.getAllUsers);
router.post("/34380884/users/add", userController.addUser);
router.post("/34380884/users/update/:id", userController.updateUser);
router.delete("/34380884/users/delete/:id", userController.deleteUser);

// Auth endpoints
router.post("/34380884/users/register", userController.registerUser);
router.post("/34380884/users/login", userController.loginUser);
router.post("/34380884/users/logout", userController.logoutUser);
router.get('/34380884/users/findsession', userController.findSession);

module.exports = router;