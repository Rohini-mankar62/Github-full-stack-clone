
const express = require("express");
const issueController = require("../controllers/issueController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeMiddleware = require("../middleware/authorizeMiddleware");

const issueRouter = express.Router();

// Get all issues
issueRouter.get(
    "/repo/:id/issues",
    issueController.getAllIssues
);

// Create issue
issueRouter.post(
    "/repo/:id/issues",
    authMiddleware,
    authorizeMiddleware,
    issueController.createIssue
);

// Get single issue
issueRouter.get(
    "/issues/:id",
    issueController.getIssueById
);

// Update issue
issueRouter.put(
    "/repo/:repoId/issues/:issueId",
    authMiddleware,
    authorizeMiddleware,
    issueController.updateIssueById
);

// Delete issue
issueRouter.delete(
    "/repo/:repoId/issues/:issueId",
    authMiddleware,
    authorizeMiddleware,
    issueController.deleteIssueById
);

module.exports = issueRouter;
