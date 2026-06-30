import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { useState, useEffect } from 'react'

// Layout components
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'

// Pages
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import AddOrder from './pages/AddOrder'
import EditOrder from './pages/EditOrder'
import Production from './pages/Production'
import Inventory from './pages/Inventory'
import Workers from './pages/Workers'
import Billing from './pages/Billing'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

// Loading Component
const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900">
    <div className="text-white text-center">
      <div className="w-20 h-20 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-blue-200 text-lg">Loading SmartStitch...</p>
    </div>
  </div>
)

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, initialized } = useAuth()
  
  console.log("ProtectedRoute - Auth state:", { isAuthenticated, loading, initialized })

  if (loading || !initialized) {
    return <LoadingScreen />
  }

  if (!isAuthenticated) {
    console.log("Not authenticated, redirecting to login")
    return <Navigate to="/login" replace />
  }

  console.log("Authenticated, rendering protected content")
  return children
}

// Public Route component
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading, initialized } = useAuth()

  if (loading || !initialized) {
    return <LoadingScreen />
  }

  if (isAuthenticated) {
    console.log("Already authenticated, redirecting to dashboard")
    return <Navigate to="/dashboard" replace />
  }

  return children
}

// Main Layout component
const MainLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    const handleSidebarChange = (e) => {
      setSidebarCollapsed(e.detail.collapsed)
    }
    window.addEventListener('sidebarCollapsed', handleSidebarChange)
    return () => window.removeEventListener('sidebarCollapsed', handleSidebarChange)
  }, [])

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <Sidebar />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${
        sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
      }`}>
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/new" element={<AddOrder />} />
            <Route path="/orders/:id/edit" element={<EditOrder />} />
            <Route path="/production" element={<Production />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/workers" element={<Workers />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  )
}

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved ? JSON.parse(saved) : false
  })

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <ThemeProvider value={{ darkMode, setDarkMode }}>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />
            <Route path="/signup" element={
              <PublicRoute>
                <SignUp />
              </PublicRoute>
            } />
            
            {/* Protected Routes */}
            <Route path="/*" element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            } />
          </Routes>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: darkMode ? '#1F2937' : 'white',
                color: darkMode ? 'white' : '#1F2937',
              },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App