import express from 'express'
import morgan from 'morgan';
import dotenv from "dotenv";
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import ExpressMongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';
import cors from "cors"

dotenv.config();

const app = express()
const PORT = process.env.PORT || 8000


// Global rate limiting 
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
    message : "To many request from this IP , please ty later"
})

//Security middleware
app.use(helmet())
const sanitizeMongoInput = ExpressMongoSanitize()
app.use((req, res, next) => {
    // Express 5 exposes req.query as a getter; the sanitizer expects it to be writable.
    Object.defineProperty(req, "query", {
        value: req.query,
        writable: true,
        configurable: true
    })
    sanitizeMongoInput(req, res, next)
})
app.use(hpp())
app.use("/api" , limiter)


//Logging middleware
if(process.env.NODE_ENV === 'development'){
    app.use(morgan("dev"))
}


//Body Perser Middleware
app.use(express.json({limit : '10kb'}))
app.use(express.urlencoded({extended : true , limit : "10kb"}))
app.use(cookieParser())


//Cors configuration
app.use(cors({
    origin : process.env.CLIENT_URL || "http://localhost:5173",
    credentials : true ,
    methods : [ "GET" , "POST" , "DELETE", "PATCH" ,"HEAD", "OPTIONS" ],
    allowedHeaders : [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "device-remember-token",
        "Access-Control-Allow-Origin",
        "Origin",
        "Accept",
       ]
}))


//API Handler




// it should be always at bottom
//404 handler

app.use((req , res)=> {
    res.status(404).json({
        status : "error",
        messages : "Route not found"
    })
})

// Global error handler must follow middleware and routes.
app.use((err , req , res , next)=> {
    console.error(err.stack)
    res.status(err.status || 500).json({
        status : 'error',
        message : err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && {stack : err.stack })
    })
})

app.listen(PORT , () => {
    console.log(`Server is running at ${PORT} in ${process.env.NODE_ENV}`)
})