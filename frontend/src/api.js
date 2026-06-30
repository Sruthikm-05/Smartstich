import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    console.log(`📡 API Request: ${config.method.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.url}`, response.status)
    return response
  },
  (error) => {
    if (!error.response) {
      console.log('🌐 Network Error - Using mock data')
      // Return mock data for development
      return Promise.resolve({
        data: getMockData(error.config.url)
      })
    }

    if (error.response?.status === 401) {
      console.log('🔑 401 Unauthorized - Token issue')
      // Don't logout, just return mock data for development
      return Promise.resolve({
        data: getMockData(error.config.url)
      })
    }

    if (error.response?.status === 404) {
      console.log('🔍 404 Not Found - Using mock data')
      return Promise.resolve({
        data: getMockData(error.config.url)
      })
    }

    return Promise.reject(error)
  }
)

// Mock data generator
const getMockData = (url) => {
  if (url.includes('/orders')) {
    return [
      { id: 1, orderNumber: 'ORD-001', customerName: 'John Doe', status: 'pending', deadline: '2026-03-20', progress: 30 },
      { id: 2, orderNumber: 'ORD-002', customerName: 'Jane Smith', status: 'in-production', deadline: '2026-03-25', progress: 60 },
      { id: 3, orderNumber: 'ORD-003', customerName: 'Bob Johnson', status: 'completed', deadline: '2026-03-15', progress: 100 },
      { id: 4, orderNumber: 'ORD-004', customerName: 'Alice Brown', status: 'pending', deadline: '2026-03-28', progress: 10 },
    ]
  }
  
  if (url.includes('/workers')) {
    return [
      { id: 1, name: 'Alice Brown', role: 'operator', isAvailable: true, department: 'production' },
      { id: 2, name: 'Charlie Davis', role: 'supervisor', isAvailable: false, department: 'quality' },
      { id: 3, name: 'Eve Wilson', role: 'operator', isAvailable: true, department: 'production' },
      { id: 4, name: 'Frank Miller', role: 'manager', isAvailable: true, department: 'management' },
    ]
  }
  
  if (url.includes('/inventory')) {
    return [
      { id: 1, name: 'Cotton Fabric', quantity: 150, unit: 'meters', reorderLevel: 20 },
      { id: 2, name: 'Polyester Thread', quantity: 50, unit: 'spools', reorderLevel: 10 },
      { id: 3, name: 'Buttons', quantity: 500, unit: 'pieces', reorderLevel: 100 },
      { id: 4, name: 'Zippers', quantity: 30, unit: 'pieces', reorderLevel: 15 },
    ]
  }
  
  if (url.includes('/notifications')) {
    return [
      { id: 1, message: 'New order received', type: 'info', read: false },
      { id: 2, message: 'Low inventory alert: Threads', type: 'warning', read: false },
      { id: 3, message: 'Order ORD-002 completed', type: 'success', read: true },
    ]
  }
  
  return []
}

export default api