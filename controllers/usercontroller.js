
const User = require("../models/user");

// Get logged-in user profile
exports.getProfile = async (req, res) => {
    try {

        const user = await User.findById(req.user._id).select("-password");

        res.json({
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// Update logged-in user profile
exports.updateProfile = async (req, res) => {
    try {

        const { name, phone, address } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (name !== undefined) user.name = name;
        if (phone !== undefined) user.phone = phone;
        if (address !== undefined) user.address = address;

        await user.save();

        res.json({
            message: "Profile updated successfully",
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
