
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Import Food Routes
const foodRoutes = require("./routes/foodRoutes");

// Create Express application
const app = express();

// Enable CORS and JSON request data
app.use(cors());
app.use(express.json());

// Serve uploaded food images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Connect Food Module Routes
app.use("/api/food", foodRoutes);

// Backend home route
app.get("/", (req, res) => {
    res.send("Food Rescue Backend is Running!");
});

// Connect MongoDB and start backend server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        // Start server on port 5000
        const PORT = process.env.PORT || 5000;

        app.listen(PORT, "127.0.0.1", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });