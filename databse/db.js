import mongoose from "mongoose";



const MAX_RETRIES  = 3
const RETRY_INTERVAL = 5000 // 5 seconds


class DatabseConnection{
    constructor(){
        this.retryCount = 0
        this.isConnected = false

        // configure mongoose settings
        mongoose.set('strictQuery', true)

        mongoose.connection.on('connected', () =>{
            console.log("MONGODB CONNECTED sucessfully")
            this.isConnected = true
        })

        mongoose.connection.on('error', () =>{
            console.log("MONGODB CONNECTON error")
            this.isConnected = false
        })

        mongoose.connection.on('disconnected', () =>{
            console.log("MONGODB DISCONNECTED")
            this.handleDisconnection()
        })

        process.on('SIGTERM', this.handleAppTermination.bind(this))
    }

    async connect() {
        try {
            if(!process.env.MONGO_URL){
                throw new Error("MONGO db URl is not defined in env variables");
            }
    
            const conectionOptions = {
                useNewUrlParser : true,
                useUnifiedTopology : true,
                maxPoolSize : 10,
                serverSelectionTimeoutMS : 5000,
                socketTimeoutMS : 45000 ,
                family : 4 // use IPv4
            };
            if(process.env.NODE_ENV === 'development'){
                mongoose.set('debug', true)
            }
    
            await mongoose.connect(process.env.MONGO_URL , connectionOptions);
            this.retryCount = 0 // reset retry count on sucess
        } catch (error) {
            console.error(error.message)
            await this.handleConnectionError()
        }
    }

    async handleConnectionError(){
        if(this.retryCount< MAX_RETRIES){
            this.retryCount++ ;
            console.log(`Retrying connection.... Attemp ${this.retryCount} of ${MAX_RETRIES}`) 

            await new Promise(resolve => setTimeout(()=> {
                resolve
            }, RETRY_INTERVAL))
            return this.connect()
        }else{
            console.error(`Failed to connect t MONGODb after ${MAX_RETRIES} attempts`)
            process.exit(1)
        }
    }

    async handleDisconnection(){
        if(this.isConnected){
            console.log("Attempting to reconnected to mongodb...")
            this.connect()
        }
    }

    async handleAppTermination (){
        try {
            await mongoose.connection.close()
            console.log("MongoDb connection closed through app termination")
            process.exit(1)
        } catch (error) {
            console.error('Error during diconnection' , error)
            process.exit(1)
        }
    }

    getConnectionStatus(){
        return{
            isConnected : this.isConnected,
            readyState : mongoose.connection.readyState,
            host : mongoose.connection.host,
            neam : mongoose.connection.name
        }
    }
}


// Create a singleton instance

const dbConnection = new DatabseConnection()

export default dbConnection.connect.bind(dbConnection)
export const getDBstatus = dbConnection.getConnectionStatus.bind(dbConnection)
