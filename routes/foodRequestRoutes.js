
const express = require("express");
const router = express.Router();

const FoodRequest = require("../models/FoodRequest");
const upload = require("../middleware/upload");

// CREATE FOOD REQUEST WITH IMAGE
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { title, description, category, quantity, location } = req.body;

    if (!title || !description || !category || !quantity || !location) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields."
      });
    }

    const newRequest = new FoodRequest({
      title,
      description,
      category,
      quantity: Number(quantity),
      location,
      image: req.file ? `/uploads/${req.file.filename}` : ""
    });

    const savedRequest = await newRequest.save();

    res.status(201).json({
      success: true,
      message: "Food request created successfully.",
      request: savedRequest
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// GET ALL FOOD REQUESTS + SEARCH + FILTER
router.get("/", async (req, res) => {
  try {
    const { search, category, location } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    const requests = await FoodRequest.find(filter).sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      totalRequests: requests.length,
      requests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET SINGLE FOOD REQUEST
router.get("/:id", async (req, res) => {
  try {
    const request = await FoodRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Food request not found."
      });
    }

    res.status(200).json({
      success: true,
      request
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid request ID."
    });
  }
});

// UPDATE FOOD REQUEST
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "category",
      "quantity",
      "location"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.quantity !== undefined) {
      updates.quantity = Number(updates.quantity);
    }

    if (req.file) {
      updates.image = `/uploads/${req.file.filename}`;
    }

    const updatedRequest = await FoodRequest.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedRequest) {
      return res.status(404).json({
        success: false,
        message: "Food request not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Food request updated successfully.",
      request: updatedRequest
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE FOOD REQUEST
router.delete("/:id", async (req, res) => {
  try {
    const deletedRequest = await FoodRequest.findByIdAndDelete(
      req.params.id
    );

    if (!deletedRequest) {
      return res.status(404).json({
        success: false,
        message: "Food request not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Food request deleted successfully."
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid request ID."
    });
  }
});

module.exports = router;
