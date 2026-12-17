
const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    // PROFILE DETAILS
    fullName: {
        type: String,
        default: ""
    },

    bio: {
        type: String,
        default: ""
    },

    avatar: {
        type: String,
        default: ""
    },

    location: {
        type: String,
        default: ""
    },

    website: {
        type: String,
        default: ""
    },

    repositories: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: "Repository"
        }],
        default: []
    },

    followedUsers: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: "User"
        }],
        default: []
    },

    startRepo: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: "Repository"
        }],
        default: []
    }
});

const User = mongoose.model("User", userSchema);

module.exports = User;
