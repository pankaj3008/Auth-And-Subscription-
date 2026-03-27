

let express = require("express");
let ContentRouter = express.Router();

let { Content, User } = require("../Model/model");
let Auth = require("../Middleware/Auth");



ContentRouter.get("/free", async(req,res)=>{

    let data = await Content.find({type:"free"});

    res.json({success:true, data});
});


ContentRouter.get("/premium", Auth("user","admin"), async(req,res)=>{

    let user = await User.findById(req.userId);


    if(user.subscriptionExpiry && user.subscriptionExpiry < new Date()){
        user.subscription = "free";
        user.subscriptionExpiry = null;
        await user.save();
    }

    if(!["premium","pro"].includes(user.subscription)){
    return res.json({success:false, message:"Upgrade to premium"});
}

    let data = await Content.find({type:"premium"});

    res.json({success:true, data});
});


ContentRouter.post("/createContent", Auth("admin"), async(req,res)=>{

    let {title, body, type} = req.body;

    let newContent = new Content({title, body, type});

    await newContent.save();

    res.json({success:true, message:"Content created"});
});



ContentRouter.delete("/deleteContent/:id", Auth("admin"), async(req,res)=>{

    let {id} = req.params;

    await Content.findByIdAndDelete(id);

    res.json({success:true, message:"Content deleted"});
});


module.exports = ContentRouter;