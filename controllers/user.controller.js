import { ApiError, catchAsync } from "../middleware/error.middleware.js";
import {User} from "../models/user.model.js"
import { generateToken } from "../utils/generateToken.js"
import { uploadMedia, deleteMediaFromCloudinary } from "../utils/cloudinary.js"

export const  createUserAccount = catchAsync(async(req , res)=> {
    const {name , email , password , role = 'student'} = req.body


    // We will do validation globally
   const normalizedEmail = email.toLowerCase()
   const existingUser = await User.findOne({email : normalizedEmail})

   if(existingUser){
    throw new ApiError('User already exists' , 400)
   }

   const user = await User.create({
    name,
    email : normalizedEmail,
    password,
    role,
   })

   await user.updateLastActive();

   generateToken(res , user , 'Account created successfully')
})

export const authenticateUser = catchAsync(async (req , res)=> {
    const {email , password } = req.body


   const normalizedEmail = email.toLowerCase()
   const user = await User.findOne({email: normalizedEmail}).select('+password')

   if(!user || !(await user.comparePassword(password))){
    throw new ApiError("Invalid email or password", 401)
   }

   await user.updateLastActive()

   generateToken(res , user , `Welcome back ${user.name}`)
})

export const signOutUser = catchAsync(async(req , res)=> {
    res.clearCookie('token', {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production'
    })
    res.status(200).json({
        success : true ,
        message : "Signed out successfully"
    })
})

export const getCurrentUserProfile = catchAsync(async(req ,res)=>{
   const user = await User.findById(req.id)
   .populate({
    path : "enrolledCourses.course",
    select : 'title thumbnail description '
   });

   if(!user){
    throw new ApiError("User not found ", 404)
    }

    res.status(200).json({
        success : true ,
        data : {
            ...user.toJSON(),
            totalEnrolledCourses : user.totalEnrolledCourses,
        }
    })
})



export const updateUserProfile = catchAsync(async(req ,res)=>{
    const {name , email , bio} = req.body
    const updateData = {
        name ,
        email : email?.toLowerCase(),
        bio
    }

    if(req.file){
       const avatarResult = await uploadMedia(req.file.path)
       updateData.avatar = avatarResult.secure_url
       updateData.avatarPublicId = avatarResult.public_id


       // Delete the previous Cloudinary asset
       const user = await User.findById(req.id)
       if(user.avatarPublicId){
        await deleteMediaFromCloudinary(user.avatarPublicId)
       }
    }

    //udate user and get updated doc

    const updatedUser = await User.findByIdAndUpdate(
        req.id ,
        updateData,
        {new : true , runValidators : true}
    )

    if(!updatedUser){
        throw new ApiError("User not found", 404)
    }

    res.status(200).json({
        success : true ,
        message : "Profile updated successfully",
        user : updatedUser
    })
})


export const test = catchAsync(async(req ,res)=>{
    
})