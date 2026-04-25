import axios from 'axios'

// 🔥 Detecta automaticamente se está local ou em produção
const API_BASE =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === 'localhost'
    ? '/api'
    : 'https://SEU_BACKEND_AQUI.onrender.com/api')

const api = axios.create({
  baseURL: API_BASE,
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('krownk_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export const productsApi = {
  list: (params) => api.get('/products', { params }),
  get: (idOrSlug) => api.get(`/products/${idOrSlug}`),
  adminList: () => api.get('/products/admin/all'),
  create: (fd) => api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, fd) => api.put(`/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/products/${id}`),
  removeImage: (id, imageUrl) => api.delete(`/products/${id}/image`, { data: { imageUrl } }),
}

export const categoriesApi = {
  list: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  delete: (id) => api.delete(`/categories/${id}`),
}

export const ordersApi = {
  create: (data) => api.post('/orders', data),
  get: (id) => api.get(`/orders/${id}`),
  adminList: (params) => api.get('/orders/admin/all', { params }),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
}

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  changePassword: (data) => api.post('/auth/change-password', data),
}

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
}

export const statsApi = {
  get: () => api.get('/stats'),
}

export default api