
const User = require("../models/userModel");

// GET USER PROFILE
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .select("-password")
            .populate("repositories", "name description visibility");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching profile",
            error: error.message
        });
    }
};

// UPDATE MY PROFILE
const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const { fullName, bio, avatar, location, website } = req.body;

        const user = await User.findByIdAndUpdate(
            userId,
            {
                fullName,
                bio,
                avatar,
                location,
                website
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating profile",
            error: error.message
        });
    }
};

module.exports = {
    getProfile,
    updateProfile
};
