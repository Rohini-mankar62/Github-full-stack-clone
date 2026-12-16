const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
var ObjectId = require("mongodb").ObjectId;

dotenv.config();

const uri = process.env.MONGODB_URI;

let client;

// MongoDB Connection
async function connectClient() {
    if (!client) {
        client = new MongoClient(uri);
        await client.connect();
        console.log("MongoDB Connected Successfully!");
    }
    return client;
}

// GET ALL USERS

async function getAllUsers(req, res) {
    try {
        await connectClient();

        const db = client.db("githubclone");
        const userCollection = db.collection("users");

        const users = await userCollection.find({}).toArray();

        res.json(users);

    } catch (err) {
        console.error("Error during Fetching:", err.message);

        res.status(500).json({
            message: "Server error!"
        });
    }
}


// SIGNUP
async function signup(req, res) {
    const { username, password, email } = req.body;

    try {
        await connectClient();

        const db = client.db("githubclone");
        const userCollection = db.collection("users");

        const user = await userCollection.findOne({ username });

        if (user) {
            return res.status(400).json({
                message: "User Already Exists!"
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = {
            username,
            password: hashedPassword,
            email,
            repositories: [],
            followedUsers: [],
            starRepo: []
        };

        const result = await userCollection.insertOne(newUser);

        const token = jwt.sign(
            { id: result.insertedId },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "1h" }
        );

        res.status(201).json({
            message: "User Registered Successfully!",
            token,
            userId: result.insertedId
        });

    } catch (err) {
        console.error("Error during signup:", err.message);
        res.status(500).json({
            message: "Server error!"
        });
    }
}

// LOGIN
async function login(req, res) {
    const { email, password } = req.body;

    try {
        await connectClient();

        const db = client.db("githubclone");
        const userCollection = db.collection("users");

        // Find user using email
        const user = await userCollection.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid Credentials!"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid Credentials!"
            });
        }

        // Generate JWT Token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            message: "Login Successful!",
            token,
            userId: user._id
        });

    } catch (err) {
        console.error("Error during login:", err.message);

        res.status(500).json({
            message: "Server error!"
        });
    }
}

// GET USER PROFILE

async function getUserProfile(req, res) {
    try {
        const currentID = req.params.id;

        await connectClient();

        const db = client.db("githubclone");
        const userCollection = db.collection("users");

        const user = await userCollection.findOne({
            _id: new ObjectId(currentID)
        });

        if (!user) {
            return res.status(404).json({
                message: "User Not found!"
            });
        }

        return res.status(200).json({
            message: "Profile Fetched Successfully!",
            user: user
        });

    } catch (err) {
        console.error("Error during Fetching:", err.message);

        return res.status(500).json({
            message: "Server error!"
        });
    }
}

// UPDATE USER PROFILE
async function updateUserProfile  (req, res) {
    const currentID = req.params.id;
    const {email,password} = req.body;
    
    try{
        
        await connectClient();

        const db = client.db("githubclone");
        const userCollection = db.collection("users");
        let updateFields = {email};
        if(password){
            const salt = await bcrypt.hash(password,salt);
            updateFields.password = hashedPassword;

            const result = await userCollection.findOneAndUpdate({
                _id: new ObjectId(currentID),
           },
           { $set :updateFields},
           {returnDocument : "after"}
        );
        if(!result.value){
            return res.status(400).json({message : "User not found!"});
        }
        res.send(result.value);
        }

    }catch (err) {
        console.error("Error during updating:" , err.message);
        res.status(500).send("Server Error!!");
    }


    res.send("Profile Updated!");
}

// DELETE USER PROFILE
async function deleteUserProfile  (req, res)  {
     const currentID = req.params.id;

     try{
         await connectClient();

        const db = client.db("githubclone");
        const userCollection = db.collection("users");

        const result = await userCollection.deleteOne({
               _id: new ObjectId(currentID),
     });

     if(result.deleteCount==0){
        return res.status(404).json({message:"User not Found!!"});
     }
     res.json({message:"User Profile Deleted!"})
    }catch (err) {
         console.error("Error during updating :",err.message);
         res.status(500).send("Server Eror!");

     }
    res.send("Profile Deleted!!");
};

// EXPORT CONTROLLERS
module.exports = {
    signup,
    login,
    getUserProfile,
    getAllUsers,
    updateUserProfile,
    deleteUserProfile
};
