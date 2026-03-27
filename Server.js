

let dotenv = require('dotenv');
dotenv.config();

let express = require('express');
const ConnectDB = require('./Config/DBconfig');

const UserRouter = require('./Routes/UserRoute');
const SubscriptionRouter = require('./Routes/subscription');
const ContentRouter = require('./Routes/content');

let App = express();
let Port = process.env.PORT || 5000;

App.use(express.json());

App.get("/test", (req,res)=>{
    res.json({message: "test Route hit"});
});


App.use("/user", UserRouter);
App.use("/subscription", SubscriptionRouter);
App.use("/content", ContentRouter);

App.listen(Port,()=>{
    ConnectDB();
    console.log("Server is running");
});