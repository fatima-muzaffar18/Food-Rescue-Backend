const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const requestRoutes = require("./routes/requestRoutes");
const foodRequestRoutes = require("./routes/foodRequestRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use("/uploads", express.static("uploads"));

// Home route
app.get("/", (req, res) => {
    res.send("Food Rescue Backend is Running!");
});

// Request Management routes
app.use("/api/requests", requestRoutes);

// Food Request routes
app.use("/api/food-requests", foodRequestRoutes);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(process.env.PORT, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });