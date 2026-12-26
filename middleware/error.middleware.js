export class ApiError extends Error{
    constructor(message , statusCode, details){
        super(message);
        this.statusCode = statusCode
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.details = details
        this.isOperational = true
        Error.captureStackTrace(this , this.constructor);
    }
}

export const catchAsync = (fn) => {
    return (req , res , next ) => {
        fn (req , res , next ).catch(next)
    }
}

// Handle JWT error

export const handleJWTError = () => {
    new ApiError('Invalid token, Please log in  ' ,401)
}

