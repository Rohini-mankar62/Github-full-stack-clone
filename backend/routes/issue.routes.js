
const express = require("express");
const issueController = require("../controllers/issueController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeMiddleware = require("../middleware/authorizeMiddleware");

const issueRouter = express.Router();

// Get all issues of a repository
issueRouter.get(
    "/repo/:id/issues",
    issueController.getAllIssues
);

// Create issue (repository owner only)
issueRouter.post(
    "/repo/:id/issues",
    authMiddleware,
    authorizeMiddleware,
    issueController.createIssue
);

// Get a single issue
issueRouter.get(
    "/issues/:id",
    issueController.getIssueById
);

// Update issue (repository owner only)
issueRouter.put(
    "/repo/:repoId/issues/:id",
    authMiddleware,
    authorizeMiddleware,
    issueController.updateIssueById
);

// Delete issue (repository owner only)
issueRouter.delete(
    "/repo/:repoId/issues/:id",
    authMiddleware,
    authorizeMiddleware,
    issueController.deleteIssueById
);

module.exports = issueRouter;
