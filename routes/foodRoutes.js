
const express = require("express");

// Create an Express router
const router = express.Router();

// Import food controller functions
const {
    addFood,
    getAllFoods,
    getMyFoods,
    getFoodById,
    updateFood,
    deleteFood
} = require("../controllers/foodController");

// Import image upload middleware
const upload = require("../middleware/upload");

// Import temporary authentication middleware
const testAuth = require("../middleware/testAuth");

// GET API: Get all food donations
router.get("/all", getAllFoods);

// GET API: Get logged-in donor's donations
router.get("/my-donations", testAuth, getMyFoods);

// GET API: Get details of one donation by ID
router.get("/details/:id", testAuth, getFoodById);

// POST API: Add a new food donation with image
router.post(
    "/add",
    testAuth,
    upload.single("image"),
    addFood
);

// PUT API: Update an existing donation
router.put("/update/:id", testAuth, updateFood);

// DELETE API: Delete an existing donation
router.delete("/delete/:id", testAuth, deleteFood);

// Export router
module.exports = router;
