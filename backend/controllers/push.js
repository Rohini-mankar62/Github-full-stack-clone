
const fs = require("fs").promises;
const path = require("path");

async function pushRepo(params) {
    const awsConfigPath = "../config/aws-config";

    try {
        const { s3, S3_BUCKET } = require(awsConfigPath);

        const repoPath = path.resolve(process.cwd(), ".ourGit");
        const commitsPath = path.join(repoPath, "commits");

        const commitDirs = await fs.readdir(commitsPath);

        for (const commitDir of commitDirs) {
            const commitPath = path.join(commitsPath, commitDir);
            const files = await fs.readdir(commitPath);

            for (const file of files) {
                const filePath = path.join(commitPath, file);
                const fileContent = await fs.readFile(filePath);

                const uploadParams = {
                    Bucket: S3_BUCKET,
                    Key: `commits/${commitDir}/${file}`,
                    Body: fileContent,
                };

                await s3.upload(uploadParams).promise();
            }
        }

        console.log("All commits pushed to S3.");
    } catch (err) {
        console.error("S3 push failed:", err.message);
        throw err;
    }
}

module.exports = { pushRepo };
