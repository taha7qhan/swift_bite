import { Link, NavLink } from 'react-router-dom'
import { ShoppingBag, Utensils } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function Layout({ children }) {
  const { count } = useCart()
  return <div className="app-shell">
    <header className="navbar">
      <Link to="/" className="logo"><span className="logo-mark"><Utensils size={18} /></span>Swift<span>Bite</span></Link>
      <nav>{[['/', 'Home'], ['/menu', 'Menu'], ['/about', 'About'], ['/contact', 'Contact']].map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>)}</nav>
      <Link to="/cart" className="cart-button" aria-label="Shopping cart"><ShoppingBag size={20} /><b>{count}</b></Link>
    </header>
    <main>{children}</main>
    <footer><div><div className="logo">Swift<span>Bite</span></div><p>Good Food. Fast Delivery.</p></div><div><strong>Opening hours</strong><p>Every day · 11:00 AM – 12:00 AM</p></div><div><strong>Contact</strong><p>hello@swiftbite.pk · +92 300 1234567</p></div></footer>
  </div>
}
