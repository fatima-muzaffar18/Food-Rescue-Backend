
const mongoose = require("mongoose");
const DonationRequest = require("../models/DonationRequest");

// Create Donation Request
const createRequest = async (req, res) => {
  try {
    const { food, donor, receiver, quantity } = req.body;

    if (!food || !donor || !receiver || quantity == null) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(food) ||
      !mongoose.Types.ObjectId.isValid(donor) ||
      !mongoose.Types.ObjectId.isValid(receiver)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Food, Donor or Receiver ID",
      });
    }

    if (
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive number",
      });
    }

    const newRequest = await DonationRequest.create({
      food,
      donor,
      receiver,
      quantity,
    });

    res.status(201).json({
      success: true,
      message: "Donation request created successfully",
      request: newRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Received Requests
const getReceivedRequests = async (req, res) => {
  try {
    const requests = await DonationRequest.find()
      .sort({ requestDate: -1 });

    res.status(200).json({
      success: true,
      totalRequests: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Accept Donation Request
const acceptRequest = async (req, res) => {
  try {
    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be accepted",
      });
    }

    request.status = "Accepted";
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request accepted successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Reject Donation Request
const rejectRequest = async (req, res) => {
  try {
    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be rejected",
      });
    }

    request.status = "Rejected";
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request rejected successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Complete Donation Pickup
const completePickup = async (req, res) => {
  try {
    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "Accepted") {
      return res.status(400).json({
        success: false,
        message: "Only accepted requests can be completed",
      });
    }

    request.pickupStatus = "Picked Up";
    request.status = "Completed";

    await request.save();

    res.status(200).json({
      success: true,
      message: "Pickup completed successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export All Controllers
module.exports = {
  createRequest,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  completePickup,
};
