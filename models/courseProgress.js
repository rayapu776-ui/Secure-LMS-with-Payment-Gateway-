import mongoose from "mongoose";



const lectureProgressSchema = new mongoose.Schema({
    lecture : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Lecture',
        required : [true ,"Lecture refarence is reuired" ]
    },
    isCompleted : {
        type : Boolean,
        default : false
    },
    watchTime : {
        type : Number,
        default : 0
    },
    lastWatchTime : {
        type : Date ,
        default : Date.now
    }
})
const courseProgressSchema = new mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : [true, 'User refer is required']
    },
    course : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Course",
        required : [true, 'COurse refer is required']
    },
    isCompleted : {
        type : Boolean ,
        default : false
    },
    completionPercentage : {
        type : Number,
        default : 0 ,
        min : 0 ,
        max : 100
    },
    lectureProgress : [lectureProgressSchema],
    lastAccessed : {
        type : Date ,
        default : Date.now
    }
},{
    timestamps : true ,
    toJSON: { virtuals : true},
    toObject : { virtuals : true}
}
);

// Calculate  Course completion
courseProgressSchema.pre('save' , function(){
    const lectureProgress = this.lectureProgress || []
    const totalLectures = lectureProgress.length
    const completedLectures = lectureProgress.filter(lp => lp.isCompleted).length
    this.completionPercentage = totalLectures
        ? Math.round((completedLectures / totalLectures) * 100)
        : 0
    this.isCompleted = totalLectures > 0 && this.completionPercentage === 100
})


// Update last Accessed
courseProgressSchema.methods.updateLastAccessed = function(){
    this.lastAccessed = Date.now()
    return this.save({validateBeforeSave : false})
}

export const CourseProgress = mongoose.model('CourseProgress', courseProgressSchema);
