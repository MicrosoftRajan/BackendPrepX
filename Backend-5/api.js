import express from "express"

import cookieParser from "cookie-parser"

import jwt from "jsonwebtoken"

import util from "util"

// ------- callbacks function help to convert async --------

const promisify = util.promisify;

const PromisiedJWTTokensign = promisify(jwt.sign)

const PromisiedJWTTokenverify = promisify(jwt.verify)

// ------- callbacks function help to convert async --------

const app = express()


app.use(cookieParser())



const port = 3001

const Secret_Key = "abrakadabra" // known only by server

// token creations
app.get("/sign", async (req, res) => {
    const authToken = await PromisiedJWTTokensign({"payload": "rajannnn"},Secret_Key, {algorithm:"HS256"})


    res.cookie("jwt", authToken, {
        maxAge: 10000*60*60*24,
        httpOnly: true, // it can only be accessed by the server
    })


    res.status(200).json({
        message:"jwt token has been sent successful"
    })
})

// token verifications

app.get("/verify", async function (req, res) {
    if(req.cookies && req.cookies.jwt){
        const authToken = req.cookies.jwt;
        const UnlockedToken = await PromisiedJWTTokenverify(authToken, Secret_Key)

        res.status(200).json({
            "message":"jwt token verified",
            "unlockedToken":UnlockedToken
        })
    }else{
        res.status(4040).json({
            "message":"jwt token not found"
        })

    }
})



app.listen(port, () => {
    console.log(`port is listing on ${port}`)
})