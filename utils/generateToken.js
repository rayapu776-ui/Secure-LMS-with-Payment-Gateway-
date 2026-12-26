import jwt from "jsonwebtoken";

export const generateToken = (res , user , message) => {
    if (!process.env.SECRET_KEY) {
        throw new Error("SECRET_KEY is not defined in environment variables")
    }

    const token = jwt.sign({userId : user._id} , process.env.SECRET_KEY , {
        expiresIn : "1d"
    });

    return res
    .status(200)
    .cookie("token", token , {
        httpOnly : true ,
        sameSite : "strict",
        secure: process.env.NODE_ENV === "production",
        maxAge : 24 * 60 * 60 * 1000 // 1 day
    }).json({
        success : true ,
        message ,
        user ,
        token
    })
}