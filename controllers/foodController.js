
const Food = require("../models/Food");

// Function to add a new food donation
const addFood = async (req, res) => {
    try {
        // Check whether an image was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a food image"
            });
        }

        // Get donation details from the request body
        const {
            foodName,
            description,
            quantity,
            category,
            location,
            preparedAt,
            expiryAt
        } = req.body;

        // Get the uploaded image path
        const image = `/uploads/${req.file.filename}`;

        // Get donor ID from authentication middleware
        const donor = req.user._id;

        // Create a new food donation
        const newFood = new Food({
            foodName,
            description,
            quantity,
            category,
            location,
            preparedAt,
            expiryAt,
            image,
            donor
        });

        // Save donation in MongoDB
        await newFood.save();

        // Send success response
        res.status(201).json({
            success: true,
            message: "Food donation added successfully",
            food: newFood
        });

    } catch (error) {
        // Handle donation creation errors
        res.status(500).json({
            success: false,
            message: "Failed to add food donation",
            error: error.message
        });
    }
};


// Function to get all food donations
const getAllFoods = async (req, res) => {
    try {
        // Fetch all donations from MongoDB
        const foods = await Food.find();

        // Send all donations to frontend
        res.status(200).json({
            success: true,
            count: foods.length,
            foods: foods
        });

    } catch (error) {
        // Handle fetching errors
        res.status(500).json({
            success: false,
            message: "Failed to fetch food donations",
            error: error.message
        });
    }
};


// Function to get donations of the logged-in donor
const getMyFoods = async (req, res) => {
    try {
        // Get donor ID from authentication middleware
        const donorId = req.user._id;

        // Find donations belonging to this donor
        const foods = await Food.find({ donor: donorId });

        // Send donor donations to frontend
        res.status(200).json({
            success: true,
            count: foods.length,
            foods: foods
        });

    } catch (error) {
        // Handle fetching errors
        res.status(500).json({
            success: false,
            message: "Failed to fetch your donations",
            error: error.message
        });
    }
};


// Function to get a single donation by ID
const getFoodById = async (req, res) => {
    try {
        // Find donation using ID and logged-in donor ID
        const food = await Food.findOne({
            _id: req.params.id,
            donor: req.user._id
        });

        // Check if donation exists or belongs to this donor
        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food donation not found"
            });
        }

        // Send donation details to frontend
        res.status(200).json({
            success: true,
            food: food
        });

    } catch (error) {
        // Handle errors while fetching donation details
        res.status(500).json({
            success: false,
            message: "Failed to fetch donation details",
            error: error.message
        });
    }
};


// Function to update an existing food donation
const updateFood = async (req, res) => {
    try {
        // Allow only these donation fields to be updated
        const {
            foodName,
            description,
            quantity,
            category,
            location,
            preparedAt,
            expiryAt
        } = req.body;

        const updatedData = {
            foodName,
            description,
            quantity,
            category,
            location,
            preparedAt,
            expiryAt
        };

        // Find and update only the logged-in donor's donation
        const updatedFood = await Food.findOneAndUpdate(
            {
                _id: req.params.id,
                donor: req.user._id
            },
            updatedData,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        // Check if donation exists or belongs to this donor
        if (!updatedFood) {
            return res.status(404).json({
                success: false,
                message: "Food donation not found"
            });
        }

        // Send updated donation
        res.status(200).json({
            success: true,
            message: "Food donation updated successfully",
            food: updatedFood
        });

    } catch (error) {
        // Handle update errors
        res.status(500).json({
            success: false,
            message: "Failed to update food donation",
            error: error.message
        });
    }
};


// Function to delete an existing food donation
const deleteFood = async (req, res) => {
    try {
        // Find and delete only the logged-in donor's donation
        const deletedFood = await Food.findOneAndDelete({
            _id: req.params.id,
            donor: req.user._id
        });

        // Check if donation exists or belongs to this donor
        if (!deletedFood) {
            return res.status(404).json({
                success: false,
                message: "Food donation not found"
            });
        }

        // Send success response
        res.status(200).json({
            success: true,
            message: "Food donation deleted successfully"
        });

    } catch (error) {
        // Handle deletion errors
        res.status(500).json({
            success: false,
            message: "Failed to delete food donation",
            error: error.message
        });
    }
};


// Export all controller functions
module.exports = {
    addFood,
    getAllFoods,
    getMyFoods,
    getFoodById,
    updateFood,
    deleteFood
};
