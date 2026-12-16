import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const DELIVERY_FEE = 199

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('swiftbite-cart') || '[]'))
  useEffect(() => localStorage.setItem('swiftbite-cart', JSON.stringify(items)), [items])
  const addItem = (item, quantity = 1) => setItems(current => {
    const found = current.find(entry => entry.id === item.id)
    return found ? current.map(entry => entry.id === item.id ? { ...entry, quantity: entry.quantity + quantity } : entry) : [...current, { ...item, quantity }]
  })
  const updateQuantity = (id, quantity) => setItems(current => quantity > 0 ? current.map(item => item.id === id ? { ...item, quantity } : item) : current.filter(item => item.id !== id))
  const removeItem = id => setItems(current => current.filter(item => item.id !== id))
  const clearCart = () => setItems([])
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const value = useMemo(() => ({ items, addItem, updateQuantity, removeItem, clearCart, subtotal, deliveryFee: items.length ? DELIVERY_FEE : 0, total: subtotal + (items.length ? DELIVERY_FEE : 0), count: items.reduce((sum, item) => sum + item.quantity, 0) }), [items, subtotal])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
export const useCart = () => useContext(CartContext)
