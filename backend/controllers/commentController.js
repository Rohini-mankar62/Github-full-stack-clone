
const Comment = require("../models/commentModel");
const Issue = require("../models/issueModel");

// CREATE COMMENT
async function createComment(req, res) {
    try {
        const { content } = req.body;
        const { issueId } = req.params;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty!"
            });
        }

        const issue = await Issue.findById(issueId);

        if (!issue) {
            return res.status(404).json({
                message: "Issue not found!"
            });
        }

        const comment = new Comment({
            issue: issueId,
            user: req.user.id,
            content: content.trim()
        });

        await comment.save();

        res.status(201).json({
            message: "Comment added successfully!",
            comment
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error!" });
    }
}

// GET COMMENTS
async function getComments(req, res) {
    try {
        const { issueId } = req.params;

        const comments = await Comment.find({
            issue: issueId
        }).sort({ createdAt: 1 });

        res.status(200).json(comments);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error!" });
    }
}

// EDIT COMMENT
async function updateComment(req, res) {
    try {
        const { commentId } = req.params;
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty!"
            });
        }

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found!"
            });
        }

        if (String(comment.user) !== String(req.user.id)) {
            return res.status(403).json({
                message: "You cannot edit this comment!"
            });
        }

        comment.content = content.trim();
        await comment.save();

        res.status(200).json({
            message: "Comment updated successfully!",
            comment
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error!" });
    }
}

// DELETE COMMENT
async function deleteComment(req, res) {
    try {
        const { commentId } = req.params;

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found!"
            });
        }

        if (String(comment.user) !== String(req.user.id)) {
            return res.status(403).json({
                message: "You cannot delete this comment!"
            });
        }

        await Comment.findByIdAndDelete(commentId);

        res.status(200).json({
            message: "Comment deleted successfully!"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error!" });
    }
}

module.exports = {
    createComment,
    getComments,
    updateComment,
    deleteComment
};
