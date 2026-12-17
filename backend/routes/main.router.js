const express = require('express');
const userRouter = require('./user.router');
const repoRouter = require('./repo.routes');
const issueRouter = require("./issue.routes");
const commentRouter = require("./comment.routes");
const labelRouter = require("./label.routes");
const  mainRouter = express.Router();
const profileRouter = require("./profile.routes");

mainRouter.use(userRouter);
mainRouter.use(repoRouter);
mainRouter.use(issueRouter);
mainRouter.use(commentRouter);
mainRouter.use(labelRouter);
mainRouter.use("/", profileRouter);

  mainRouter.get("/" , (req,res) =>{
       res.send("Welcome!!");
  });
   
  module.exports = mainRouter;
