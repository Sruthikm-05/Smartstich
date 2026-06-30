import { useState, useEffect, useCallback } from 'react'
import api from '../api'
import Loader from '../components/Loader'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { saveAs } from 'file-saver'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell,
  LineChart, Line,
  ResponsiveContainer
} from 'recharts'
import {
  ArrowDownTrayIcon,
  DocumentArrowDownIcon,
  PrinterIcon,
  ChartBarIcon,
  CalendarIcon,
  CurrencyRupeeIcon,
  UserGroupIcon,
  ShoppingBagIcon
} from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

const Reports = () => {
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true')
  const [summary, setSummary] = useState(null)
  const [monthlyData, setMonthlyData] = useState(null)
  const [yearlyData, setYearlyData] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [reportType, setReportType] = useState('overview')
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  })
  const [apiError, setApiError] = useState(false)

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  useEffect(() => {
    fetchData()
  }, [selectedMonth, selectedYear, reportType, dateRange])

  const generateSampleSummary = useCallback(() => ({
    orders: { total: 156, pending: 23, inProduction: 45, completed: 88 },
    workers: { total: 25, available: 12 },
    invoices: { total: 98, paid: 67, unpaid: 350000 }
  }), [])

  const generateSampleMonthly = useCallback(() => ({
    ordersCompleted: 42,
    productionHours: 356.5,
    invoicesGenerated: 38,
    revenue: 450000
  }), [])

  const generateYearlyData = useCallback(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months.map((month, index) => ({
      month: month,
      orders: Math.floor(Math.random() * 30) + 70,
      revenue: Math.floor(Math.random() * 100000) + 400000,
      production: Math.floor(Math.random() * 100) + 350
    }))
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setApiError(false)
    
    try {
      // Try to fetch real data
      let summaryData = null
      let monthlyData = null
      let yearlyData = null
      
      try {
        const response = await api.get('/reports/summary')
        summaryData = response.data
      } catch (error) {
        console.warn('Summary API failed:', error.message)
      }
      
      try {
        const response = await api.get(`/reports/monthly?month=${selectedMonth}&year=${selectedYear}`)
        monthlyData = response.data
      } catch (error) {
        console.warn('Monthly API failed:', error.message)
      }
      
      try {
        const response = await api.get('/reports/yearly')
        yearlyData = response.data
      } catch (error) {
        console.warn('Yearly API failed:', error.message)
      }
      
      // Set data from API or fallback to sample data
      setSummary(summaryData || generateSampleSummary())
      setMonthlyData(monthlyData || generateSampleMonthly())
      setYearlyData(yearlyData || generateYearlyData())
      
      if (!summaryData || !monthlyData || !yearlyData) {
        setApiError(true)
        toast.error('Using sample data - API connection failed', { duration: 4000 })
      }
      
    } catch (error) {
      console.error('Failed to fetch report data:', error)
      setApiError(true)
      setSummary(generateSampleSummary())
      setMonthlyData(generateSampleMonthly())
      setYearlyData(generateYearlyData())
      toast.error('Using sample data - API connection failed', { duration: 4000 })
    } finally {
      setLoading(false)
    }
  }

  const orderStatusData = summary?.orders ? [
    { name: 'Pending', value: summary.orders.pending || 0 },
    { name: 'In Production', value: summary.orders.inProduction || 0 },
    { name: 'Completed', value: summary.orders.completed || 0 }
  ] : []

  const workerStatusData = summary?.workers ? [
    { name: 'Available', value: summary.workers.available || 0 },
    { name: 'Busy', value: (summary.workers.total || 0) - (summary.workers.available || 0) }
  ] : []

  const invoiceStatusData = summary?.invoices ? [
    { name: 'Paid', value: summary.invoices.paid || 0 },
    { name: 'Unpaid', value: (summary.invoices.total || 0) - (summary.invoices.paid || 0) }
  ] : []

  const exportToExcel = () => {
    try {
      if (!summary) {
        toast.error('No data to export')
        return
      }

      const exportData = [
        ...orderStatusData.map(item => ({ Category: 'Order Status', Item: item.name, Value: item.value })),
        ...workerStatusData.map(item => ({ Category: 'Worker Status', Item: item.name, Value: item.value })),
        ...invoiceStatusData.map(item => ({ Category: 'Invoice Status', Item: item.name, Value: item.value }))
      ]

      const ws = XLSX.utils.json_to_sheet(exportData)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Reports')
      XLSX.writeFile(wb, `smartstitch-report-${new Date().toISOString().split('T')[0]}.xlsx`)
      toast.success('Report exported to Excel')
    } catch (error) {
      console.error('Excel export error:', error)
      toast.error('Failed to export to Excel')
    }
  }

  const exportToPDF = () => {
    try {
      if (!summary || !monthlyData) {
        toast.error('No data to export')
        return
      }

      const doc = new jsPDF()
      
      doc.setFontSize(20)
      doc.text('SmartStitch Production Report', 14, 22)
      
      doc.setFontSize(11)
      doc.setTextColor(100)
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 32)
      
      if (apiError) {
        doc.setTextColor(255, 0, 0)
        doc.text('Note: Using sample data - API connection failed', 14, 42)
        doc.setTextColor(0)
      }
      
      doc.setFontSize(14)
      doc.setTextColor(0)
      doc.text('Order Status', 14, apiError ? 52 : 45)
      
      autoTable(doc, {
        startY: apiError ? 57 : 50,
        head: [['Status', 'Count']],
        body: orderStatusData.map(item => [item.name, item.value]),
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185] }
      })

      doc.text('Worker Status', 14, doc.lastAutoTable.finalY + 15)
      
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Status', 'Count']],
        body: workerStatusData.map(item => [item.name, item.value]),
        theme: 'striped',
        headStyles: { fillColor: [39, 174, 96] }
      })

      doc.text('Financial Summary', 14, doc.lastAutoTable.finalY + 15)
      
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Metric', 'Value']],
        body: [
          ['Total Invoices', summary?.invoices?.total || 0],
          ['Paid Invoices', summary?.invoices?.paid || 0],
          ['Unpaid Amount', `₹${(summary?.invoices?.unpaid || 0).toLocaleString()}`],
          ['Monthly Revenue', `₹${(monthlyData?.revenue || 0).toLocaleString()}`]
        ],
        theme: 'striped',
        headStyles: { fillColor: [142, 68, 173] }
      })

      doc.save(`smartstitch-report-${new Date().toISOString().split('T')[0]}.pdf`)
      toast.success('Report exported to PDF')
    } catch (error) {
      console.error('PDF export error:', error)
      toast.error('Failed to export to PDF')
    }
  }

  const exportToCSV = () => {
    try {
      if (!summary) {
        toast.error('No data to export')
        return
      }

      const headers = ['Category', 'Item', 'Value']
      const rows = [
        ...orderStatusData.map(item => ['Order Status', item.name, item.value]),
        ...workerStatusData.map(item => ['Worker Status', item.name, item.value]),
        ...invoiceStatusData.map(item => ['Invoice Status', item.name, item.value])
      ]

      let csvContent = headers.join(',') + '\n'
      rows.forEach(row => {
        csvContent += row.join(',') + '\n'
      })

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' })
      saveAs(blob, `smartstitch-report-${new Date().toISOString().split('T')[0]}.csv`)
      toast.success('Report exported to CSV')
    } catch (error) {
      console.error('CSV export error:', error)
      toast.error('Failed to export to CSV')
    }
  }

  const printReport = () => {
    window.print()
  }

  if (loading) return <Loader />

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="dark:bg-gray-900 min-h-screen"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold dark:text-white">Reports & Analytics</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Comprehensive insights into your factory performance
            </p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        {/* API Error Warning */}
        {apiError && (
          <div className="bg-yellow-100 dark:bg-yellow-900 border-l-4 border-yellow-500 text-yellow-700 dark:text-yellow-300 p-4 mb-6 rounded">
            <p className="font-medium">⚠️ Using sample data</p>
            <p className="text-sm mt-1">Unable to connect to the server. Showing sample data for demonstration.</p>
          </div>
        )}

        {/* Report Type Selector */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6">
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setReportType('overview')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                reportType === 'overview' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <ChartBarIcon className="h-5 w-5" />
              Overview
            </button>
            <button
              onClick={() => setReportType('financial')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                reportType === 'financial' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <CurrencyRupeeIcon className="h-5 w-5" />
              Financial
            </button>
            <button
              onClick={() => setReportType('workers')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                reportType === 'workers' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <UserGroupIcon className="h-5 w-5" />
              Workers
            </button>
            <button
              onClick={() => setReportType('orders')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                reportType === 'orders' 
                  ? 'bg-yellow-600 text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <ShoppingBagIcon className="h-5 w-5" />
              Orders
            </button>
          </div>
        </div>

        {/* Filters and Export */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">Start Date</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">End Date</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                {[2024, 2025, 2026].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">Month</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                  <option key={month} value={month}>
                    {new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t pt-4 dark:border-gray-700">
            <button
              onClick={exportToExcel}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2"
            >
              <ArrowDownTrayIcon className="h-5 w-5" />
              Excel
            </button>
            <button
              onClick={exportToPDF}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 flex items-center gap-2"
            >
              <DocumentArrowDownIcon className="h-5 w-5" />
              PDF
            </button>
            <button
              onClick={exportToCSV}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
            >
              <ArrowDownTrayIcon className="h-5 w-5" />
              CSV
            </button>
            <button
              onClick={printReport}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 flex items-center gap-2"
            >
              <PrinterIcon className="h-5 w-5" />
              Print
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-lg opacity-90">Total Orders</p>
                  <p className="text-3xl font-bold mt-2">{summary?.orders?.total || 0}</p>
                </div>
                <ShoppingBagIcon className="h-8 w-8 opacity-75" />
              </div>
              <div className="mt-4 text-sm opacity-75">
                {summary?.orders?.completed || 0} completed
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-lg opacity-90">Workers</p>
                  <p className="text-3xl font-bold mt-2">{summary?.workers?.total || 0}</p>
                </div>
                <UserGroupIcon className="h-8 w-8 opacity-75" />
              </div>
              <div className="mt-4 text-sm opacity-75">
                {summary?.workers?.available || 0} available
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-lg opacity-90">Invoices</p>
                  <p className="text-3xl font-bold mt-2">{summary?.invoices?.total || 0}</p>
                </div>
                <CurrencyRupeeIcon className="h-8 w-8 opacity-75" />
              </div>
              <div className="mt-4 text-sm opacity-75">
                {summary?.invoices?.paid || 0} paid
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-lg opacity-90">Monthly Revenue</p>
                  <p className="text-3xl font-bold mt-2">₹{(monthlyData?.revenue || 0).toLocaleString()}</p>
                </div>
                <CalendarIcon className="h-8 w-8 opacity-75" />
              </div>
              <div className="mt-4 text-sm opacity-75">
                {monthlyData?.ordersCompleted || 0} orders completed
              </div>
            </div>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Yearly Trend */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow lg:col-span-2">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Yearly Performance Trend</h2>
            {yearlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={yearlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#6B7280" />
                  <YAxis yAxisId="left" stroke="#6B7280" />
                  <YAxis yAxisId="right" orientation="right" stroke="#6B7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                      borderColor: '#374151',
                      color: darkMode ? '#FFFFFF' : '#000000'
                    }}
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#3B82F6" name="Orders" />
                  <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10B981" name="Revenue (₹)" />
                  <Line yAxisId="left" type="monotone" dataKey="production" stroke="#F59E0B" name="Production Hours" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                No yearly data available
              </div>
            )}
          </div>

          {/* Order Status */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Order Status Distribution</h2>
            {orderStatusData.some(item => item.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                      borderColor: '#374151'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                No order data available
              </div>
            )}
          </div>

          {/* Worker Status */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Worker Availability</h2>
            {workerStatusData.some(item => item.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={workerStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                      borderColor: '#374151'
                    }}
                  />
                  <Bar dataKey="value" fill="#8884d8">
                    {workerStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                No worker data available
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default Reports