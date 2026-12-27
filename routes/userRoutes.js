
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");

const {
    getProfile,
    updateProfile
} = require("../controllers/usercontroller");

// Get Profile
router.get("/profile", protect, getProfile);

// Update Profile
router.put("/profile", protect, updateProfile);

module.exports = router;
