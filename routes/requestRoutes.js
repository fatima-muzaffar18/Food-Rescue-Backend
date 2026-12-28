
const express = require("express");

const router = express.Router();

const {
  createRequest,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  completePickup,
} = require("../controllers/requestController");

// Create Donation Request
router.post("/", createRequest);

// Get All Received Requests
router.get("/", getReceivedRequests);

// Accept Request
router.put("/:id/accept", acceptRequest);

// Reject Request
router.put("/:id/reject", rejectRequest);

// Complete Pickup
router.put("/:id/complete-pickup", completePickup);

module.exports = router;
