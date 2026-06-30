// services/orderService.js
const STORAGE_KEY = 'smartstitch_orders';

class OrderService {
  // Get all orders
  getAllOrders() {
    const orders = localStorage.getItem(STORAGE_KEY);
    return orders ? JSON.parse(orders) : [];
  }

  // Get order by ID
  getOrderById(id) {
    const orders = this.getAllOrders();
    return orders.find(order => order._id === id);
  }

  // Create new order
  createOrder(orderData) {
    const orders = this.getAllOrders();
    
    // Generate a unique ID
    const newOrder = {
      ...orderData,
      _id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: orderData.status || 'pending',
      progress: orderData.progress || 0
    };
    
    orders.push(newOrder);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    
    // Dispatch event to notify other components
    window.dispatchEvent(new Event('ordersUpdated'));
    window.dispatchEvent(new CustomEvent('storage', { key: 'ordersUpdated' }));
    
    return newOrder;
  }

  // Update order
  updateOrder(id, updateData) {
    const orders = this.getAllOrders();
    const index = orders.findIndex(order => order._id === id);
    
    if (index !== -1) {
      orders[index] = {
        ...orders[index],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
      
      // Dispatch event to notify other components
      window.dispatchEvent(new Event('ordersUpdated'));
      window.dispatchEvent(new CustomEvent('storage', { key: 'ordersUpdated' }));
      
      return orders[index];
    }
    
    return null;
  }

  // Delete order
  deleteOrder(id) {
    const orders = this.getAllOrders();
    const filteredOrders = orders.filter(order => order._id !== id);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredOrders));
    
    // Dispatch event to notify other components
    window.dispatchEvent(new Event('ordersUpdated'));
    window.dispatchEvent(new CustomEvent('storage', { key: 'ordersUpdated' }));
    
    return true;
  }

  // Delete multiple orders
  deleteOrders(ids) {
    const orders = this.getAllOrders();
    const filteredOrders = orders.filter(order => !ids.includes(order._id));
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredOrders));
    
    // Dispatch event to notify other components
    window.dispatchEvent(new Event('ordersUpdated'));
    window.dispatchEvent(new CustomEvent('storage', { key: 'ordersUpdated' }));
    
    return true;
  }

  // Update order status
  updateStatus(id, status) {
    return this.updateOrder(id, { status });
  }

  // Update order progress
  updateProgress(id, progress) {
    return this.updateOrder(id, { progress });
  }
}

export default new OrderService();