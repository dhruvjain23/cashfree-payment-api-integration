import axios from 'axios';
import React from 'react'
import { useState } from 'react';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const [error, setError] = useState(true);

    const orderId = searchParams.get('orderId');

    useEffect(()=>{
        if(orderId){
            verifyPayment()
        }
        else{
            console.error('No order Id is found for payment verification')
        }
    },[orderId])

    const verifyPayment = async()=>{
        try {
            const res = await axios.post('http://localhost:5000/api/payment/verify',{orderId})
            const data = res.data
            if(res.status === 200){
                setError(false)
            }
        } catch (error) {
            console.error('Error in verifying payment')
            setError(true)
        }
    }

  return (
    <div>
        {error ? (
            <div>
                <h2>Payment Verification Failed</h2>
            </div>
        ):(
            <div>
                <h2>Payment Successful!</h2>
            </div>
        )}
    </div>
  )
}

export default PaymentSuccess
