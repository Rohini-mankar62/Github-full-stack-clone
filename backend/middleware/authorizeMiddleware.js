
const Repository = require("../models/repoModel");

const authorizeMiddleware = async (req, res, next) => {
    try {
        const repositoryId = req.params.repoId || req.params.id;

        const repository = await Repository.findById(repositoryId);

        if (!repository) {
            return res.status(404).json({
                message: "Repository not found!"
            });
        }

        if (repository.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to manage this repository."
            });
        }

        req.repository = repository;
        next();

    } catch (error) {
        console.error("Authorization error:", error.message);

        res.status(500).json({
            message: "Server error!"
        });
    }
};

module.exports = authorizeMiddleware;
