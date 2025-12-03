import dotenv from "dotenv"
import express from "express"
import cors from "cors"
import { Cashfree } from "cashfree-pg";
import { connectDB } from "./src/lib/db.js"
import cashfreeRoutes from "./src/routes/cashfree.routes.js"

const app = express()
dotenv.config()

app.use(cors({
    origin:"http://localhost:5173",
    credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({extended:true}))


app.get('/',(req,res)=>{
    return res.json({"message":"Server is running fine."})
})

app.use('/api', cashfreeRoutes)


app.listen(process.env.PORT, async()=>{
    try {
        await connectDB()
        console.log("Server is running on Port ",process.env.PORT)
    } catch (error) {
        console.error('Error while starting the server', error)
    }
})
