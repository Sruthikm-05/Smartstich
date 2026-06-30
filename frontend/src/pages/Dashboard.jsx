import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { motion } from 'framer-motion'
import Background from '../components/Background'
import { 
  ShoppingBagIcon, 
  ChartBarIcon, 
  UserGroupIcon, 
  CubeIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts'
import api from '../api'
import toast from 'react-hot-toast'

const Dashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { darkMode } = useTheme()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    orders: { total: 0, pending: 0, inProduction: 0, completed: 0, delivered: 0 },
    workers: { total: 0, available: 0, new: 0 },
    inventory: { 
      total: 0, 
      lowStock: [],
      newItems: 0
    },
    recentOrders: []
  })
  
  const [productionTrend, setProductionTrend] = useState([])
  const [insights, setInsights] = useState({
    efficiency: 0,
    message: 'Loading insights...'
  })

  // Fetch dashboard data - NO MOCK DATA
  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch data in parallel
      const [ordersRes, workersRes, inventoryRes, analyticsRes] = await Promise.all([
        api.get('/orders'),
        api.get('/workers'),
        api.get('/inventory'),
        api.get('/orders/analytics').catch(() => ({ data: { data: {} } }))
      ])

      // Process orders data from API
      const orders = ordersRes.data || []
      
      // If no orders from API, show empty state - NO MOCK DATA
      if (orders.length === 0) {
        setStats({
          orders: { total: 0, pending: 0, inProduction: 0, completed: 0, delivered: 0 },
          workers: { total: 0, available: 0, new: 0 },
          inventory: { total: 0, lowStock: [], newItems: 0 },
          recentOrders: []
        })
        setProductionTrend([])
        setInsights({
          efficiency: 0,
          message: 'No data available. Start by creating orders!'
        })
        setLoading(false)
        return
      }

      // Process real orders data
      const pendingOrders = orders.filter(o => o.status?.toLowerCase() === 'pending').length
      const inProductionOrders = orders.filter(o => 
        o.status?.toLowerCase() === 'in-production' || 
        o.status?.toLowerCase() === 'in production'
      ).length
      const completedOrders = orders.filter(o => o.status?.toLowerCase() === 'completed').length
      const deliveredOrders = orders.filter(o => o.status?.toLowerCase() === 'delivered').length

      // Process workers data
      const workers = workersRes.data || []
      const availableWorkers = workers.filter(w => w.isAvailable === true).length
      
      // Calculate new workers (last 7 days)
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      const newWorkers = workers.filter(w => {
        const createdAt = w.createdAt ? new Date(w.createdAt) : null
        return createdAt && createdAt > oneWeekAgo
      }).length

      // Process inventory data
      const inventory = inventoryRes.data || []
      const lowStockItems = inventory.filter(item => item.quantity <= (item.reorderLevel || 5))
      
      // Calculate new inventory items (last 7 days)
      const newInventoryItems = inventory.filter(item => {
        const createdAt = item.createdAt ? new Date(item.createdAt) : null
        return createdAt && createdAt > oneWeekAgo
      }).length

      // Generate production trend from real orders
      const trend = generateProductionTrend(orders)
      
      // Calculate efficiency from real orders
      const efficiency = calculateEfficiency(orders)

      setStats({
        orders: {
          total: orders.length,
          pending: pendingOrders,
          inProduction: inProductionOrders,
          completed: completedOrders,
          delivered: deliveredOrders
        },
        workers: {
          total: workers.length,
          available: availableWorkers,
          new: newWorkers
        },
        inventory: {
          total: inventory.length,
          lowStock: lowStockItems,
          newItems: newInventoryItems
        },
        recentOrders: orders.slice(0, 5)
      })

      setProductionTrend(trend)
      setInsights({
        efficiency,
        message: efficiency === 0 
          ? 'No completed orders yet. Start tracking production!'
          : `Production efficiency is at ${efficiency}% this week`
      })

      toast.success('Dashboard updated!', { duration: 2000 })

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      
      // Show error but don't generate mock data - show empty state
      toast.error(error.response?.data?.message || 'Failed to load dashboard data')
      
      // Set empty state - NO MOCK DATA
      setStats({
        orders: { total: 0, pending: 0, inProduction: 0, completed: 0, delivered: 0 },
        workers: { total: 0, available: 0, new: 0 },
        inventory: { total: 0, lowStock: [], newItems: 0 },
        recentOrders: []
      })
      setProductionTrend([])
      setInsights({
        efficiency: 0,
        message: 'Unable to load data. Please check your connection.'
      })
    } finally {
      setLoading(false)
    }
  }

  const generateProductionTrend = (orders) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const today = new Date()
    const trend = []
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dayName = days[6 - i]
      
      // Count completed orders for this day from REAL data
      const completedCount = orders.filter(order => {
        if (order.status?.toLowerCase() !== 'completed') return false
        const completedDate = order.completedAt ? new Date(order.completedAt) : 
                             (order.updatedAt && order.status === 'completed' ? new Date(order.updatedAt) : null)
        return completedDate && completedDate.toDateString() === date.toDateString()
      }).length
      
      trend.push({
        day: dayName,
        completed: completedCount
      })
    }
    
    return trend
  }

  const calculateEfficiency = (orders) => {
    if (!orders || orders.length === 0) return 0
    
    const completedOrders = orders.filter(o => o.status?.toLowerCase() === 'completed')
    if (completedOrders.length === 0) return 0
    
    const completedOnTime = completedOrders.filter(order => {
      if (!order.deadline || !order.completedAt) {
        // If no deadline or completedAt, check if status is completed
        return order.status?.toLowerCase() === 'completed'
      }
      return new Date(order.completedAt) <= new Date(order.deadline)
    }).length
    
    return Math.round((completedOnTime / completedOrders.length) * 100)
  }

  const handleOrderClick = (orderId) => {
    navigate(`/orders/${orderId}/edit`)
  }

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
      case 'in-production':
      case 'in production':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100'
      case 'delivered':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100'
      case 'pending':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
  }

  if (loading) {
    return (
      <Background>
        <div className="p-6 flex justify-center items-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
          </div>
        </div>
      </Background>
    )
  }

  return (
    <Background>
      <div className="p-4 sm:p-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Welcome back, {user?.name || user?.email?.split('@')[0] || 'User'}! 👋
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 flex items-center text-sm sm:text-base">
              <ClockIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          
          {/* Refresh Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchDashboardData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </motion.button>
        </motion.div>

        {/* Stats Grid */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8"
        >
          <StatCard
            title="Total Orders"
            value={stats.orders.total}
            icon={<ShoppingBagIcon className="h-6 w-6 sm:h-8 sm:w-8" />}
            gradient="from-blue-500 to-blue-600"
            link="/orders"
            subtitle={`${stats.orders.pending} pending`}
          />
          <StatCard
            title="In Production"
            value={stats.orders.inProduction}
            icon={<ChartBarIcon className="h-6 w-6 sm:h-8 sm:w-8" />}
            gradient="from-yellow-500 to-yellow-600"
            link="/production"
            subtitle={`${stats.orders.total > 0 ? ((stats.orders.inProduction / stats.orders.total) * 100).toFixed(1) : 0}% of total`}
          />
          <StatCard
            title="Active Workers"
            value={stats.workers.available}
            icon={<UserGroupIcon className="h-6 w-6 sm:h-8 sm:w-8" />}
            gradient="from-green-500 to-green-600"
            link="/workers"
            subtitle={`${stats.workers.new} new this week`}
          />
          <StatCard
            title="Inventory Items"
            value={stats.inventory.total}
            icon={<CubeIcon className="h-6 w-6 sm:h-8 sm:w-8" />}
            gradient="from-purple-500 to-purple-600"
            link="/inventory"
            subtitle={`${stats.inventory.newItems} new this week`}
            warning={stats.inventory.lowStock?.length > 0}
            warningCount={stats.inventory.lowStock?.length || 0}
          />
        </motion.div>

        {/* AI Insights */}
        {insights.message && stats.orders.total > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-4 sm:mb-6"
          >
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-lg">
              <div className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base">
                <ArrowTrendingUpIcon className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" />
                <span className="font-bold">AI Insight:</span>
                <span className="truncate">{insights.message}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Empty State Message */}
        {stats.orders.total === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 sm:mb-6"
          >
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 dark:bg-blue-800 rounded-full p-2">
                  <ShoppingBagIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-blue-800 dark:text-blue-300 font-medium">
                    No orders yet!
                  </p>
                  <p className="text-blue-600 dark:text-blue-400 text-sm">
                    Create your first order to see analytics and insights
                  </p>
                </div>
                <Link
                  to="/orders/new"
                  className="ml-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  Create Order
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        {/* Charts Row - Only show if data exists */}
        {stats.orders.total > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8"
          >
            {/* Production Trend */}
            <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg">
              <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-gray-800 dark:text-white">
                Production Trend
              </h2>
              {productionTrend.some(t => t.completed > 0) ? (
                <div className="h-[250px] sm:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={productionTrend}>
                      <defs>
                        <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                      <XAxis dataKey="day" stroke="#6B7280" tick={{ fontSize: 12 }} />
                      <YAxis stroke="#6B7280" tick={{ fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                          borderColor: '#374151',
                          fontSize: '12px'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="completed" 
                        stroke="#3B82F6" 
                        fill="url(#colorCompleted)" 
                        name="Completed Orders"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[250px] flex items-center justify-center text-gray-500 dark:text-gray-400">
                  No completed orders yet
                </div>
              )}
            </div>

            {/* Order Status */}
            <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg">
              <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-gray-800 dark:text-white">
                Order Status Distribution
              </h2>
              <div className="h-[250px] sm:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Pending', value: stats.orders.pending },
                        { name: 'In Production', value: stats.orders.inProduction },
                        { name: 'Completed', value: stats.orders.completed },
                        { name: 'Delivered', value: stats.orders.delivered }
                      ].filter(item => item.value > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => 
                        percent > 0 ? `${name}: ${(percent * 100).toFixed(0)}%` : ''
                      }
                      labelLine={false}
                    >
                      <Cell key="pending" fill="#F59E0B" />
                      <Cell key="production" fill="#3B82F6" />
                      <Cell key="completed" fill="#10B981" />
                      <Cell key="delivered" fill="#8B5CF6" />
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                        borderColor: '#374151',
                        fontSize: '12px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {/* Recent Orders */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg"
        >
          <div className="flex justify-between items-center mb-3 sm:mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">
              Recent Orders
            </h2>
            <Link 
              to="/orders" 
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center group text-sm sm:text-base"
            >
              View All
              <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          
          {stats.recentOrders.length > 0 ? (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400">ORDER #</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400">CUSTOMER</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400">STATUS</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400">DEADLINE</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400">PROGRESS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {stats.recentOrders.map((order, index) => (
                      <motion.tr 
                        key={order._id || order.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition cursor-pointer"
                        onClick={() => handleOrderClick(order._id || order.id)}
                      >
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-800 dark:text-white font-medium">
                          {order.orderNumber || `ORD-${String(order._id).slice(-4)}`}
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                          {order.customerName || order.customer?.name || 'N/A'}
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusColor(order.status)}`}>
                            {order.status || 'pending'}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                          {order.deadline ? new Date(order.deadline).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 sm:w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                              <motion.div 
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${order.progress || 0}%` }}
                                transition={{ duration: 1 }}
                              />
                            </div>
                            <span className="text-xs text-gray-600 dark:text-gray-400">{order.progress || 0}%</span>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No orders found
            </div>
          )}
        </motion.div>

        {/* Low Stock Alert Section */}
        {stats.inventory.lowStock?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"
          >
            <h3 className="text-lg font-semibold text-red-800 dark:text-red-400 mb-3 flex items-center gap-2">
              <ExclamationTriangleIcon className="h-5 w-5" />
              Low Stock Alert ({stats.inventory.lowStock.length} items)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stats.inventory.lowStock.map((item) => (
                <div key={item._id || item.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow">
                  <p className="font-medium text-gray-800 dark:text-white">{item.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Quantity: <span className="font-semibold text-red-600">{item.quantity}</span> / {item.reorderLevel || 5}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Background>
  )
}

// Stat Card Component
const StatCard = ({ title, value, icon, gradient, link, subtitle, warning, warningCount }) => (
  <Link to={link}>
    <motion.div 
      whileHover={{ scale: 1.02, y: -5 }}
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} text-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg cursor-pointer group h-full`}
    >
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -right-10 -top-10 w-20 h-20 sm:w-40 sm:h-40 bg-white rounded-full blur-3xl animate-pulse" />
        <div className="absolute -left-10 -bottom-10 w-20 h-20 sm:w-40 sm:h-40 bg-white rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs sm:text-sm opacity-90">{title}</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold mt-1 sm:mt-2">{value}</p>
            {subtitle && <p className="text-xs opacity-75 mt-1">{subtitle}</p>}
          </div>
          <div className="opacity-75 group-hover:scale-110 transition-transform duration-300">
            {icon}
          </div>
        </div>

        {warning && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="mt-2 sm:mt-3 bg-red-500 text-white text-xs px-2 sm:px-3 py-1 rounded-full inline-flex items-center"
          >
            <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
            {warningCount} Low Stock Alert{warningCount > 1 ? 's' : ''}!
          </motion.div>
        )}
      </div>
    </motion.div>
  </Link>
)

export default Dashboard