let express = require("express");
let bcrypt = require("bcrypt");
var jwt = require('jsonwebtoken');


const { User, Blacklist } = require("../Model/model");

let UserRouter = express.Router();
let saltRounds = 5;

UserRouter.post("/signup", async(req,res)=>{

    let {name,email,password} = req.body;
try {
    
    let myPlaintextPassword = password; 

    let exist = await User.findOne({email});

    if(exist) return res.json({success:false, message:"User already exists with this email"});


    bcrypt.hash(myPlaintextPassword, saltRounds,async function(err, hash) {
    
        if(err) return res.json({success: false, message:err.message});

        let newUser = new User({...req.body,password:hash});

        await newUser.save();

        res.json({success:true, message:"Signup successful"});
});


} catch (error) {
    res.json({success:false, message:error.message});
}

});


UserRouter.post("/login", async(req,res)=>{

    let {email,password} = req.body;
    let myPlaintextPassword = password;
    try {
        let logUser = await User.findOne({email});

        if(!logUser) return res.json({success:false, message:"User not found"});

        let hash = logUser.password;

        bcrypt.compare(myPlaintextPassword, hash, function(err, result) {
            if(err) return res.json({success:false, message:err.message});

            if(!result) return res.json({success:false, message: "Incorrect Password"});

            let accessToken = jwt.sign({UserId:logUser._id, role:logUser.role , name:logUser.name, email:logUser.email}, process.env.JWT_SECRET, { expiresIn: '10m' });

            let refreshToken = jwt.sign({UserId:logUser._id, role:logUser.role , name:logUser.name, email:logUser.email}, process.env.JWT_SECRET, { expiresIn: '7d' });
            

            return res.json({success:true, message:"Login successful" , accessToken, refreshToken});



});
    } catch (error) {
        res.json({success:false, message:error.message});

    }



});


UserRouter.post("/logout", async(req,res)=>{

  let accessToken = req.headers.accesstoken?.split(" ")[1];
    let refreshToken = req.headers.refreshtoken?.split(" ")[1];

    if(accessToken) await Blacklist.create({token: accessToken});
    if(refreshToken) await Blacklist.create({token: refreshToken});

    res.json({success:true, message:"logout successful"});
})





module.exports = UserRouter;



