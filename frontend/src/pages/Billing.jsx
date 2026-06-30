import { useState, useEffect, useCallback } from 'react'
import api from '../api'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import { motion } from 'framer-motion'
import { CurrencyDollarIcon, DocumentTextIcon } from '@heroicons/react/24/outline'

const Billing = () => {
  const [invoices, setInvoices] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [formData, setFormData] = useState({
    orderId: '',
    dueDate: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [invRes, ordersRes] = await Promise.all([
        api.get('/billing'),
        api.get('/orders')
      ])
      setInvoices(invRes.data)
      // Only show orders that don't have invoices yet
      const ordersWithInvoices = invRes.data.map(inv => inv.order?._id)
      const availableOrders = ordersRes.data.filter(
        order => !ordersWithInvoices.includes(order._id) && order.status === 'completed'
      )
      setOrders(availableOrders)
    } catch (error) {
      console.error(error)
      toast.error('Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleGenerateInvoice = async (e) => {
    e.preventDefault()
    try {
      await api.post('/billing', formData)
      toast.success('Invoice generated successfully')
      setShowModal(false)
      setFormData({ orderId: '', dueDate: '' })
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate invoice')
    }
  }

  const handlePayment = async (invoice) => {
    const amount = prompt('Enter payment amount:', invoice.total - invoice.paidAmount)
    if (amount) {
      const paymentAmount = Number(amount)
      if (isNaN(paymentAmount) || paymentAmount <= 0) {
        toast.error('Please enter a valid amount')
        return
      }

      try {
        const newPaidAmount = invoice.paidAmount + paymentAmount
        const status = newPaidAmount >= invoice.total ? 'paid' : 'partial'
        
        await api.put(`/billing/${invoice._id}`, {
          paidAmount: newPaidAmount,
          status
        })
        toast.success('Payment recorded')
        fetchData()
      } catch (error) {
        toast.error('Failed to record payment')
      }
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await api.delete(`/billing/${id}`)
        toast.success('Invoice deleted')
        fetchData()
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete')
      }
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
      case 'partial': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100'
      default: return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
    }
  }

  if (loading) return <Loader />

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold dark:text-white">Billing & Invoices</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          disabled={orders.length === 0}
        >
          Generate Invoice
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Total Invoices</h3>
              <p className="text-3xl font-bold dark:text-white">{invoices.length}</p>
            </div>
            <DocumentTextIcon className="h-8 w-8 text-blue-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Paid</h3>
              <p className="text-3xl font-bold text-green-600">
                {invoices.filter(i => i.status === 'paid').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Pending</h3>
              <p className="text-3xl font-bold text-yellow-600">
                {invoices.filter(i => i.status === 'unpaid' || i.status === 'partial').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Total Revenue</h3>
              <p className="text-3xl font-bold dark:text-white">
                ₹{invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0).toFixed(2)}
              </p>
            </div>
            <CurrencyDollarIcon className="h-8 w-8 text-green-500 opacity-50" />
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Invoice #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Order #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">GST</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Paid</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {invoices.map((invoice) => (
                <tr key={invoice._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">{invoice.invoiceNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">{invoice.order?.orderNumber || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">{invoice.customerName}</td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">₹{invoice.amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">₹{invoice.gst}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-bold dark:text-white">₹{invoice.total}</td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">₹{invoice.paidAmount}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">
                    {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {invoice.status !== 'paid' && (
                        <button
                          onClick={() => handlePayment(invoice)}
                          className="text-green-600 hover:text-green-900 dark:text-green-400"
                          title="Record Payment"
                        >
                          💰
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedInvoice(invoice)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400"
                        title="View Details"
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => handleDelete(invoice._id)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {invoices.length === 0 && (
          <div className="text-center py-12">
            <DocumentTextIcon className="h-12 w-12 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No invoices found</p>
          </div>
        )}
      </div>

      {/* Generate Invoice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold mb-4 dark:text-white">Generate Invoice</h3>
            
            <form onSubmit={handleGenerateInvoice} className="space-y-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Select Order</label>
                <select
                  name="orderId"
                  value={formData.orderId}
                  onChange={handleChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                >
                  <option value="">Choose an order</option>
                  {orders.map(order => (
                    <option key={order._id} value={order._id}>
                      {order.orderNumber} - {order.customerName} (₹{order.totalAmount})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
                >
                  Generate
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-500 text-white p-2 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* View Invoice Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold mb-4 dark:text-white">Invoice Details</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Invoice #:</span>
                <span className="font-medium dark:text-white">{selectedInvoice.invoiceNumber}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Order #:</span>
                <span className="font-medium dark:text-white">{selectedInvoice.order?.orderNumber}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Customer:</span>
                <span className="font-medium dark:text-white">{selectedInvoice.customerName}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                <span className="font-medium dark:text-white">₹{selectedInvoice.amount}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">GST (18%):</span>
                <span className="font-medium dark:text-white">₹{selectedInvoice.gst}</span>
              </div>
              
              <div className="flex justify-between border-t dark:border-gray-700 pt-2">
                <span className="text-gray-800 dark:text-gray-200 font-bold">Total:</span>
                <span className="font-bold text-blue-600">₹{selectedInvoice.total}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Paid:</span>
                <span className="font-medium text-green-600">₹{selectedInvoice.paidAmount}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Balance:</span>
                <span className="font-medium text-red-600">₹{selectedInvoice.total - selectedInvoice.paidAmount}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Status:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedInvoice.status)}`}>
                  {selectedInvoice.status}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Due Date:</span>
                <span className="font-medium dark:text-white">
                  {new Date(selectedInvoice.dueDate).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            <div className="mt-6">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="w-full bg-gray-500 text-white p-2 rounded hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}

export default Billing