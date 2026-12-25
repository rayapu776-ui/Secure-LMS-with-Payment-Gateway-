import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { kMaxLength } from "buffer";



const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true , ' Name is required'],
        trim : true,
        kMaxLength : [50 , ' Name cannot exceed 50 Charecters']
    },
    email : {
        type : String,
        required : [true , ' Email is required'],
        trim : true,
        unique : true ,
        lowercase : true,
        match : [/^/, 'Please provide a valid Email']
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
            values : ['student' , 'instructor ', 'admin'],
            messages : 'Please select a valid role',
        },
        defualt : 'student'
    },
    avatar : {
        type : String ,
        default : 'default-avatar.png'
    },
    boi : {
        type : String,
        maxLength : [200 , 'Boi connot exceed 200 charecters']
    },
    enrolledCoursea : [{
        course : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'Course'
        },
        enrolledAt : {
            type : Data ,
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
    toJSON : {virtual : true},
    _toObject: { virtual: true },
    get toObject() {
        return this._toObject;
    },
    set toObject(value) {
        this._toObject = value;
    },
})


//Hashing the password
userSchema.pre('save' , async function (next) {
    if(!this.isModified('password')){
        return next();
    }
    this.password =  await bcrypt.hash(this.password , 12)
    next();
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
    return this.lastActive({validateBeforeSave : false})
}

// virtual field for total enrolled courses
userSchema.virtual('totalEnrolledCourses').get(function(){
   return this.enrolledCoursea.length
})

export const User = mongoose.model('User' , userSchema)