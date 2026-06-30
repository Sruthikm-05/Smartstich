import { io } from 'socket.io-client'

class SocketService {
  constructor() {
    this.socket = null
    this.isConnected = false
    this.listeners = new Map()
    this.mockMode = true // Set to false when real backend is ready
  }

  connect(token) {
    if (this.mockMode) {
      console.log('🎭 Socket running in MOCK mode')
      this.isConnected = true
      this.startMockEvents()
      return
    }

    try {
      this.socket = io('http://localhost:5000', {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      })

      this.socket.on('connect', () => {
        console.log('🔌 Socket connected')
        this.isConnected = true
      })

      this.socket.on('disconnect', () => {
        console.log('🔌 Socket disconnected')
        this.isConnected = false
      })

      this.socket.on('connect_error', (error) => {
        console.log('⚠️ Socket connection error:', error.message)
        this.isConnected = false
      })

    } catch (error) {
      console.log('⚠️ Socket initialization error:', error)
      this.isConnected = false
    }
  }

  // Start mock events for development
  startMockEvents() {
    // Simulate random events every 30 seconds
    setInterval(() => {
      const events = [
        { event: 'new-order', data: { orderNumber: 'ORD-' + Math.floor(Math.random() * 1000), customerName: 'New Customer' } },
        { event: 'order-updated', data: { orderNumber: 'ORD-' + Math.floor(Math.random() * 100), status: 'in-production' } },
        { event: 'inventory-low', data: { itemName: 'Fabric', quantity: 5 } },
      ]
      
      const randomEvent = events[Math.floor(Math.random() * events.length)]
      this.emitMockEvent(randomEvent.event, randomEvent.data)
    }, 30000)
  }

  emitMockEvent(event, data) {
    console.log('🎭 Mock socket event:', event, data)
    const callbacks = this.listeners.get(event) || []
    callbacks.forEach(callback => callback(data))
  }

  disconnect() {
    if (this.mockMode) {
      console.log('🎭 Mock socket disconnected')
      this.isConnected = false
      return
    }

    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
    }
  }

  on(event, callback) {
    if (this.mockMode) {
      if (!this.listeners.has(event)) {
        this.listeners.set(event, [])
      }
      this.listeners.get(event).push(callback)
      return
    }

    if (this.socket) {
      this.socket.on(event, callback)
    }
  }

  off(event, callback) {
    if (this.mockMode) {
      const callbacks = this.listeners.get(event) || []
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
      return
    }

    if (this.socket) {
      this.socket.off(event, callback)
    }
  }

  removeAllListeners(event) {
    if (this.mockMode) {
      if (event) {
        this.listeners.delete(event)
      } else {
        this.listeners.clear()
      }
      return
    }

    if (this.socket) {
      this.socket.removeAllListeners(event)
    }
  }

  emit(event, data) {
    if (this.mockMode) {
      console.log('🎭 Mock socket emit:', event, data)
      return
    }

    if (this.socket) {
      this.socket.emit(event, data)
    }
  }
}

const socketService = new SocketService()
export default socketService