
const express = require("express");
const commentController = require("../controllers/commentController");
const authMiddleware = require("../middleware/authMiddleware");

const commentRouter = express.Router();

// GET COMMENTS
commentRouter.get(
    "/issues/:issueId/comments",
    commentController.getComments
);

// CREATE COMMENT
commentRouter.post(
    "/issues/:issueId/comments",
    authMiddleware,
    commentController.createComment
);

// EDIT COMMENT
commentRouter.put(
    "/comments/:commentId",
    authMiddleware,
    commentController.updateComment
);

// DELETE COMMENT
commentRouter.delete(
    "/comments/:commentId",
    authMiddleware,
    commentController.deleteComment
);

module.exports = commentRouter;
