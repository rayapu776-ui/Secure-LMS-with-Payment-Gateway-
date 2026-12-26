import mongoose from "mongoose";



const MAX_RETRIES  = 3
const RETRY_INTERVAL = 5000 // 5 seconds


class DatabseConnection{
    constructor(){
        this.retryCount = 0
        this.isConnected = false
        this.isConnecting = false
        this.isShuttingDown = false

        // configure mongoose settings
        mongoose.set('strictQuery', true)

        mongoose.connection.on('connected', () =>{
            console.log("MONGODB CONNECTED successfully")
            this.isConnected = true
        })

        mongoose.connection.on('error', (error) =>{
            console.error("MONGODB CONNECTION error:", error.message)
            this.isConnected = false
        })

        mongoose.connection.on('disconnected', () =>{
            const wasConnected = this.isConnected
            this.isConnected = false
            console.log("MONGODB DISCONNECTED")
            if(wasConnected && !this.isShuttingDown){
                this.handleDisconnection()
            }
        })

        const handleTermination = this.handleAppTermination.bind(this)
        process.on('SIGTERM', handleTermination)
        process.on('SIGINT', handleTermination)
    }

    async connect() {
        if(this.isShuttingDown || this.isConnecting){
            return false
        }

        if(!process.env.MONGO_URL){
            console.error("MONGO_URL is not defined in environment variables. Server will run without a database connection.")
            return false
        }

        this.isConnecting = true
        try {
            const connectionOptions = {
                maxPoolSize : 10,
                serverSelectionTimeoutMS : 5000,
                socketTimeoutMS : 45000 ,
                family : 4 // use IPv4
            };
            if(process.env.NODE_ENV === 'development'){
                mongoose.set('debug', true)
            }
    
            await mongoose.connect(process.env.MONGO_URL , connectionOptions);
            this.retryCount = 0 // reset retry count on success
            this.isConnecting = false
            return true
        } catch (error) {
            this.isConnecting = false
            console.error("MongoDB connection failed:", error.message)
            return await this.handleConnectionError()
        }
    }

    async handleConnectionError(){
        if(this.isShuttingDown){
            return false
        }

        if(this.retryCount < MAX_RETRIES){
            this.retryCount++ ;
            console.log(`Retrying connection... Attempt ${this.retryCount} of ${MAX_RETRIES}`) 

            await new Promise(resolve => setTimeout(resolve, RETRY_INTERVAL))
            if(this.isShuttingDown){
                return false
            }
            return this.connect()
        }else{
            console.error(`Failed to connect to MongoDB after ${MAX_RETRIES} attempts. Server will keep running in degraded mode. Please check MONGO_URL in .env.`)
            this.retryCount = 0
            return false
        }
    }

    async handleDisconnection(){
        if(!this.isShuttingDown && !this.isConnecting){
            console.log("Attempting to reconnect to MongoDB...")
            await this.connect()
        }
    }

    async handleAppTermination (){
        this.isShuttingDown = true
        try {
            await mongoose.connection.close()
            console.log("MongoDB connection closed through app termination")
            process.exit(0)
        } catch (error) {
            console.error('Error during disconnection:', error)
            process.exit(1)
        }
    }

    getConnectionStatus(){
        return{
            isConnected : this.isConnected,
            readyState : mongoose.connection.readyState,
            host : mongoose.connection.host,
            name : mongoose.connection.name
        }
    }
}


// Create a singleton instance

const dbConnection = new DatabseConnection()

export default dbConnection.connect.bind(dbConnection)
export const getDBStatus = dbConnection.getConnectionStatus.bind(dbConnection)
