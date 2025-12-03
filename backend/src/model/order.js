import mongoose from "mongoose";

const orderSchema  = mongoose.Schema({
    customerName:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
    },
    productName:{
        type:String,
        required:true,
        trim:true
    },
    productId:{
        type:String,
        required:true,
        trim:true
    },
    quantity:{
        type:Number,
        required:true,
    },
    productPerUnitPrice:{
        type:Number,
        required:true
    },
    totalOrderAmount:{
        type:Number,
        required:true
    },
    orderId:{
        type:String,
        default:null
    },
    customerId:{
        type:String,
    },
    paymentStatus:{
        type:String,
        enum:['Pending', 'Completed', 'Failed'],
        default:'Pending',
    },
    paymentId:{
        type:String,
        default:null
    },
    paymentMethod:{
        type:String,
        default:null
    }
},
{
    timestamps:true
})

const Order = mongoose.model("Order",orderSchema)

export {Order}