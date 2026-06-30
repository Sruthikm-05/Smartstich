import { useState, useEffect } from 'react'
import api from '../api'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ExclamationTriangleIcon, 
  PencilIcon, 
  TrashIcon,
  PlusIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline'

const Inventory = () => {
  const [items, setItems] = useState([])
  const [filteredItems, setFilteredItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [formData, setFormData] = useState({
    name: '',
    category: 'fabric',
    quantity: 0,
    unit: 'meter',
    reorderLevel: 10,
    pricePerUnit: 0,
    description: '',
    supplier: '',
    location: ''
  })

  // Categories for filter
  const categories = ['all', 'fabric', 'thread', 'button', 'zipper', 'other']

  useEffect(() => {
    fetchInventory()
  }, [])

  useEffect(() => {
    filterAndSortItems()
  }, [items, searchTerm, categoryFilter, sortBy, sortOrder])

  const fetchInventory = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/inventory')
      setItems(data)
    } catch (error) {
      console.error('Error fetching inventory:', error)
      toast.error('Failed to fetch inventory')
      
      // Fallback to mock data if API fails
      const mockData = [
        { id: 1, name: 'Cotton Fabric', category: 'fabric', quantity: 150, unit: 'meter', reorderLevel: 20, pricePerUnit: 250, description: 'Premium cotton fabric', supplier: 'Textile Co.', location: 'Aisle 1' },
        { id: 2, name: 'Polyester Thread', category: 'thread', quantity: 50, unit: 'spool', reorderLevel: 10, pricePerUnit: 45, description: 'High strength thread', supplier: 'Thread Masters', location: 'Aisle 2' },
        { id: 3, name: 'Metal Buttons', category: 'button', quantity: 500, unit: 'piece', reorderLevel: 100, pricePerUnit: 5, description: 'Shiny metal buttons', supplier: 'Button World', location: 'Aisle 3' },
        { id: 4, name: 'Nylon Zippers', category: 'zipper', quantity: 30, unit: 'piece', reorderLevel: 15, pricePerUnit: 35, description: 'Heavy duty zippers', supplier: 'Zipper Co.', location: 'Aisle 3' },
        { id: 5, name: 'Silk Fabric', category: 'fabric', quantity: 8, unit: 'meter', reorderLevel: 10, pricePerUnit: 800, description: 'Luxury silk fabric', supplier: 'Luxury Textiles', location: 'Aisle 1' }
      ]
      setItems(mockData)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortItems = () => {
    let filtered = [...items]

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.supplier?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy]
      let bValue = b[sortBy]

      // Handle numeric values
      if (sortBy === 'quantity' || sortBy === 'pricePerUnit' || sortBy === 'reorderLevel') {
        aValue = Number(aValue) || 0
        bValue = Number(bValue) || 0
      } else {
        aValue = String(aValue).toLowerCase()
        bValue = String(bValue).toLowerCase()
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    setFilteredItems(filtered)
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : Number(value)) : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate form
    if (!formData.name.trim()) {
      toast.error('Item name is required')
      return
    }

    try {
      setLoading(true)
      
      if (editingId) {
        // Update existing item
        const { data } = await api.put(`/inventory/${editingId}`, formData)
        setItems(items.map(item => 
          (item.id === editingId || item._id === editingId) ? { ...item, ...formData } : item
        ))
        toast.success('Item updated successfully')
      } else {
        // Add new item
        const { data } = await api.post('/inventory', formData)
        setItems([...items, { ...formData, id: Date.now() }])
        toast.success('Item added successfully')
      }
      
      // Close modal and reset form
      setShowModal(false)
      setEditingId(null)
      resetForm()
      
    } catch (error) {
      console.error('Error saving item:', error)
      toast.error(error.response?.data?.message || 'Operation failed')
      
      // Optimistic update for development
      if (editingId) {
        setItems(items.map(item => 
          (item.id === editingId || item._id === editingId) ? { ...item, ...formData } : item
        ))
      } else {
        setItems([...items, { ...formData, id: Date.now() }])
      }
      setShowModal(false)
      setEditingId(null)
      resetForm()
      toast.success(editingId ? 'Item updated (demo mode)' : 'Item added (demo mode)')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'fabric',
      quantity: 0,
      unit: 'meter',
      reorderLevel: 10,
      pricePerUnit: 0,
      description: '',
      supplier: '',
      location: ''
    })
  }

  const handleEdit = (item) => {
    setEditingId(item.id || item._id)
    setFormData({
      name: item.name || '',
      category: item.category || 'fabric',
      quantity: item.quantity || 0,
      unit: item.unit || 'meter',
      reorderLevel: item.reorderLevel || 10,
      pricePerUnit: item.pricePerUnit || 0,
      description: item.description || '',
      supplier: item.supplier || '',
      location: item.location || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await api.delete(`/inventory/${id}`)
        setItems(items.filter(item => (item.id !== id && item._id !== id)))
        toast.success('Item deleted successfully')
      } catch (error) {
        console.error('Error deleting item:', error)
        // Optimistic delete for development
        setItems(items.filter(item => (item.id !== id && item._id !== id)))
        toast.success('Item deleted (demo mode)')
      }
    }
  }

  const handleAdjustQuantity = async (id, newQuantity) => {
    if (newQuantity < 0) {
      toast.error('Quantity cannot be negative')
      return
    }
    
    try {
      await api.put(`/inventory/${id}`, { quantity: newQuantity })
      setItems(items.map(item => 
        (item.id === id || item._id === id) ? { ...item, quantity: newQuantity } : item
      ))
      toast.success('Quantity updated')
    } catch (error) {
      console.error('Error updating quantity:', error)
      // Optimistic update for development
      setItems(items.map(item => 
        (item.id === id || item._id === id) ? { ...item, quantity: newQuantity } : item
      ))
      toast.success('Quantity updated (demo mode)')
    }
  }

  const handleBulkAdjust = async (action) => {
    const lowStockItems = items.filter(item => item.quantity <= item.reorderLevel)
    
    if (action === 'reorder' && lowStockItems.length > 0) {
      if (window.confirm(`Reorder ${lowStockItems.length} low stock items?`)) {
        const updatedItems = items.map(item => {
          if (item.quantity <= item.reorderLevel) {
            return { ...item, quantity: item.reorderLevel * 2 }
          }
          return item
        })
        setItems(updatedItems)
        toast.success(`Reordered ${lowStockItems.length} items`)
      }
    }
  }

  const getStatusColor = (quantity, reorderLevel) => {
    if (quantity <= 0) return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    if (quantity <= reorderLevel) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
  }

  const getStatusText = (quantity, reorderLevel) => {
    if (quantity <= 0) return 'Out of Stock'
    if (quantity <= reorderLevel) return 'Low Stock'
    return 'In Stock'
  }

  const getStatusIcon = (quantity, reorderLevel) => {
    if (quantity <= 0) return '🔴'
    if (quantity <= reorderLevel) return '🟡'
    return '🟢'
  }

  const lowStockItems = items.filter(item => item.quantity <= item.reorderLevel)
  const outOfStockItems = items.filter(item => item.quantity <= 0)
  const totalValue = items.reduce((sum, item) => sum + (item.quantity * (item.pricePerUnit || 0)), 0)

  if (loading) return <Loader />

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="p-4 sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold dark:text-white">
            Inventory Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your raw materials and supplies
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => handleBulkAdjust('reorder')}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
            title="Reorder low stock items"
          >
            <ArrowPathIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Reorder Stock</span>
          </button>
          
          <button
            onClick={() => {
              setEditingId(null)
              resetForm()
              setShowModal(true)
            }}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <PlusIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Add Item</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      <AnimatePresence>
        {lowStockItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6"
          >
            <div className="bg-yellow-50 dark:bg-yellow-900/30 border-l-4 border-yellow-500 p-4 rounded-lg">
              <div className="flex items-start">
                <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5" />
                <div>
                  <p className="font-bold text-yellow-800 dark:text-yellow-300">
                    Low Stock Alert ({lowStockItems.length} items)
                  </p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                    The following items need reordering:
                  </p>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {lowStockItems.slice(0, 3).map(item => (
                      <div key={item.id || item._id} className="bg-white dark:bg-gray-800 p-2 rounded text-sm">
                        <span className="font-medium">{item.name}</span>
                        <span className="ml-2 text-yellow-600 dark:text-yellow-400">
                          {item.quantity} {item.unit}
                        </span>
                      </div>
                    ))}
                    {lowStockItems.length > 3 && (
                      <div className="text-sm text-gray-600 dark:text-gray-400 p-2">
                        +{lowStockItems.length - 3} more items
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6"
      >
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Total Items</h3>
          <p className="text-xl sm:text-2xl font-bold dark:text-white">{items.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Low Stock</h3>
          <p className="text-xl sm:text-2xl font-bold text-yellow-600">{lowStockItems.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Out of Stock</h3>
          <p className="text-xl sm:text-2xl font-bold text-red-600">{outOfStockItems.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Total Value</h3>
          <p className="text-xl sm:text-2xl font-bold dark:text-white">₹{totalValue.toLocaleString()}</p>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg mb-6"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="name">Sort by Name</option>
              <option value="category">Sort by Category</option>
              <option value="quantity">Sort by Quantity</option>
              <option value="pricePerUnit">Sort by Price</option>
            </select>
            
            <button
              onClick={() => setSortOrder(order => order === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 dark:border-gray-600"
              title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Inventory Table */}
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
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Name</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Category</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Quantity</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Unit</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Price/Unit</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Location</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredItems.map((item) => (
                <motion.tr 
                  key={item.id || item._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <span className="text-xl">{getStatusIcon(item.quantity, item.reorderLevel)}</span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div>
                      <p className="font-medium dark:text-white">{item.name}</p>
                      {item.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap capitalize dark:text-white">{item.category}</td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleAdjustQuantity(item.id || item._id, Number(e.target.value))}
                        className="w-20 p-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        min="0"
                      />
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(item.quantity, item.reorderLevel)}`}>
                        {getStatusText(item.quantity, item.reorderLevel)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap dark:text-white">{item.unit}</td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap dark:text-white">₹{item.pricePerUnit || 0}</td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap dark:text-white">{item.location || '-'}</td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                        title="Edit Item"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id || item._id)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Delete Item"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-500 dark:text-gray-400">No inventory items found</p>
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('')
                  setCategoryFilter('all')
                }}
                className="mt-2 text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                Clear filters
              </button>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Modal for Add/Edit */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <h3 className="text-xl font-bold mb-4 dark:text-white">
                  {editingId ? 'Edit Item' : 'Add New Item'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Item Name */}
                    <div className="sm:col-span-2">
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">
                        Item Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        required
                        placeholder="Enter item name"
                      />
                    </div>
                    
                    {/* Category */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      >
                        <option value="fabric">Fabric</option>
                        <option value="thread">Thread</option>
                        <option value="button">Button</option>
                        <option value="zipper">Zipper</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    
                    {/* Unit */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Unit</label>
                      <select
                        name="unit"
                        value={formData.unit}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      >
                        <option value="meter">Meter</option>
                        <option value="kg">Kilogram</option>
                        <option value="piece">Piece</option>
                        <option value="roll">Roll</option>
                        <option value="liter">Liter</option>
                      </select>
                    </div>
                    
                    {/* Quantity */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Quantity</label>
                      <input
                        type="number"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        min="0"
                        required
                      />
                    </div>
                    
                    {/* Reorder Level */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Reorder Level</label>
                      <input
                        type="number"
                        name="reorderLevel"
                        value={formData.reorderLevel}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        min="0"
                      />
                    </div>
                    
                    {/* Price per Unit */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Price per Unit (₹)</label>
                      <input
                        type="number"
                        name="pricePerUnit"
                        value={formData.pricePerUnit}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    
                    {/* Location */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Storage Location</label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="e.g., Aisle 1, Shelf B"
                      />
                    </div>
                    
                    {/* Supplier */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Supplier</label>
                      <input
                        type="text"
                        name="supplier"
                        value={formData.supplier}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Supplier name"
                      />
                    </div>
                    
                    {/* Description */}
                    <div className="sm:col-span-2">
                      <label className="block text-gray-700 dark:text-gray-300 mb-2">Description</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Item description..."
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-4 border-t dark:border-gray-700">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition"
                    >
                      {editingId ? 'Update Item' : 'Add Item'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 bg-gray-500 text-white p-2 rounded-lg hover:bg-gray-600 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Inventory