import mongoose from "mongoose";
import dotenv from "dotenv"

dotenv.config()

export const connectDB = async()=>{
    try {
        const con = await mongoose.connect(process.env.MONGODB_URI,{
            useNewUrlParser: true,
            useUnifiedTopology: true,
        })
        console.log("MongoDb connected succesfully:", con.connection.host)
    } catch (error) {
        console.error('Error while connecting with mongoDB')
        return error
    }
}