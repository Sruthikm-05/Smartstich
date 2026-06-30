import { useEffect, useState, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import Loader from '../components/Loader'
import QRCode from 'react-qr-code'
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  ArrowDownTrayIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  QrCodeIcon,
  ClockIcon,
  CheckCircleIcon,
  TruckIcon,
  XCircleIcon,
  EyeIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import { motion, AnimatePresence } from 'framer-motion'
import * as XLSX from 'xlsx'
import toast from 'react-hot-toast'
import { debounce } from 'lodash'

// QR Code Modal Component
const OrderQRCode = ({ orderId, orderNumber, onClose }) => {
  const orderUrl = `${window.location.origin}/orders/${orderId}`

  const downloadQR = () => {
    const canvas = document.getElementById('qr-canvas')
    if (canvas) {
      const pngUrl = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.href = pngUrl
      downloadLink.download = `order-${orderNumber}.png`
      downloadLink.click()
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xl max-w-md w-full"
      >
        <h3 className="text-xl font-bold mb-4 dark:text-white">Order #{orderNumber}</h3>
        
        <div className="flex justify-center mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <QRCode 
            id="qr-canvas"
            value={orderUrl}
            size={200}
            level="H"
            includeMargin={true}
          />
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4 break-all">
          {orderUrl}
        </p>
        
        <div className="flex gap-2">
          <button
            onClick={downloadQR}
            className="flex-1 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
            Download QR
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-500 text-white p-2 rounded-lg hover:bg-gray-600 transition"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  )
}

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [filteredOrders, setFilteredOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedOrders, setSelectedOrders] = useState([])
  const [showQRModal, setShowQRModal] = useState(null)
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' })
  const [showFilters, setShowFilters] = useState(false)
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [viewMode, setViewMode] = useState('table')

  // Statistics - Calculated from real orders only
  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      inProduction: orders.filter(o => o.status === 'in-production').length,
      completed: orders.filter(o => o.status === 'completed').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      totalValue: orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
    }
  }, [orders])

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((term) => {
      filterOrders(term, statusFilter, dateFilter, dateRange)
    }, 300),
    [statusFilter, dateFilter, dateRange]
  )

  // Fetch orders function - ONLY from API, no mock data
  const fetchOrders = async () => {
    try {
      setRefreshing(true)
      setLoading(true)
      
      // Only fetch from API - no mock data
      const { data } = await api.get('/orders')
      
      // Sort by createdAt (newest first)
      const sortedOrders = data.sort((a, b) => {
        const dateA = new Date(a.createdAt)
        const dateB = new Date(b.createdAt)
        return dateB - dateA
      })
      
      setOrders(sortedOrders)
      setFilteredOrders(sortedOrders)
      
      if (sortedOrders.length === 0) {
        toast.info('No orders found. Create your first order!', {
          duration: 3000
        })
      }
      
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      
      if (error.response?.status === 401) {
        toast.error('Please login to view orders')
      } else if (error.response?.status === 404) {
        toast.error('Orders endpoint not found. Please check backend server.')
      } else {
        toast.error(error.response?.data?.message || 'Failed to load orders')
      }
      
      setOrders([])
      setFilteredOrders([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Manual refresh handler
  const handleRefresh = () => {
    fetchOrders()
    toast.success('Refreshing orders...', { duration: 1000 })
  }

  useEffect(() => {
    fetchOrders()
    
    // Listen for storage changes (when new order is added in another tab)
    const handleStorageChange = (e) => {
      if (e.key === 'ordersUpdated') {
        fetchOrders()
      }
    }
    
    // Listen for custom event (same tab updates)
    const handleCustomUpdate = () => {
      fetchOrders()
    }
    
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('ordersUpdated', handleCustomUpdate)
    
    return () => {
      debouncedSearch.cancel()
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('ordersUpdated', handleCustomUpdate)
    }
  }, [])

  useEffect(() => {
    debouncedSearch(searchTerm)
  }, [searchTerm, debouncedSearch])

  useEffect(() => {
    filterOrders(searchTerm, statusFilter, dateFilter, dateRange)
  }, [orders, statusFilter, dateFilter, dateRange])

  const filterOrders = (search = searchTerm, status = statusFilter, date = dateFilter, range = dateRange) => {
    let filtered = [...orders]

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(order => 
        order.orderNumber?.toLowerCase().includes(searchLower) ||
        order.customerName?.toLowerCase().includes(searchLower) ||
        order.items?.some(item => item.product?.toLowerCase().includes(searchLower))
      )
    }

    // Status filter
    if (status !== 'all') {
      filtered = filtered.filter(order => order.status === status)
    }

    // Date range filter
    if (range.start && range.end) {
      const start = new Date(range.start)
      const end = new Date(range.end)
      end.setHours(23, 59, 59)
      
      filtered = filtered.filter(order => {
        const orderDate = order.createdAt ? new Date(order.createdAt) : null
        return orderDate && orderDate >= start && orderDate <= end
      })
    } else if (date) {
      const filterDate = new Date(date).toDateString()
      filtered = filtered.filter(order => {
        const orderDate = order.createdAt ? new Date(order.createdAt).toDateString() : ''
        return orderDate === filterDate
      })
    }

    // Sort orders
    filtered.sort((a, b) => {
      let aVal = a[sortConfig.key]
      let bVal = b[sortConfig.key]
      
      if (sortConfig.key === 'items') {
        aVal = a.items?.length || 0
        bVal = b.items?.length || 0
      }
      
      if (sortConfig.key === 'createdAt' || sortConfig.key === 'deadline') {
        aVal = aVal ? new Date(aVal).getTime() : 0
        bVal = bVal ? new Date(bVal).getTime() : 0
      }
      
      if (sortConfig.direction === 'asc') {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })

    setFilteredOrders(filtered)
  }

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    })
  }

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedOrders(filteredOrders.map(order => order._id))
    } else {
      setSelectedOrders([])
    }
  }

  const handleSelectOrder = (orderId) => {
    setSelectedOrders(prev => {
      if (prev.includes(orderId)) {
        return prev.filter(id => id !== orderId)
      } else {
        return [...prev, orderId]
      }
    })
  }

  const handleBulkStatusUpdate = async (newStatus) => {
    if (selectedOrders.length === 0) {
      toast.error('No orders selected')
      return
    }

    try {
      // Update each order via API
      const updatePromises = selectedOrders.map(orderId => 
        api.put(`/orders/${orderId}`, { status: newStatus })
      )
      
      await Promise.all(updatePromises)
      
      // Refresh orders
      await fetchOrders()
      
      toast.success(`Updated ${selectedOrders.length} orders`)
      setSelectedOrders([])
      
    } catch (error) {
      console.error('Failed to update orders:', error)
      toast.error(error.response?.data?.message || 'Failed to update orders')
    }
  }

  const handleDeleteSelected = async () => {
    if (selectedOrders.length === 0) return
    
    if (window.confirm(`Are you sure you want to delete ${selectedOrders.length} orders?`)) {
      try {
        // Delete each order via API
        const deletePromises = selectedOrders.map(orderId => 
          api.delete(`/orders/${orderId}`)
        )
        
        await Promise.all(deletePromises)
        
        // Refresh orders
        await fetchOrders()
        
        toast.success(`Deleted ${selectedOrders.length} orders`)
        setSelectedOrders([])
        
      } catch (error) {
        console.error('Failed to delete orders:', error)
        toast.error(error.response?.data?.message || 'Failed to delete orders')
      }
    }
  }

  const handleDeleteOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await api.delete(`/orders/${orderId}`)
        
        // Refresh orders
        await fetchOrders()
        
        toast.success('Order deleted successfully')
        
      } catch (error) {
        console.error('Failed to delete order:', error)
        toast.error(error.response?.data?.message || 'Failed to delete order')
      }
    }
  }

  const exportToExcel = () => {
    const exportData = filteredOrders.map(order => ({
      'Order #': order.orderNumber,
      'Customer': order.customerName,
      'Email': order.customerEmail || '-',
      'Phone': order.customerPhone || '-',
      'Total Amount': `₹${order.totalAmount?.toLocaleString() || 0}`,
      'Status': order.status,
      'Items Count': order.items?.length || 0,
      'Deadline': order.deadline ? new Date(order.deadline).toLocaleDateString() : '-',
      'Created': order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-',
      'Progress': `${order.progress || 0}%`,
      'Priority': order.priority || 'medium',
      'Payment Method': order.paymentMethod || '-',
      'Advance': `₹${order.advance?.toLocaleString() || 0}`
    }))

    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Orders')
    XLSX.writeFile(wb, `orders-${new Date().toISOString().split('T')[0]}.xlsx`)
    toast.success('Orders exported successfully')
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'in-production':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'delivered':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'pending':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <CheckCircleIcon className="h-5 w-5 text-green-600" />
      case 'in-production': return <ClockIcon className="h-5 w-5 text-yellow-600" />
      case 'delivered': return <TruckIcon className="h-5 w-5 text-blue-600" />
      case 'pending': return <XCircleIcon className="h-5 w-5 text-gray-600" />
      default: return null
    }
  }

  const getProgressColor = (progress) => {
    if (progress >= 75) return 'bg-green-500'
    if (progress >= 50) return 'bg-blue-500'
    if (progress >= 25) return 'bg-yellow-500'
    return 'bg-gray-500'
  }

  if (loading) return <Loader />

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="p-4 sm:p-6 dark:bg-gray-900 min-h-screen"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold dark:text-white">
            Orders Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track and manage customer orders
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
            title="Refresh Orders"
          >
            <ArrowPathIcon className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          
          <button
            onClick={() => setViewMode(mode => mode === 'table' ? 'grid' : 'table')}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center gap-2"
          >
            {viewMode === 'table' ? '📊' : '📋'} {viewMode === 'table' ? 'Grid View' : 'Table View'}
          </button>
          
          <Link
            to="/orders/new"
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <PlusIcon className="h-5 w-5" />
            <span className="hidden sm:inline">New Order</span>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6"
      >
        <StatCard title="Total Orders" value={stats.total} color="blue" />
        <StatCard title="Pending" value={stats.pending} color="gray" />
        <StatCard title="In Production" value={stats.inProduction} color="yellow" />
        <StatCard title="Completed" value={stats.completed} color="green" />
        <StatCard title="Delivered" value={stats.delivered} color="blue" />
        <StatCard title="Total Value" value={`₹${stats.totalValue.toLocaleString()}`} color="purple" />
      </motion.div>

      {/* Filters and Search */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg mb-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold dark:text-white">Filters</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm flex items-center gap-1"
          >
            <FunnelIcon className="h-4 w-4" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>

          <div className="relative">
            <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-production">In Production</option>
              <option value="completed">Completed</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />

          <button
            onClick={exportToExcel}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center justify-center gap-2"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
            Export
          </button>
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t dark:border-gray-700">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Date Range
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                      className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                      className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Sort By
                  </label>
                  <select
                    value={`${sortConfig.key}-${sortConfig.direction}`}
                    onChange={(e) => {
                      const [key, direction] = e.target.value.split('-')
                      setSortConfig({ key, direction })
                    }}
                    className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="createdAt-desc">Newest First</option>
                    <option value="createdAt-asc">Oldest First</option>
                    <option value="orderNumber-asc">Order # (A-Z)</option>
                    <option value="orderNumber-desc">Order # (Z-A)</option>
                    <option value="customerName-asc">Customer (A-Z)</option>
                    <option value="customerName-desc">Customer (Z-A)</option>
                    <option value="totalAmount-desc">Amount (High to Low)</option>
                    <option value="totalAmount-asc">Amount (Low to High)</option>
                    <option value="deadline-asc">Deadline (Earliest)</option>
                    <option value="deadline-desc">Deadline (Latest)</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bulk Actions */}
        <AnimatePresence>
          {selectedOrders.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 flex flex-wrap items-center gap-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg"
            >
              <span className="text-sm font-medium dark:text-white">
                {selectedOrders.length} order{selectedOrders.length > 1 ? 's' : ''} selected
              </span>
              
              <select
                onChange={(e) => handleBulkStatusUpdate(e.target.value)}
                className="px-3 py-1 border rounded text-sm dark:bg-gray-700 dark:border-gray-600"
                defaultValue=""
              >
                <option value="" disabled>Change Status</option>
                <option value="pending">Pending</option>
                <option value="in-production">In Production</option>
                <option value="completed">Completed</option>
                <option value="delivered">Delivered</option>
              </select>
              
              <button
                onClick={handleDeleteSelected}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition flex items-center gap-1"
              >
                <TrashIcon className="h-4 w-4" />
                Delete Selected
              </button>
              
              <button
                onClick={() => setSelectedOrders([])}
                className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition"
              >
                Clear
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Orders Display */}
      {orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center"
        >
          <div className="flex flex-col items-center">
            <div className="bg-gray-100 dark:bg-gray-700 rounded-full p-4 mb-4">
              <PlusIcon className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold dark:text-white mb-2">No Orders Yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Get started by creating your first order
            </p>
            <Link
              to="/orders/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <PlusIcon className="h-5 w-5" />
              Create New Order
            </Link>
          </div>
        </motion.div>
      ) : viewMode === 'table' ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0}
                      onChange={handleSelectAll}
                      className="rounded dark:bg-gray-600"
                    />
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => handleSort('orderNumber')}
                  >
                    Order # {sortConfig.key === 'orderNumber' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Items
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => handleSort('totalAmount')}
                  >
                    Total {sortConfig.key === 'totalAmount' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    onClick={() => handleSort('deadline')}
                  >
                    Deadline {sortConfig.key === 'deadline' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredOrders.map((order) => {
                  const orderId = order._id
                  return (
                    <motion.tr 
                      key={orderId}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedOrders.includes(orderId)}
                          onChange={() => handleSelectOrder(orderId)}
                          className="rounded dark:bg-gray-600"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-medium dark:text-white">{order.orderNumber}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="dark:text-white">{order.customerName}</p>
                          {order.customerEmail && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">{order.customerEmail}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap dark:text-white">
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs">
                          {order.items?.length || 0} items
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap dark:text-white font-medium">
                        ₹{order.totalAmount?.toLocaleString() || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(order.status)}
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap dark:text-white">
                        {order.deadline ? new Date(order.deadline).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getProgressColor(order.progress || 0)}`}
                              style={{ width: `${order.progress || 0}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            {order.progress || 0}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/orders/${orderId}/edit`}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
                            title="Edit Order"
                          >
                            <PencilIcon className="h-5 w-5" />
                          </Link>
                          <button
                            onClick={() => setShowQRModal({ id: orderId, number: order.orderNumber })}
                            className="text-gray-600 hover:text-gray-900 dark:text-gray-400 p-1 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                            title="Show QR Code"
                          >
                            <QrCodeIcon className="h-5 w-5" />
                          </button>
                          <Link
                            to={`/orders/${orderId}`}
                            className="text-green-600 hover:text-green-900 dark:text-green-400 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition"
                            title="View Details"
                          >
                            <EyeIcon className="h-5 w-5" />
                          </Link>
                          <button
                            onClick={() => handleDeleteOrder(orderId)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                            title="Delete Order"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <motion.div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">No orders found matching your filters</p>
              {(searchTerm || statusFilter !== 'all' || dateFilter || dateRange.start || dateRange.end) && (
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setStatusFilter('all')
                    setDateFilter('')
                    setDateRange({ start: '', end: '' })
                  }}
                  className="mt-2 text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  Clear all filters
                </button>
              )}
            </motion.div>
          )}

          <div className="px-6 py-3 bg-gray-50 dark:bg-gray-700 border-t dark:border-gray-600">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>
        </motion.div>
      ) : (
        /* Grid View */
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredOrders.map((order) => {
            const orderId = order._id
            return (
              <motion.div
                key={orderId}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -5 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
              >
                <div className="p-4 border-b dark:border-gray-700">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold dark:text-white">{order.orderNumber}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{order.customerName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedOrders.includes(orderId)}
                        onChange={() => handleSelectOrder(orderId)}
                        className="rounded dark:bg-gray-600"
                      />
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Items:</span>
                    <span className="font-medium dark:text-white">{order.items?.length || 0}</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Total:</span>
                    <span className="font-medium dark:text-white">₹{order.totalAmount?.toLocaleString() || 0}</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Deadline:</span>
                    <span className="font-medium dark:text-white">
                      {order.deadline ? new Date(order.deadline).toLocaleDateString() : '-'}
                    </span>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Progress:</span>
                      <span className="font-medium dark:text-white">{order.progress || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${getProgressColor(order.progress || 0)}`}
                        style={{ width: `${order.progress || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-50 dark:bg-gray-700 flex justify-end gap-2">
                  <Link
                    to={`/orders/${orderId}/edit`}
                    className="p-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                    title="Edit Order"
                  >
                    <PencilIcon className="h-5 w-5" />
                  </Link>
                  <button
                    onClick={() => setShowQRModal({ id: orderId, number: order.orderNumber })}
                    className="p-2 text-gray-600 hover:text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition"
                    title="Show QR Code"
                  >
                    <QrCodeIcon className="h-5 w-5" />
                  </button>
                  <Link
                    to={`/orders/${orderId}`}
                    className="p-2 text-green-600 hover:text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition"
                    title="View Details"
                  >
                    <EyeIcon className="h-5 w-5" />
                  </Link>
                  <button
                    onClick={() => handleDeleteOrder(orderId)}
                    className="p-2 text-red-600 hover:text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                    title="Delete Order"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      )}

      {/* QR Code Modal */}
      <AnimatePresence>
        {showQRModal && (
          <OrderQRCode
            orderId={showQRModal.id}
            orderNumber={showQRModal.number}
            onClose={() => setShowQRModal(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// Stat Card Component
const StatCard = ({ title, value, color }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    red: 'from-red-500 to-red-600',
    purple: 'from-purple-500 to-purple-600',
    gray: 'from-gray-500 to-gray-600'
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`bg-gradient-to-br ${colors[color]} text-white p-4 rounded-xl shadow-lg`}
    >
      <p className="text-xs opacity-90">{title}</p>
      <p className="text-lg sm:text-xl font-bold mt-1">{value}</p>
    </motion.div>
  )
}

export default Orders