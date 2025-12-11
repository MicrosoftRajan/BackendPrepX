import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import UserModel from "./UserModel.js";
import cookieParser from "cookie-parser";

import jwt from "jsonwebtoken";

import util from "util";

const promisify = util.promisify;
const PromisedJWTsign = promisify(jwt.sign);
const PromisedJWTverify = promisify(jwt.verify);

import {
  CreateUser,
  getAllUsers,
  getUser,
  DeleteUser,
} from "./userController.js";
import path from "path";

dotenv.config({ path: "./.env" });

const app = express();

const port = 3001;

app.use(cookieParser());
// Db connect
const db = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASS}@cluster0.qbi2ag4.mongodb.net/?appName=Cluster0`;

mongoose
  .connect(db)
  .then(function () {
    console.log("db is connected");
  })
  .catch((err) => console.log("Error in code", err));

app.use(express.json());



async function login_handler(req, res) {
  try {
    const { email, password } = req.body;
    let user = await UserModel.findOne({ email });
    // check user
    if (!user) {
      res.status(404).json({
        message: "Invalid user name and password",
        status: "failure",
      });
    }

    const userpass = password == user.password;

    if (!userpass) {
      res.status(404).json({
        message: "Invalid user name and password", // Prevent from hacking
        status: "failure",
      });
    }

    // generate jwt token
    // create jwt token
    const authToken = await PromisedJWTsign(
      { id: user["_id"] },
      process.env.SECRET_KEY
    );
    // token -> cookie
    res.cookie("jwt", authToken, {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
    });

    res.status(200).json({
      message: "login successful",
      status: "success",
      user: user,
    });
  } catch (error) {
    res.status(400).json({
      message: "Internal Server Error",
      status: "failure",
    });
  }
}

async function SignupHandler(req, res) {
  try {
    const userobj = req.body;

    if (!userobj.email || !userobj.password) {
      return res.status(201).json({
        message: "require data is missing",
        status: "Failure",
      });
    }
    const user = await UserModel.findOne({ email: userobj.email });

    if (user) {
      res.status(200).json({
        message: "User is already logged in",
        status: "Success",
      });
    }

    const newUser = await UserModel.create(userobj);

    res.status(201).json({
      message: "User signup Successful",
      user: newUser,
      status: "failure",
    });
  } catch (err) {
    res.status(404).json({
      message: "Internal server Error",
      status: "failure",
    });
  }
}



async function protectRoute(req, res, next) {


  try {
    const token = req.cookies.jwt;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized access",
        status: "failure",
      });
    }

    const decryptToken = PromisedJWTverify(token, process.env.SECRET_KEY);
    console.log("Decrypted Token: ", decryptToken);

    next();
  } catch (error) {
    res.status(500).json({
      message: "Internal Server Error",
      status: "failure",
    });
  }
}
async function isAdmin(req, res, next) {
  const id = req.id;
  const user = await UserModel.findById(id);
  if(user.role !== "admin") {
    return res.status(403).json({
      message:"you are not an admin",
      status:"failure"
    })
  } else{
    next();
  }
  
}
async function profile(req, res) {
  try {
    res.status(200).json({
      message: "profile worked",
      status: "success",
    });
  } catch (error) {
    console.log("error", error.message);
    res.status(500).json({
      message: "Internal Server Error",
      status: "failures",
    });
  }
}


async function logout_handler(req, res) {
  try {

    res.clearCookie("jwt", {path:"/"})

    res.status(200).json({
      message:"logout successful",
      status:"success"
    })
  } catch (err) {
    res.status(500).json({
      message:"Internal server Error",
      status:"failure"
    })
  }
}
// app.post("/user", async (req, res) => {
//     try{
//         const UserObject = req.body;

//         const user = await UserModel.create(UserObject);

//         res.status(201).json(user);

//     }catch(err){
//         res.status(200).json({
//             message:"internal Server error",
//             error:err
//         })
//     }
// })
app.post("/login", login_handler);
app.post("/signup", SignupHandler);
app.post("/logout", logout_handler);

app.use(protectRoute);

app.post("/profile", profile);


// User Handler

app.post("/user", CreateUser);
app.get("/user", protectRoute, isAdmin, getAllUsers);
app.get("/user/:id", getUser);
app.delete("/user/:id", protectRoute, DeleteUser);

app.listen(port, () => {
  console.log(`port is listing on ${port}`);
});
