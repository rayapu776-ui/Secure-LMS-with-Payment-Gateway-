import express from "express";
import { createUserAccount , authenticateUser , signOutUser , getCurrentUserProfile, updateUserProfile } from "../controllers/user.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js";
import upload from "../utils/multer.js";
import { validateSignUp, validateSignIn, validateProfileUpdate } from "../middleware/validation.middleware.js";

const router = express.Router();


//Auth routes
router.post('/signup' , validateSignUp, createUserAccount)
router.post('/signin' , validateSignIn, authenticateUser)
router.post('/signout' , signOutUser)


// Profile routes 
router.get('/profile' ,isAuthenticated , getCurrentUserProfile )
router.patch('/profile',
    isAuthenticated,
    upload.single("avatar"),
    validateProfileUpdate,
    updateUserProfile
);
export default router;
