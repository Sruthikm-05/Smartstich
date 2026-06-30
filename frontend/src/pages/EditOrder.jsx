import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import Loader from '../components/Loader'

const EditOrder = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    orderNumber: '',
    customerName: '',
    deadline: '',
    status: 'pending',
    items: [{ description: '', quantity: 1, rate: 0 }],
  })

  useEffect(() => {
    fetchOrder()
  }, [id])

  const fetchOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`)
      // Format date for input field (YYYY-MM-DD)
      const formattedDeadline = data.deadline ? data.deadline.split('T')[0] : ''
      
      setFormData({
        orderNumber: data.orderNumber,
        customerName: data.customerName,
        deadline: formattedDeadline,
        status: data.status || 'pending',
        items: data.items && data.items.length > 0 ? data.items : [{ description: '', quantity: 1, rate: 0 }],
      })
    } catch (error) {
      toast.error('Failed to fetch order')
      navigate('/orders')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (index, e) => {
    const { name, value } = e.target
    const newItems = [...formData.items]
    
    // Convert numeric fields to numbers
    if (name === 'quantity' || name === 'rate') {
      newItems[index][name] = Number(value) || 0
    } else {
      newItems[index][name] = value
    }
    
    setFormData(prev => ({ ...prev, items: newItems }))
  }

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, rate: 0 }],
    }))
  }

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      setFormData(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }))
    } else {
      toast.error('Order must have at least one item')
    }
  }

  const validateForm = () => {
    if (!formData.orderNumber.trim()) {
      toast.error('Order number is required')
      return false
    }
    if (!formData.customerName.trim()) {
      toast.error('Customer name is required')
      return false
    }
    
    for (const item of formData.items) {
      if (!item.description.trim()) {
        toast.error('All items must have a description')
        return false
      }
      if (item.quantity < 1) {
        toast.error('Quantity must be at least 1')
        return false
      }
      if (item.rate < 0) {
        toast.error('Rate cannot be negative')
        return false
      }
    }
    
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    // Calculate total amount from items
    const total = formData.items.reduce(
      (sum, item) => sum + (item.quantity * item.rate),
      0
    )

    const orderData = {
      ...formData,
      totalAmount: total
    }

    setSubmitting(true)
    try {
      await api.put(`/orders/${id}`, orderData)
      toast.success('Order updated successfully')
      navigate('/orders')
    } catch (error) {
      console.error('Update error:', error)
      toast.error(error.response?.data?.message || 'Failed to update order')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loader />

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <h1 className="text-3xl font-bold mb-6 dark:text-white">Edit Order #{formData.orderNumber}</h1>
      
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md max-w-2xl">
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">Order Number</label>
          <input
            type="text"
            name="orderNumber"
            value={formData.orderNumber}
            onChange={handleChange}
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">Customer Name</label>
          <input
            type="text"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">Deadline</label>
          <input
            type="date"
            name="deadline"
            value={formData.deadline}
            onChange={handleChange}
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="pending">Pending</option>
            <option value="in-production">In Production</option>
            <option value="completed">Completed</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>

        <h2 className="text-xl font-semibold mb-4 dark:text-white">Order Items</h2>
        
        {formData.items.map((item, index) => (
          <div key={index} className="border dark:border-gray-700 p-4 mb-4 rounded relative">
            <button
              type="button"
              onClick={() => removeItem(index)}
              className="absolute top-2 right-2 text-red-600 hover:text-red-800 dark:text-red-400"
              disabled={formData.items.length === 1}
            >
              ✕
            </button>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Description</label>
                <input
                  type="text"
                  name="description"
                  value={item.description}
                  onChange={(e) => handleItemChange(index, e)}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, e)}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Rate (₹)</label>
                <input
                  type="number"
                  name="rate"
                  value={item.rate}
                  onChange={(e) => handleItemChange(index, e)}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addItem}
          className="mb-4 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-4 py-2 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
        >
          + Add Item
        </button>

        <div className="flex gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting}
            className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Updating...' : 'Update Order'}
          </motion.button>
          
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="flex-1 bg-gray-500 text-white p-2 rounded hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  )
}

export default EditOrder