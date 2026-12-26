import { body, query, validationResult } from "express-validator"
import { ApiError } from "./error.middleware.js"

export const validate = (validations) => {
    return async (req , res , next) => {
        await Promise.all(validations.map(validation => validation.run(req)))
        const errors = validationResult(req)
        if(errors.isEmpty()){
            return next()
        }
        const extractedErrors = errors.array().map(err => ({
            field: err.path,
            message: err.msg
        }))
        return next(new ApiError("Validation failed", 400, extractedErrors))
    }
}


export const commonValidations = {
    pagination : [
        query('page')
        .optional()
        .isInt({min : 1})
        .withMessage ('Page must be a positive integer'),
        query('limit')
            .optional()
            .isInt({min : 1 , max : 100})
            .withMessage('Limit must be a between 1 and 100')
    ],
        email : body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email'),
        name : body ('name')
            .trim()
            .isLength({min : 2 , max : 50})
            .withMessage("Please provide a valid name ")
};

export const validateSignUp = validate([
    commonValidations.email,
    commonValidations.name,
    body("password")
        .isLength({ min: 8, max: 128 })
        .withMessage("Password must be between 8 and 128 characters")
])

export const validateSignIn = validate([
    commonValidations.email,
    body("password").notEmpty().withMessage("Password is required")
])

export const validateProfileUpdate = validate([
    body("name").optional().trim().isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
    body("email").optional().isEmail().normalizeEmail().withMessage("Please provide a valid email"),
    body("bio").optional().trim().isLength({ max: 200 }).withMessage("Bio cannot exceed 200 characters")
])