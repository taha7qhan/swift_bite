import { CheckCircle2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

export default function Confirmation() {
  const { id } = useParams()
  const order = JSON.parse(localStorage.getItem('swiftbite-last-order') || '{}')
  return <section className="confirmation page-space"><CheckCircle2 size={68} /><span className="eyebrow">Order confirmed</span><h1>Thank you, {order.customer_name || 'friend'}!</h1><p>Your order <strong>#{id}</strong> is being prepared with care.</p><div className="confirmation-card"><div><span>Estimated delivery</span><strong>30–45 minutes</strong></div><div><span>Payment</span><strong>{order.payment_method === 'card' ? 'Card payment' : 'Cash on delivery'}</strong></div><div><span>Total</span><strong>PKR {(order.total || 0).toLocaleString()}</strong></div></div><Link className="primary-button" to="/">Back to homepage</Link></section>
}
