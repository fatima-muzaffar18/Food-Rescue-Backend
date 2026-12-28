
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// Import database connection
const connectDB = require("./config/db");

// Import project routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const foodRoutes = require("./routes/foodRoutes");

// Create Express application
const app = express();

// Enable CORS
app.use(cors({
    origin: "http://localhost:5173"
}));

// Allow JSON data in requests
app.use(express.json());

// Serve uploaded food images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Main route
app.get("/", (req, res) => {
    res.send("Food Rescue Backend is Running");
});

// Authentication routes
app.use("/api/auth", authRoutes);

// User routes
app.use("/api/users", userRoutes);

// Food donation routes
app.use("/api/food", foodRoutes);

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server Error:", error.message);
        process.exit(1);
    }
};

startServer();
