
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// Main route
app.get("/", (req, res) => {
    res.send("Food Rescue Backend is Running");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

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
