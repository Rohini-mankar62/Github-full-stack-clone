
const express = require("express");
const labelController = require("../controllers/labelController");
const authMiddleware = require("../middleware/authMiddleware");

const labelRouter = express.Router();

labelRouter.get(
    "/repo/:repoId/labels",
    labelController.getLabels
);

labelRouter.post(
    "/repo/:repoId/labels",
    authMiddleware,
    labelController.createLabel
);

labelRouter.delete(
    "/labels/:labelId",
    authMiddleware,
    labelController.deleteLabel
);
// Assign label to issue
labelRouter.post(
    "/issues/:issueId/labels/:labelId",
    authMiddleware,
    labelController.assignLabel
);

// Remove label from issue
labelRouter.delete(
    "/issues/:issueId/labels/:labelId",
    authMiddleware,
    labelController.removeLabel
);

module.exports = labelRouter;
