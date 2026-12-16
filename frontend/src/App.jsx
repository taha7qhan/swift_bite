import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import { CartProvider } from './context/CartContext'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import Info from './pages/Info'

export default function App() {
  return <CartProvider><Layout><Routes><Route path="/" element={<Home />} /><Route path="/menu" element={<Menu />} /><Route path="/cart" element={<Cart />} /><Route path="/checkout" element={<Checkout />} /><Route path="/confirmation/:id" element={<Confirmation />} /><Route path="/about" element={<Info type="about" />} /><Route path="/contact" element={<Info type="contact" />} /></Routes></Layout></CartProvider>
}
