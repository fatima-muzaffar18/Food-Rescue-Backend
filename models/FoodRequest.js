
const mongoose = require("mongoose");

const foodRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Food title is required"],
      trim: true,
      minlength: 3,
      maxlength: 100
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 5,
      maxlength: 1000
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },

    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"]
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true
    },

    image: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Available", "Fulfilled"],
      default: "Available"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("FoodRequest", foodRequestSchema);
