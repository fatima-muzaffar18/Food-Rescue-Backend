const crypto = require("crypto");

const User = require("../models/user");
const OTP = require("../models/otp");

const generateOTP = require("../utils/generateOTP");
const sendEmail = require("../utils/sendEmail");

// Hash OTP / reset token
const hashValue = (value) => {
    return crypto.createHash("sha256").update(value).digest("hex");
};



// Generate and send OTP
const createAndSendOTP = async (user, purpose) => {

    const otp = generateOTP();

    // Check existing OTP
    const existingOTP = await OTP.findOne({
        user: user._id,
        purpose
    });

    // Resend limit: 60 seconds
    if (
        existingOTP &&
        existingOTP.lastSentAt &&
        Date.now() - existingOTP.lastSentAt.getTime() < 60000
    ) {
        throw new Error("Please wait 60 seconds before requesting another OTP.");
    }

    // Create or update OTP
    await OTP.findOneAndUpdate(
        {
            user: user._id,
            purpose
        },
        {
            otpHash: hashValue(otp),
            expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            attempts: 0,
            lastSentAt: new Date(),
            verifiedAt: null,
            resetTokenHash: null,
            resetTokenExpiresAt: null
        },
        {
            upsert: true,
            returnDocument: "after",
            setDefaultsOnInsert: true
        }
    );

    // Email subject
    const subject = purpose === "signup"
        ? "Food Rescue - Email Verification"
        : "Food Rescue - Password Reset";

    // Email message
    const message = `Your OTP is ${otp}. It will expire in 5 minutes. Do not share it with anyone.`;

    try {

        await sendEmail(user.email, subject, message);

        console.log("OTP email sent successfully to:", user.email);

    } catch (error) {

        console.log("ACTUAL EMAIL ERROR:", error.message);

        await OTP.deleteOne({
            user: user._id,
            purpose
        });

        throw new Error("Email could not be sent. Please try again.");
    }
};



// ================= SIGNUP =================

exports.signup = async (req, res) => {
    try {

        const { name, email, password, phone, address, role } = req.body;

        if (!name || !email || !password || !phone || !address || !role) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Public signup cannot create Admin
        if (!["Donor", "Receiver"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        let user = await User.findOne({ email: normalizedEmail });

        if (user && user.isVerified) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        // Reuse unverified account instead of creating duplicate
        if (user) {
            user.name = name;
            user.password = password;
            user.phone = phone;
            user.address = address;
            user.role = role;

            await user.save();

        } else {

            user = await User.create({
                name,
                email: normalizedEmail,
                password,
                phone,
                address,
                role,
                isVerified: false
            });
        }

        await createAndSendOTP(user, "signup");

        res.status(201).json({
            message: "Signup successful. OTP sent to your email.",
            email: user.email
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// ================= VERIFY SIGNUP OTP =================

exports.verifySignupOTP = async (req, res) => {
    try {

        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        const otpRecord = await OTP.findOne({
            user: user._id,
            purpose: "signup"
        });

        if (!otpRecord || otpRecord.expiresAt < new Date()) {
            return res.status(400).json({
                message: "OTP expired. Please request a new OTP."
            });
        }

        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        if (otpRecord.otpHash !== hashValue(String(otp))) {

            otpRecord.attempts += 1;
            await otpRecord.save();

            return res.status(400).json({
                message: "Incorrect OTP"
            });
        }

        user.isVerified = true;
        await user.save();

        await OTP.deleteOne({ _id: otpRecord._id });

        res.json({
            message: "Email verified successfully. You can now login."
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// ================= RESEND OTP =================

exports.resendOTP = async (req, res) => {
    try {

        const { email, purpose } = req.body;

        if (!email || !["signup", "forgot-password"].includes(purpose)) {
            return res.status(400).json({
                message: "Valid email and purpose are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (purpose === "signup" && user.isVerified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        if (purpose === "forgot-password" && !user.isVerified) {
            return res.status(400).json({
                message: "Please verify your email first"
            });
        }

        await createAndSendOTP(user, purpose);

        res.json({
            message: "A new OTP has been sent to your email."
        });

    } catch (error) {

        res.status(429).json({
            message: error.message
        });
    }
};


// ================= LOGIN =================

exports.login = async (req, res) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: "Please verify your email before login"
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = require("jsonwebtoken").sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                role: user.role
            }
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// ================= LOGOUT =================

exports.logout = async (req, res) => {

    // JWT logout is completed on frontend by removing the token.
    res.json({
        message: "Logout successful. Please remove your token."
    });
};


// ================= FORGOT PASSWORD =================

exports.forgotPassword = async (req, res) => {
    try {

        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // Generic response avoids revealing whether an account exists
        if (!user || !user.isVerified) {
            return res.json({
                message: "If the verified account exists, an OTP will be sent."
            });
        }

        await createAndSendOTP(user, "forgot-password");

        res.json({
            message: "If the verified account exists, an OTP will be sent."
        });

    } catch (error) {

        res.status(429).json({
            message: error.message
        });
    }
};


// ================= VERIFY RESET OTP =================

exports.verifyResetOTP = async (req, res) => {
    try {

        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
            isVerified: true
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid request"
            });
        }

        const otpRecord = await OTP.findOne({
            user: user._id,
            purpose: "forgot-password"
        });

        if (!otpRecord || otpRecord.expiresAt < new Date()) {
            return res.status(400).json({
                message: "OTP expired. Request a new one."
            });
        }

        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        if (otpRecord.otpHash !== hashValue(String(otp))) {

            otpRecord.attempts += 1;
            await otpRecord.save();

            return res.status(400).json({
                message: "Incorrect OTP"
            });
        }

        // Create a separate, short-lived reset token
        const resetToken = crypto.randomBytes(32).toString("hex");

        otpRecord.verifiedAt = new Date();
        otpRecord.resetTokenHash = hashValue(resetToken);
        otpRecord.resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await otpRecord.save();

        res.json({
            message: "OTP verified. You can now reset your password.",
            resetToken
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// ================= RESET PASSWORD =================

exports.resetPassword = async (req, res) => {
    try {

        const { email, resetToken, newPassword } = req.body;

        if (!email || !resetToken || !newPassword) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
            isVerified: true
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid reset request"
            });
        }

        const otpRecord = await OTP.findOne({
            user: user._id,
            purpose: "forgot-password"
        });

        if (
            !otpRecord ||
            !otpRecord.verifiedAt ||
            !otpRecord.resetTokenHash ||
            !otpRecord.resetTokenExpiresAt ||
            otpRecord.resetTokenExpiresAt < new Date()
        ) {
            return res.status(400).json({
                message: "Reset token expired. Please verify OTP again."
            });
        }

        if (otpRecord.resetTokenHash !== hashValue(resetToken)) {
            return res.status(400).json({
                message: "Invalid reset token"
            });
        }

        // Save triggers bcrypt hashing in User model
        user.password = newPassword;
        await user.save();

        // Token can only be used once
        await OTP.deleteOne({ _id: otpRecord._id });

        res.json({
            message: "Password reset successfully. Please login with your new password."
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};