
const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    purpose: {
        type: String,
        enum: ["signup", "forgot-password"],
        required: true
    },

    otpHash: {
        type: String,
        required: true
    },

    expiresAt: {
        type: Date,
        required: true
    },

    attempts: {
        type: Number,
        default: 0
    },

    lastSentAt: {
        type: Date,
        default: Date.now
    },

    verifiedAt: {
        type: Date,
        default: null
    },

    resetTokenHash: {
        type: String,
        default: null
    },

    resetTokenExpiresAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

// One OTP record per user and purpose
otpSchema.index(
    { user: 1, purpose: 1 },
    { unique: true }
);

// Automatically delete expired records
otpSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

module.exports = mongoose.model("OTP", otpSchema);
