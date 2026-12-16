import { Plus } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function FoodCard({ item, onDetails }) {
  const { addItem } = useCart()
  return <article className="food-card">
    <button className="food-image" onClick={() => onDetails(item)}><img src={item.image_url} alt={item.name} />{item.is_featured && <span className="badge">Popular</span>}</button>
    <div className="food-content"><button className="food-name" onClick={() => onDetails(item)}>{item.name}</button><p>{item.description}</p><div className="food-bottom"><strong>PKR {item.price.toLocaleString()}</strong><button className="add-button" onClick={() => addItem(item)}><Plus size={17} /> Add</button></div></div>
  </article>
}
