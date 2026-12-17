
const express = require("express");
const profileController = require("../controllers/profileController");
const authMiddleware = require("../middleware/authMiddleware");

const profileRouter = express.Router();

// Get any user's public profile
profileRouter.get("/profile/:userId", profileController.getProfile);

// Update logged-in user's profile
profileRouter.put("/profile", authMiddleware, profileController.updateProfile);

module.exports = profileRouter;
