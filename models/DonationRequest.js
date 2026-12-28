const mongoose = require("mongoose");

const donationRequestSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodRequest",
      required: true,
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    quantity: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected", "Completed"],
      default: "Pending",
    },

    requestDate: {
      type: Date,
      default: Date.now,
    },

    pickupStatus: {
      type: String,
      enum: ["Pending", "Picked Up"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "DonationRequest",
  donationRequestSchema
);