// Updated AddOrder component with proper storage and navigation
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  PlusIcon, 
  CalendarIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyRupeeIcon,
  ClockIcon,
  DocumentTextIcon,
  XMarkIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'
import Background from '../components/Background'
import orderService from '../services/orderService'

const AddOrder = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [createdOrder, setCreatedOrder] = useState(null)
  
  // Form Data
  const [formData, setFormData] = useState({
    // Customer Information
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    
    // Order Details
    orderNumber: `ORD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
    deadline: '',
    priority: 'medium',
    notes: '',
    
    // Items
    items: [
      { 
        id: Date.now(), 
        product: '', 
        quantity: 1, 
        price: 0,
        size: '',
        color: '',
        notes: ''
      }
    ],
    
    // Payment
    advance: 0,
    paymentMethod: 'cash'
  })

  // Calculate totals
  const subtotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
  const totalAmount = subtotal
  const balance = totalAmount - (formData.advance || 0)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items]
    updatedItems[index] = { 
      ...updatedItems[index], 
      [field]: field === 'quantity' || field === 'price' ? Number(value) || 0 : value 
    }
    setFormData(prev => ({ ...prev, items: updatedItems }))
  }

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        { 
          id: Date.now(), 
          product: '', 
          quantity: 1, 
          price: 0,
          size: '',
          color: '',
          notes: ''
        }
      ]
    }))
  }

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      setFormData(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }))
    } else {
      toast.error('At least one item is required')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.customerName.trim()) {
      toast.error('Customer name is required')
      return
    }

    if (formData.items.some(item => !item.product.trim())) {
      toast.error('All items must have a product name')
      return
    }

    if (formData.items.some(item => item.quantity <= 0)) {
      toast.error('Quantity must be greater than 0')
      return
    }

    try {
      setLoading(true)
      
      // Prepare order data
      const orderData = {
        ...formData,
        totalAmount,
        status: 'pending',
        progress: 0
      }

      // Use order service to create order
      const newOrder = orderService.createOrder(orderData)
      
      if (newOrder) {
        setCreatedOrder(newOrder)
        toast.success('Order created successfully!')
        setSuccess(true)
        
        // Force refresh on orders page by navigating with state
        setTimeout(() => {
          navigate('/orders', { state: { refresh: true, newOrderId: newOrder._id } })
        }, 2000)
      } else {
        throw new Error('Failed to create order')
      }

    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Failed to create order')
    } finally {
      setLoading(false)
    }
  }

  const nextStep = () => {
    if (currentStep === 1 && !formData.customerName) {
      toast.error('Please enter customer name')
      return
    }
    setCurrentStep(prev => Math.min(prev + 1, 3))
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  if (success) {
    return (
      <Background>
        <div className="min-h-screen flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-md w-full text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircleIcon className="h-12 w-12 text-green-600 dark:text-green-400" />
            </motion.div>
            
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              Order Created Successfully!
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Order #{formData.orderNumber} has been created
            </p>
            
            <div className="space-y-2 text-left bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-semibold">Customer:</span> {formData.customerName}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-semibold">Total Amount:</span> ₹{totalAmount.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-semibold">Items:</span> {formData.items.length}
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/orders')}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                View Orders
              </button>
              <button
                onClick={() => {
                  setSuccess(false)
                  setCurrentStep(1)
                  // Reset form for new order
                  setFormData({
                    customerName: '',
                    customerEmail: '',
                    customerPhone: '',
                    customerAddress: '',
                    orderNumber: `ORD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
                    deadline: '',
                    priority: 'medium',
                    notes: '',
                    items: [{ id: Date.now(), product: '', quantity: 1, price: 0, size: '', color: '', notes: '' }],
                    advance: 0,
                    paymentMethod: 'cash'
                  })
                }}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                Create Another Order
              </button>
            </div>
          </motion.div>
        </div>
      </Background>
    )
  }

  return (
    <Background>
      <div className="min-h-screen flex items-center justify-center p-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-4xl"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2"
            >
              Create New Order
            </motion.h1>
            <p className="text-gray-600 dark:text-gray-400">
              Fill in the details below to create a new order
            </p>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold
                      ${currentStep >= step 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                      }`}
                  >
                    {step}
                  </motion.div>
                  {step < 3 && (
                    <div className={`w-16 h-1 mx-2 rounded
                      ${currentStep > step 
                        ? 'bg-blue-600' 
                        : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center mt-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="w-24 text-center">Customer</span>
              <span className="w-24 text-center">Items</span>
              <span className="w-24 text-center">Payment</span>
            </div>
          </div>

          {/* Main Form */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit}>
              {/* Step 1: Customer Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                    <UserIcon className="h-6 w-6 text-blue-600" />
                    Customer Information
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Customer Name */}
                    <div className="md:col-span-2">
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Customer Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="text"
                          name="customerName"
                          value={formData.customerName}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Enter customer full name"
                          required
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Email Address
                      </label>
                      <div className="relative">
                        <EnvelopeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="email"
                          name="customerEmail"
                          value={formData.customerEmail}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="customer@example.com"
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Phone Number
                      </label>
                      <div className="relative">
                        <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="tel"
                          name="customerPhone"
                          value={formData.customerPhone}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="+91 98765 43210"
                        />
                      </div>
                    </div>

                    {/* Address */}
                    <div className="md:col-span-2">
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Delivery Address
                      </label>
                      <div className="relative">
                        <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <textarea
                          name="customerAddress"
                          value={formData.customerAddress}
                          onChange={handleChange}
                          rows="3"
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Enter delivery address"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Order Items */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                      <DocumentTextIcon className="h-6 w-6 text-blue-600" />
                      Order Items
                    </h2>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={addItem}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-md"
                    >
                      <PlusIcon className="h-5 w-5" />
                      Add Item
                    </motion.button>
                  </div>

                  {/* Items List */}
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    <AnimatePresence>
                      {formData.items.map((item, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl relative"
                        >
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="absolute top-2 right-2 text-red-500 hover:text-red-700 dark:text-red-400 p-1"
                          >
                            <XMarkIcon className="h-5 w-5" />
                          </button>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="lg:col-span-2">
                              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Product Name *
                              </label>
                              <input
                                type="text"
                                value={item.product}
                                onChange={(e) => handleItemChange(index, 'product', e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                placeholder="Enter product name"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Quantity *
                              </label>
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                min="1"
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Price (₹) *
                              </label>
                              <input
                                type="number"
                                value={item.price}
                                onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                                min="0"
                                step="0.01"
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Size
                              </label>
                              <input
                                type="text"
                                value={item.size}
                                onChange={(e) => handleItemChange(index, 'size', e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                placeholder="e.g., M, L, XL"
                              />
                            </div>

                            <div>
                              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Color
                              </label>
                              <input
                                type="text"
                                value={item.color}
                                onChange={(e) => handleItemChange(index, 'color', e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                placeholder="e.g., Red, Blue"
                              />
                            </div>

                            <div className="lg:col-span-2">
                              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Item Notes
                              </label>
                              <input
                                type="text"
                                value={item.notes}
                                onChange={(e) => handleItemChange(index, 'notes', e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                placeholder="Any specific requirements"
                              />
                            </div>

                            <div className="flex items-center justify-end">
                              <span className="text-sm font-semibold text-gray-800 dark:text-white">
                                Subtotal: ₹{(item.quantity * item.price).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Order Summary */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-800 dark:text-white">Total Items:</span>
                      <span className="text-gray-800 dark:text-white">{formData.items.length}</span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="font-semibold text-gray-800 dark:text-white">Subtotal:</span>
                      <span className="text-xl font-bold text-blue-600">₹{subtotal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Order Details & Payment */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                    <CurrencyRupeeIcon className="h-6 w-6 text-blue-600" />
                    Order Details & Payment
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Order Number */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Order Number
                      </label>
                      <input
                        type="text"
                        name="orderNumber"
                        value={formData.orderNumber}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-600 dark:text-white"
                        readOnly
                      />
                    </div>

                    {/* Deadline */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Deadline
                      </label>
                      <div className="relative">
                        <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="date"
                          name="deadline"
                          value={formData.deadline}
                          onChange={handleChange}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Priority */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Priority
                      </label>
                      <div className="relative">
                        <ClockIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <select
                          name="priority"
                          value={formData.priority}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>
                    </div>

                    {/* Advance Payment */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Advance Payment (₹)
                      </label>
                      <div className="relative">
                        <CurrencyRupeeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="number"
                          name="advance"
                          value={formData.advance}
                          onChange={handleChange}
                          min="0"
                          max={totalAmount}
                          step="0.01"
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Payment Method */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Payment Method
                      </label>
                      <select
                        name="paymentMethod"
                        value={formData.paymentMethod}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      >
                        <option value="cash">Cash</option>
                        <option value="card">Credit/Debit Card</option>
                        <option value="upi">UPI</option>
                        <option value="bank">Bank Transfer</option>
                      </select>
                    </div>

                    {/* Notes */}
                    <div className="md:col-span-2">
                      <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
                        Order Notes
                      </label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows="3"
                        className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Any special instructions or notes for this order"
                      />
                    </div>
                  </div>

                  {/* Final Summary */}
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-xl">
                    <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span className="font-semibold">₹{subtotal.toLocaleString()}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span>Advance Paid:</span>
                        <span className="font-semibold">₹{formData.advance.toLocaleString()}</span>
                      </div>
                      
                      <div className="border-t border-white/20 my-2 pt-2">
                        <div className="flex justify-between text-lg">
                          <span>Balance Due:</span>
                          <span className="font-bold">₹{balance.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between text-sm opacity-90">
                        <span>Total Items:</span>
                        <span>{formData.items.length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t dark:border-gray-700">
                {currentStep > 1 && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={prevStep}
                    className="px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition shadow-md"
                  >
                    Previous
                  </motion.button>
                )}
                
                <div className="flex-1" />
                
                {currentStep < 3 ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={nextStep}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition shadow-md"
                  >
                    Next Step
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Order'
                    )}
                  </motion.button>
                )}
              </div>
            </form>
          </motion.div>

          {/* Quick Tips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400"
          >
            <p>✨ All fields marked with <span className="text-red-500">*</span> are required</p>
          </motion.div>
        </motion.div>
      </div>
    </Background>
  )
}

export default AddOrder