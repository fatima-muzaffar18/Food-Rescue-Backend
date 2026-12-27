
const mongoose = require("mongoose");

// Create Food Schema to define the donation data structure
const foodSchema = new mongoose.Schema({

    // Name of the donated food
    foodName: {
        type: String,
        required: true,
        trim: true
    },

    // Description of the donated food
    description: {
        type: String,
        required: true,
        trim: true
    },

    // Number of food boxes or quantity available
    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    // Food category such as Cooked Food, Fruits, Vegetables
    category: {
        type: String,
        required: true
    },

    // Location where the food can be collected
    location: {
        type: String,
        required: true,
        trim: true
    },

    // Date and time when the food was prepared
    preparedAt: {
        type: Date,
        required: true
    },

    // Expiry date and time of the food
    expiryAt: {
        type: Date,
        required: true
    },

    // Stores the uploaded food image path
    image: {
        type: String,
        required: true
    },

    // Stores the ID of the donor who added this food
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Current status of the food donation
    status: {
        type: String,
        enum: ["Available", "Reserved", "Completed"],
        default: "Available"
    }

}, { timestamps: true });

// Create and export the Food Model
module.exports = mongoose.model("Food", foodSchema);
