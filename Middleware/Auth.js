let jwt = require("jsonwebtoken");
const { Blacklist } = require("../Model/model");


function Auth(...roles){
    return async (req,res,next)=>{


        try {
            let token = req.headers.accesstoken?.split(" ")[1];

            if(!token) return res.json({success: false, message:"Token not provided"});

            let black = await Blacklist.findOne({token});

            if(black) return res.json({success:false,
                messege:"Token Blacklisted"});


                let decoded = jwt.verify(token, process.env.JWT_SECRET);

                if(roles.includes(decoded.role)){
                    req.userId = decoded.UserId;
                    next();
                }else{
                    return res.json({success:false, message:"Unauthorized Access"});
                }

        } catch (error) {
            console.log("Access error" , error.message);

            if(error.message === "jwt expired"){

                try {
                    let refreshToken = req.headers.refreshtoken?.split(" ")[1];

                    if(!refreshToken){
                        return res.json({success:false, message: "refresh Token not provided"});
                    }

                    let black = await Blacklist.findOne({token:refreshToken});

                    if(black){
                        return res.json({success:false, message:"refresh token Blacklisted"});
                    }

                    let decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

                    let new_access_token = jwt.sign({UserId: decoded.UserId, role:decoded.role , name:decoded.name, email:decoded.email}, process.env.JWT_SECRET, { expiresIn: '10m' });

                    res.setHeader("accesstoken", new_access_token);
                    req.userId = decoded.UserId;
                    next();

                } catch (error) {
                    return res.json({success:false,message:"both token expired, login again"})
                }




            }
            
        }

    }
}

module.exports = Auth;