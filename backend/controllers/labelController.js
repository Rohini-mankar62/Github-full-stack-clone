
const Label = require("../models/labelModel");

// CREATE LABEL
async function createLabel(req, res) {
    try {
        const { name, color } = req.body;
        const { repoId } = req.params;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Label name is required!"
            });
        }

        const label = new Label({
            name: name.trim(),
            color: color || "#1f6feb",
            repository: repoId
        });

        await label.save();

        res.status(201).json({
            message: "Label created successfully!",
            label
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error!" });
    }
}

// GET LABELS
async function getLabels(req, res) {
    try {
        const { repoId } = req.params;

        const labels = await Label.find({
            repository: repoId
        });

        res.status(200).json(labels);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error!" });
    }
}

// DELETE LABEL
async function deleteLabel(req, res) {
    try {
        const { labelId } = req.params;

        const label = await Label.findByIdAndDelete(labelId);

        if (!label) {
            return res.status(404).json({
                message: "Label not found!"
            });
        }

        res.status(200).json({
            message: "Label deleted successfully!"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error!" });
    }
}

// Assign label to issue
const assignLabel = async (req, res) => {
    try {
        const { issueId, labelId } = req.params;

        const Issue = require("../models/issueModel");
        const Label = require("../models/labelModel");

        const issue = await Issue.findById(issueId);
        if (!issue) {
            return res.status(404).json({ message: "Issue not found" });
        }

        const label = await Label.findById(labelId);
        if (!label) {
            return res.status(404).json({ message: "Label not found" });
        }

        if (!issue.labels.includes(label._id)) {
            issue.labels.push(label._id);
            await issue.save();
        }

        res.json({ message: "Label assigned successfully", issue });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Remove label from issue
const removeLabel = async (req, res) => {
    try {
        const { issueId, labelId } = req.params;

        const Issue = require("../models/issueModel");

        const issue = await Issue.findById(issueId);
        if (!issue) {
            return res.status(404).json({ message: "Issue not found" });
        }

        issue.labels = issue.labels.filter(
            id => id.toString() !== labelId
        );

        await issue.save();

        res.json({ message: "Label removed successfully", issue });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
    createLabel,
    getLabels,
    deleteLabel,
    assignLabel,
    removeLabel
};
