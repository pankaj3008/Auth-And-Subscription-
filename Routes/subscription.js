

let express = require("express");
let SubscriptionRouter = express.Router();

let { User } = require("../Model/model");
let Auth = require("../Middleware/Auth");



SubscriptionRouter.post("/subscribe", Auth("user","admin"), async(req,res)=>{

    let {plan} = req.body;

    if(!plan) return res.json({success:false, message:"plan required"});

    if(!["free","premium","pro"].includes(plan)){
        return res.json({success:false, message:"Invalid plan"});
    }

    let expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);

    await User.findByIdAndUpdate(req.userId,{
        subscription:plan,
        subscriptionExpiry:expiry
    });

    res.json({success:true, message:"Subscription activated"});
});



SubscriptionRouter.get("/status", Auth("user","admin"), async(req,res)=>{

    let user = await User.findById(req.userId);

    if(user.subscriptionExpiry && user.subscriptionExpiry < new Date()){
        user.subscription = "free";
        user.subscriptionExpiry = null;
        await user.save();
    }

    res.json({
        success:true,
        plan:user.subscription,
        expiry:user.subscriptionExpiry
    });
});



SubscriptionRouter.patch("/renew", Auth("user","admin"), async(req,res)=>{

    let user = await User.findById(req.userId);

    let expiry = new Date(user.subscriptionExpiry || new Date());
    expiry.setDate(expiry.getDate() + 30);

    user.subscriptionExpiry = expiry;

    await user.save();

    res.json({success:true, message:"Subscription renewed"});
});



SubscriptionRouter.post("/cancel", Auth("user","admin"), async(req,res)=>{

    await User.findByIdAndUpdate(req.userId,{
        subscription:"free",
        subscriptionExpiry:null
    });

    res.json({success:true, message:"Subscription cancelled"});
});


module.exports = SubscriptionRouter;