import { X, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../context/CartContext'

export default function FoodModal({ item, onClose }) {
  const [quantity, setQuantity] = useState(1)
  const { addItem } = useCart()
  if (!item) return null
  const add = () => { addItem(item, quantity); onClose() }
  return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={event => event.stopPropagation()}><button className="icon-button close" onClick={onClose}><X /></button><img src={item.image_url} alt="" /><div className="modal-body"><span className="eyebrow">{item.category}</span><h2>{item.name}</h2><p>{item.description}</p><div className="modal-actions"><strong>PKR {(item.price * quantity).toLocaleString()}</strong><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={16} /></button><span>{quantity}</span><button onClick={() => setQuantity(quantity + 1)}><Plus size={16} /></button></div><button className="primary-button" onClick={add}>Add to cart</button></div></div></div></div>
}
