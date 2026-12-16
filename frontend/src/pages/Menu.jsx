import { Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import FoodCard from '../components/FoodCard'
import FoodModal from '../components/FoodModal'
import { categories, fallbackMenu } from '../data/menu'
import { fetchMenu } from '../services/api'

export default function Menu() {
  const [menu, setMenu] = useState(fallbackMenu)
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('default')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { fetchMenu().then(setMenu).catch(() => setError('Showing our sample menu while the kitchen API is offline.')) }, [])
  const filtered = useMemo(() => menu.filter(item => (category === 'All' || item.category === category) && item.name.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0), [menu, category, query, sort])
  return <section className="section menu-page"><div className="page-intro"><span className="eyebrow">Our menu</span><h1>Something for<br /><em>every craving.</em></h1><p>Carefully prepared favorites, from our kitchen to your table.</p></div>{error && <div className="notice">{error}</div>}<div className="menu-toolbar"><div className="search"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search dishes..." /></div><div className="sort"><SlidersHorizontal size={17} /><select value={sort} onChange={event => setSort(event.target.value)}><option value="default">Sort by</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div></div><div className="category-list">{categories.map(item => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="food-grid">{filtered.map(item => <FoodCard key={item.id} item={item} onDetails={setSelected} />)}</div>{!filtered.length && <div className="empty"><h3>No dishes found</h3><p>Try a different search or category.</p></div>}<FoodModal item={selected} onClose={() => setSelected(null)} /></section>
}
