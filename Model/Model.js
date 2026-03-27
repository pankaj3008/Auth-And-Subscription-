
let mongoose = require("mongoose");


let UserSchema = new mongoose.Schema({
    name:{type:String, required:true},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true},
    role:{type:String, enum:["admin","user"], default:"user"},
    subscription:{type:String, enum:["free", "premium"], default:"free"},
    subscriptionExpiry:{type:Date}

});

let ContentSchema = new mongoose.Schema({
    title:{type:String, required:true},
    body:{type:String, required:true},
    type:{type:String, enum:["free", "premium","pro"] , default:"free"}

});

let BlacklistSchema = new mongoose.Schema({
    token:{type:String, unique:true}
});


let User = mongoose.model("User", UserSchema);
let Content = mongoose.model("Content" , ContentSchema);
let Blacklist = mongoose.model("Blacklist", BlacklistSchema);

module.exports = {User, Content, Blacklist};