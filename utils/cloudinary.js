import {v2 as cloudinary} from 'cloudinary'
import dotenv from 'dotenv'


dotenv.config({})


//Check and load env variables

cloudinary.config({
    api_key : process.env.API_KEY,
    api_secret : process.env.API_SECRET,
    cloud_name : process.env.CLOUD_NAME
})


export const uploadMedia = async (file) => {
    try {
        await cloudinary.uploader.upload(file , {
            resource_type :"auto"
        })
        return uploadResponse
    } catch (error) {
        console.log("Error is uploading meia to cloudinary")
        console.log(error)
    }
}
export const deleteFromCloudinary = async(publicId)=> {
    try {
        await cloudinary.uploader.destroy(publicId)
    } catch (error) {
        console.log("Failed to delete MEDIA from cloudinary")
        console.log(error)
    }
}
export const deleteVideoFromCloudinary = async(publicId)=> {
    try {
        await cloudinary.uploader.destroy(publicId ,{ resource_type : "video"})
    } catch (error) {
        console.log("Failed to delete MEDIA from cloudinary")
        console.log(error)
    }
};
