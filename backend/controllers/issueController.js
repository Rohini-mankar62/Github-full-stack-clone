
const mongoose = require("mongoose");
const Issue = require("../models/issueModel");

// CREATE ISSUE
async function createIssue(req, res) {
    const { title, description } = req.body;
    const repository = req.repository;

    try {
        if (!title || !description) {
            return res.status(400).json({
                message: "Title and description are required!"
            });
        }

        const issue = new Issue({
            title,
            description,
            repository: repository._id
        });

        await issue.save();

        repository.issues.push(issue._id);
        await repository.save();

        res.status(201).json({
            message: "Issue created successfully!",
            issue
        });

    } catch (err) {
        console.error("Issue creation error:", err.message);
        res.status(500).json({ message: "Server error!" });
    }
}

// UPDATE ISSUE
async function updateIssueById(req, res) {
    const { issueId: id } = req.params;
    const { title, description, status } = req.body;

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid issue ID!"
            });
        }

        const issue = await Issue.findOne({
            _id: id,
            repository: req.repository._id
        });

        if (!issue) {
            return res.status(404).json({
                message: "Issue not found in this repository!"
            });
        }

        if (title !== undefined) issue.title = title;
        if (description !== undefined) issue.description = description;
        if (status !== undefined) issue.status = status;

        await issue.save();

        res.json({
            message: "Issue updated successfully!",
            issue
        });

    } catch (err) {
        console.error("Issue update error:", err.message);
        res.status(500).json({ message: "Server error!" });
    }
}

// DELETE ISSUE
async function deleteIssueById(req, res) {
  const { issueId: id } = req.params;

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid issue ID!"
            });
        }

        const issue = await Issue.findOneAndDelete({
            _id: id,
            repository: req.repository._id
        });

        if (!issue) {
            return res.status(404).json({
                message: "Issue not found in this repository!"
            });
        }

        await req.repository.updateOne({
            $pull: { issues: issue._id }
        });

        res.json({
            message: "Issue deleted successfully!"
        });

    } catch (err) {
        console.error("Issue deletion error:", err.message);
        res.status(500).json({ message: "Server error!" });
    }
}

// GET ALL ISSUES

// GET ALL ISSUES
async function getAllIssues(req, res) {
    const { id } = req.params;

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid repository ID!"
            });
        }

        const issues = await Issue.find({
            repository: id
        })
        .populate("labels")
        .sort({ _id: -1 });

        res.status(200).json(issues);

    } catch (err) {
        console.error("Issue fetching error:", err.message);
        res.status(500).json({ message: "Server error!" });
    }
}

// GET SINGLE ISSUE
async function getIssueById(req, res) {
    const { id } = req.params;

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid issue ID!"
            });
        }

        const issue = await Issue.findById(id).populate("labels");

        if (!issue) {
            return res.status(404).json({
                message: "Issue not found!"
            });
        }

        res.json(issue);

    } catch (err) {
        console.error("Issue fetching error:", err.message);
        res.status(500).json({ message: "Server error!" });
    }
}


module.exports = {
    createIssue,
    updateIssueById,
    deleteIssueById,
    getAllIssues,
    getIssueById
};
