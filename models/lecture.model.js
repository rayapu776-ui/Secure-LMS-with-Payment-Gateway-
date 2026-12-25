import mongoose from "mongoose";


const lectureSchema = new mongoose.Schema({
     title : {
        type : String ,
        required : [ true , ' Lecture title is required'],
        trim : true ,
        maxLength : [100 , 'Lecture title cannot exceed 100 Charecter']
    },
    description : {
        type : String ,
        trim : true ,
        maxLength : [500 , " Description cannot exceed 500 charecters"],
    },
    videoUrl : {
        type : String ,
        required : [true , 'Video URl is require']
    },
    duration : {
        type : Number ,
        default : 0 
    },
    publicId : {
        type : Strign ,
        required : [true , 'Public Id is required for video management']
    },
    isPreview : {
        type : Boolean,
        default : false 
    },
    order : {
        type : Number,
        required : [true , 'Lecture order is required']
    }
},
{
    timestamps : true ,
    toJSON: { virtual : true}, 
    toObject : { virtual : true}
}
)
lectureSchema.pre('save' , function(next){
    if(this.duration){
        this.duration = Math.round(this.duration * 100 )
        // optional thing
    }
    next();
})

export const Lecture = mongoose.model('Lecture' , lectureSchema);
