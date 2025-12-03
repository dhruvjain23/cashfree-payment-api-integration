import { Cashfree, CFEnvironment } from "cashfree-pg";
import express, { response } from "express";
import { Order } from "../model/order.js";

const router = express.Router();

const CASHFREE_APP_ID = process.env.APP_ID
const CASHFREE_SECRET_KEY = process.env.CF_SECRET_KEY

const cashfree = new Cashfree(
  process.env.NODE_ENV === 'production' ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX,
  CASHFREE_APP_ID,
  CASHFREE_SECRET_KEY
);

const generateOrderId=()=>{
    return 'ORDER_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

router.post('/create-order', async(req,res)=>{
    try {
        const { customerName, email, productName, productId, quantity, productPerUnitPrice, customer_id, totalOrderAmount } = req.body;
        
        if(!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY){
            return res.status(500).json({message:"Cashfree credentials are not set"})
        }
        
        const orderId = generateOrderId();
        const order = new Order({
            customerName,
            email,
            productName,
            productId,
            quantity,
            productPerUnitPrice,
            totalOrderAmount,
            orderId: orderId,
            customerId: customer_id,
        })
        await order.save();

        const cashfreeOrderBody ={
            order_currency:"INR",
            order_amount: totalOrderAmount,
            order_id:orderId,
            customer_details:{
                customer_id: customer_id,
                customer_name: customerName,
                customer_email: email,
                customer_phone: '7905456299'
            },
            order_meta:{
                return_url:`http://localhost:5173/payment-terminal?orderId=${orderId}`,
                notify_url:`http://localhost:5000/api/payment/webhook`,
                payment_methods:'cc,dc,nb,upi'
            }
        }

        const cashfreeResponse = await cashfree.PGCreateOrder(cashfreeOrderBody);
        console.log(`Cashfree Response: `, cashfreeResponse.data)

        if(cashfreeResponse.data.payment_session_id){
            res.status(200).json({
                success:true,
                message:"Order Created Successfully",
                // paymentUrl: cashfreeResponse.data.pa
                paymentSessionId: cashfreeResponse.data.payment_session_id,
                orderId: orderId,
            })
        }else{
            throw new Error('Failed to create order with cashfree')
        }
    } catch (error) {
        console.error('Error in /create-order api')
        console.log(error)
        // if (error.response) {
        //     console.error('Cashfree API Error Response:', {
        //     status: error.response.status,
        //     statusText: error.response.statusText,
        //     data: error.response.data,
        //     headers: error.response.headers
        // });
        // }
        
        res.status(500).json({ 
            message: 'Failed to create booking',
            error: error.message,
            details: error.response?.data || 'No additional details available'
        });
    }
})


router.post('/payment/verify', async(req,res)=>{
    try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    console.log(`Verifying payment for order: ${orderId}`);

    // Get order details from Cashfree using SDK
    const cashfreeResponse = await cashfree.PGFetchOrder(orderId);
    console.log('Cashfree order details:', cashfreeResponse.data);
    
    const orderStatus = cashfreeResponse.data.order_status;
    const paymentDetails = cashfreeResponse.data.payment_details || {};

    // Update booking status in database
    const order = await Order.findOne({ orderId });
    if (order) {
      // Return both verification result and booking data
      res.status(200).json({
        success: true,
        orderStatus: orderStatus,
        paymentDetails: paymentDetails,
        order: {
          id: order.orderId,
          customerName: order.customerName,
          email: order.email,
          paymentStatus: order.paymentStatus,
          orderId: order.orderId,
          amount: order.totalOrderAmount,
          paymentId: order.paymentId,          
        }
      });
    } else {
      console.error(`order not found for orderId: ${orderId}`);
      res.status(404).json({
        success: false,
        message: 'order not found',
        orderStatus: orderStatus
      });
    }

  } catch (error) {
    console.error('Payment verification error:', error);
    
    // Log detailed error information
    if (error.response) {
      console.error('Cashfree API Error Response:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Failed to verify payment',
      error: error.message,
      details: error.response?.data || 'No additional details available'
    });
  }
})


router.post('/payment/webhook', async(req,res)=>{
    try {
        console.log('WebHook Received :', JSON.stringify(req.body, null,2 ))

        const { 
            orderId, 
            orderAmount, 
            orderCurrency, 
            orderStatus, 
            paymentId,
            paymentAmount,
            paymentCurrency,
            paymentStatus,
            paymentMessage,
            paymentTime,
            bankReference,
            authId,
            paymentMethod
        } = req.body

        if(!orderId){
            return res.status(400).json({message:"OrderId is missing in the webhook payload"})
        }
        const order = await Order.findOne({orderId})
        if(order){
            switch(orderStatus){
                case 'PAID':
                order.paymentStatus = 'Completed';
                order.paymentId = paymentId;
                order.paymentMethod = paymentMethod
                console.log(`Payment successful for order ${orderId}`);
                break;
                
                case 'EXPIRED':
                order.paymentStatus = 'Failed';
                console.log(`Payment expired for order ${orderId}`);
                break;
                
                case 'FAILED':
                order.paymentStatus = 'Failed';
                break;
                
                case 'PENDING':
                order.paymentStatus = 'Pending';
                console.log(`Payment pending for order ${orderId}`);
                break;
                
                default:
                console.log(`Unknown payment status for order ${orderId}: ${orderStatus}`);
                booking.status = orderStatus.toLowerCase();
            }

            await order.save();
            console.log(`Booking ${orderId} updated successfully`);

        }
        else{
            console.error(`Booking not found for orderId: ${orderId}`);
        }

        res.status(200).json({message:"Webhook processed successfully"})

    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ 
        message: 'Failed to process webhook',
        error: error.message 
        });
    }
})

export default router