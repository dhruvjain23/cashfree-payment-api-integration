import {BrowserRouter, Route, Routes} from 'react-router-dom'
import Order from './pages/Order'
import PaymentSuccess from './pages/PaymentSuccess'
import PaymentPage from './pages/PaymentPage'

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Order/>} />
        <Route path='/payment' element={<PaymentPage />} />
        <Route path='/payment-terminal' element={<PaymentSuccess />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
