
const express = require("express");
const router = express.Router();

const {
    signup,
    verifySignupOTP,
    resendOTP,
    login,
    logout,
    forgotPassword,
    verifyResetOTP,
    resetPassword
} = require("../controllers/authcontroller");

// Signup
router.post("/signup", signup);

// Verify Signup OTP
router.post("/verify-signup-otp", verifySignupOTP);

// Resend OTP
router.post("/resend-otp", resendOTP);

// Login
router.post("/login", login);

// Logout
router.post("/logout", logout);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Verify Reset OTP
router.post("/verify-reset-otp", verifyResetOTP);

// Reset Password
router.post("/reset-password", resetPassword);

module.exports = router;
