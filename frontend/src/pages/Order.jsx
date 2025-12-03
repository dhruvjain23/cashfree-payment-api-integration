import React from 'react'
import { useState } from 'react'
import axios from 'axios'
import {load} from '@cashfreepayments/cashfree-js'
import { useNavigate } from 'react-router-dom'

const Order = () => {
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        customerName:'',
        email:'',
        productName:'',
        productId:'',
        quantity:'',
        productPerUnitPrice:'',
    })

    const totalValue = formData.quantity * formData.productPerUnitPrice

    const handleChange =(e)=>{
        const {name, value}= e.target
        setFormData((prevFormData)=>({
            ...prevFormData,
            [name]: value}
        )) 
    }

    const dataToSend = {
        ...formData,
        customer_id: `CUST_${crypto.randomUUID()}`,
        totalOrderAmount: totalValue,
    }

    const handleSubmit = async(e)=>{
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:5000/api/create-order',dataToSend)
            const data = response.data

            if(response.status === 200){
                navigate('/payment',{
                    state:{
                        orderId: data.orderId,
                        paymentSessionId: data.paymentSessionId,
                        bookingData : dataToSend
                    }
                })
            }
            else{
                console.log("Error in creating the order")
            }
        } catch (error) {
            console.error(error)
        }
    }


  return (
    <div className='flex flex-col items-center justify-center'>
        <h3>Order Products</h3>
        <form onSubmit={handleSubmit} className='  max-w-[230px] border border-gray-500 flex flex-col p-4 gap-2'>
            <div>
                <label htmlFor="name">Name</label>
                <input type="text" name='customerName' value={formData.customerName} onChange={handleChange} className=' border border-b-black'/>
            </div>
            <div>
                <label htmlFor="email">Email</label>
                <input type="email" name='email' value={formData.email} onChange={handleChange} className=' border border-b-black'/>
            </div>
            <div>
                <label htmlFor="productName">Product Name</label>
                <input type="text" name='productName' value={formData.productName} onChange={handleChange} className=' border border-b-black'/>
            </div>
            <div>
                <label htmlFor="productid">Product Id</label>
                <input type="text" name='productId' value={formData.productId} onChange={handleChange} className=' border border-b-black'/>
            </div>
            <div>
                <label htmlFor="quantity">Quantity</label>
                <input type="number" name='quantity' value={formData.quantity} onChange={handleChange} className=' border border-b-black'/>
            </div>
            <div>
                <label htmlFor="productppp">Product Per Unit Price</label>
                <input type="number" name='productPerUnitPrice' value={formData.productPerUnitPrice} onChange={handleChange} className=' border border-b-black'/>
            </div>
            <div>
                <label htmlFor="productid">Total Order Price</label>
                <input type="number" name='totalOrderPrice' value={totalValue} readOnly className=' border border-b-black'/>
            </div>
            <button type='submit' className=' bg-blue-500 text-white p-2 mt-2'>Pay Now</button>
        </form>
    </div>
  )
}

export default Order
