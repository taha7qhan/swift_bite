import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api', timeout: 5000 })

export async function fetchMenu() {
  const { data } = await api.get('/menu')
  return data.items ?? data
}

export async function createOrder(order) {
  const { data } = await api.post('/orders', order)
  return data
}

export default api
