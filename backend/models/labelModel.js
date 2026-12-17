
const mongoose = require("mongoose");

const labelSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    color: {
        type: String,
        default: "#1f6feb"
    },

    repository: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Repository",
        required: true
    }
});

module.exports = mongoose.model("Label", labelSchema);
