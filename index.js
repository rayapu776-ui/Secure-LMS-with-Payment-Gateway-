import 'dotenv/config';
import express from 'express'
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import ExpressMongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';
import cors from "cors"
import connectToDatabase from './databse/db.js'
import healthRoute from './routes/health.routes.js'
import userRoute from "./routes/user.route.js"
import paymentRoute from "./routes/payment.route.js"


const app = express()
const PORT = process.env.PORT || 8000


// Global rate limiting 
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
    message : "Too many requests from this IP, please try later"
})

//Security & core middleware
app.use(helmet())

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

//Logging middleware
if(process.env.NODE_ENV === 'development'){
    app.use(morgan("dev"))
}

app.use("/api" , limiter)

//Body Parser Middleware (must run before sanitization so req.body is sanitized)
app.use(express.json({limit : '10kb'}))
app.use(express.urlencoded({extended : true , limit : "10kb"}))
app.use(cookieParser())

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


//API Routes localhost: 4000/api/v1/user/login
app.use("/health" , healthRoute)
app.use("/api/v1/user", userRoute)
app.use("/api/v1/payment", paymentRoute)



// it should be always at bottom
//404 handler

app.use((req , res)=> {
    res.status(404).json({
        status : "error",
        message : "Route not found"
    })
})

// Global error handler must follow middleware and routes.
app.use((err , req , res , next)=> {
    console.error(err.stack)
    res.status(err.statusCode || err.status || 500).json({
        status : 'error',
        message : err.message || 'Internal server error',
        ...(err.details && {details : err.details}),
        ...(process.env.NODE_ENV === 'development' && {stack : err.stack })
    })
})

const server = app.listen(PORT , () => {
    console.log(`Server is running at ${PORT} in ${process.env.NODE_ENV || 'development'}`)
})

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Stop the other process or change PORT in .env.`)
    } else {
        console.error('Server error:', err.message)
    }
})

connectToDatabase()
