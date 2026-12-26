import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";



const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true , ' Name is required'],
        trim : true,
        maxLength : [50 , ' Name cannot exceed 50 Charecters']
    },
    email : {
        type : String,
        required : [true , ' Email is required'],
        trim : true,
        unique : true ,
        lowercase : true,
        match : [/^\S+@\S+\.\S+$/, 'Please provide a valid Email']
    }, 
    password : {
        type : String,
        required : [true , ' password is required'],
        minLength : [8 , ' Password must be at least 8 Cheracters'],
        select : false ,
        
    },
    role : {
        type : String ,
        enum : {
            values : ['student' , 'instructor', 'admin'],
            message : 'Please select a valid role',
        },
        default : 'student'
    },
    avatar : {
        type : String ,
        default : 'default-avatar.png'
    },
    avatarPublicId : {
        type : String,
        default: null
    },
    bio : {
        type : String,
        maxLength : [200 , 'Bio cannot exceed 200 characters']
    },
    enrolledCourses : [{
        course : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'Course'
        },
        enrolledAt : {
            type : Date ,
            default : Date.now
        }
    }],
    createdCourses : [{
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Course'
    }],
    resetPasswordToken : String,
    resetPasswordExpire : Date,
    lastActive : {
        type : Date,
        default : Date.now
    }
}, {
    timestamps : true ,
    toJSON : {virtuals : true},
    toObject : {virtuals : true}
})


//Hashing the password
userSchema.pre('save' , async function () {
    if(!this.isModified('password')){
        return;
    }
    this.password =  await bcrypt.hash(this.password , 12)
})

// Compare password 
userSchema.methods.comparePassword = async function(enterPassword){
   return await bcrypt.compare(enterPassword , this.password)
}

userSchema.methods.getRestPAsswordToken = function(){
   const resettoken = crypto.randomBytes(20).toString('hex')
  this.resetPasswordToken = crypto
   .createHash('sha256')
   .update(resettoken)
   .digest('hex')
   this.resetPasswordExpire = Date.now() + 10 * 60 * 1000 // 10 mintues
   return resettoken;
}

userSchema.methods.updateLastActive = function(){
    this.lastActive = Date.now()
    return this.save({validateBeforeSave : false})
}

// virtual field for total enrolled courses
userSchema.virtual('totalEnrolledCourses').get(function(){
   return this.enrolledCourses?.length || 0
})

export const User = mongoose.model('User' , userSchema)