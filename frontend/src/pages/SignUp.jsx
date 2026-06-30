import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { 
  FaUser, 
  FaLock, 
  FaEye, 
  FaEyeSlash,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaArrowRight,
  FaShieldAlt,
  FaCheckCircle
} from 'react-icons/fa'
import { GiSewingMachine } from 'react-icons/gi'

const SignUp = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    password: '',
    confirmPassword: '',
    role: 'operator',
    department: 'production',
    agreeToTerms: false
  })
  
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)
  
  const navigate = useNavigate()
  const { register } = useAuth()

  // Calculate password strength
  useEffect(() => {
    if (formData.password) {
      let strength = 0
      if (formData.password.length >= 8) strength += 25
      if (formData.password.match(/[a-z]+/)) strength += 25
      if (formData.password.match(/[A-Z]+/)) strength += 25
      if (formData.password.match(/[0-9]+/)) strength += 25
      setPasswordStrength(strength)
    } else {
      setPasswordStrength(0)
    }
  }, [formData.password])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    // Full Name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'Name must be at least 3 characters'
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email'
    }

    // Phone validation (10 digits)
    const phoneRegex = /^[0-9]{10}$/
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required'
    } else if (!phoneRegex.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid 10-digit number'
    }

    // Company name validation
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required'
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    } else if (passwordStrength < 75) {
      newErrors.password = 'Password must contain uppercase, lowercase and numbers'
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    // Terms validation
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    setErrors({})
    
    try {
      console.log("Submitting registration form:", formData.email);
      
      const result = await register(formData)
      
      if (result.success) {
        console.log("Registration successful!");
        setShowSuccess(true)
        setTimeout(() => {
          navigate('/login', { replace: true })
        }, 2000)
      } else {
        setErrors({ general: result.error || 'Registration failed' })
      }
    } catch (error) {
      console.error("Registration error:", error)
      setErrors({ general: 'Registration failed. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 40) return 'bg-red-500'
    if (passwordStrength < 75) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getPasswordStrengthText = () => {
    if (passwordStrength < 40) return 'Weak'
    if (passwordStrength < 75) return 'Medium'
    return 'Strong'
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-black/20"></div>
      
      {/* Animated Shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            x: [0, 50, 0],
            y: [0, -30, 0],
          }}
          transition={{ duration: 15, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            x: [0, -50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 18, repeat: Infinity }}
        />
      </div>

      {/* Main Content */}
      <div className="relative min-h-screen flex items-center justify-center px-4 py-12 z-10">
        {showSuccess ? (
          // Success Message
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-white/10 backdrop-blur-xl rounded-2xl p-12 text-center border border-white/20 max-w-md"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-7xl text-green-400 mb-6"
            >
              <FaCheckCircle />
            </motion.div>
            <h2 className="text-3xl font-bold text-white mb-3">Registration Successful!</h2>
            <p className="text-blue-200 text-lg mb-4">Welcome to SmartStitch!</p>
            <p className="text-blue-300">Redirecting to login...</p>
            <div className="mt-6 w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </motion.div>
        ) : (
          // Sign Up Form
          <div className="max-w-2xl w-full">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="inline-block bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-2xl shadow-2xl mb-4"
              >
                <GiSewingMachine className="h-12 w-12 text-white" />
              </motion.div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Create<span className="text-blue-300"> Account</span>
              </h1>
              <p className="text-blue-200">Join SmartStitch Garment Factory Management</p>
            </motion.div>

            {/* Sign Up Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20"
            >
              {errors.general && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center"
                >
                  {errors.general}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Row 1: Full Name & Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-blue-200 mb-2">
                      <FaUser className="inline mr-2" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      autoComplete="name"
                      className={`w-full px-4 py-3 bg-white/10 border-2 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400 transition-all ${
                        errors.fullName ? 'border-red-400' : 'border-white/20'
                      }`}
                      placeholder="John Doe"
                      required
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-400">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-blue-200 mb-2">
                      <FaEnvelope className="inline mr-2" />
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete="email"
                      className={`w-full px-4 py-3 bg-white/10 border-2 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400 transition-all ${
                        errors.email ? 'border-red-400' : 'border-white/20'
                      }`}
                      placeholder="john@company.com"
                      required
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>
                </div>

                {/* Row 2: Phone & Company */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-blue-200 mb-2">
                      <FaPhone className="inline mr-2" />
                      Phone
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                      className={`w-full px-4 py-3 bg-white/10 border-2 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400 transition-all ${
                        errors.phone ? 'border-red-400' : 'border-white/20'
                      }`}
                      placeholder="9876543210"
                      required
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="companyName" className="block text-sm font-medium text-blue-200 mb-2">
                      <FaBuilding className="inline mr-2" />
                      Company
                    </label>
                    <input
                      type="text"
                      id="companyName"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      autoComplete="organization"
                      className={`w-full px-4 py-3 bg-white/10 border-2 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400 transition-all ${
                        errors.companyName ? 'border-red-400' : 'border-white/20'
                      }`}
                      placeholder="Fashion Hub Ltd"
                      required
                    />
                    {errors.companyName && (
                      <p className="mt-1 text-xs text-red-400">{errors.companyName}</p>
                    )}
                  </div>
                </div>

                {/* Row 3: Role & Department */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="role" className="block text-sm font-medium text-blue-200 mb-2">Role</label>
                    <select
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
                    >
                      <option value="operator">Machine Operator</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="department" className="block text-sm font-medium text-blue-200 mb-2">Department</label>
                    <select
                      id="department"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
                    >
                      <option value="production">Production</option>
                      <option value="quality">Quality Control</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="planning">Planning</option>
                    </select>
                  </div>
                </div>

                {/* Password Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-blue-200 mb-2">
                      <FaLock className="inline mr-2" />
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        className={`w-full px-4 py-3 bg-white/10 border-2 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400 transition-all pr-12 ${
                          errors.password ? 'border-red-400' : 'border-white/20'
                        }`}
                        placeholder="Create password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-300 hover:text-blue-200"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                      </button>
                    </div>
                    
                    {/* Password Strength */}
                    {formData.password && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${passwordStrength}%` }}
                              className={`h-full ${getPasswordStrengthColor()} transition-all`}
                            />
                          </div>
                          <span className="ml-2 text-xs text-blue-300">{getPasswordStrengthText()}</span>
                        </div>
                      </div>
                    )}
                    {errors.password && (
                      <p className="mt-1 text-xs text-red-400">{errors.password}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-blue-200 mb-2">
                      <FaLock className="inline mr-2" />
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        className={`w-full px-4 py-3 bg-white/10 border-2 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400 transition-all pr-12 ${
                          errors.confirmPassword ? 'border-red-400' : 'border-white/20'
                        }`}
                        placeholder="Confirm password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-300 hover:text-blue-200"
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showConfirmPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-xs text-red-400">{errors.confirmPassword}</p>
                    )}
                  </div>
                </div>

                {/* Password Requirements */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { text: '8+ characters', test: formData.password?.length >= 8 },
                    { text: 'Lowercase', test: /[a-z]/.test(formData.password) },
                    { text: 'Uppercase', test: /[A-Z]/.test(formData.password) },
                    { text: 'Number', test: /[0-9]/.test(formData.password) },
                  ].map((req, idx) => (
                    <div key={idx} className={`flex items-center space-x-1 ${
                      req.test ? 'text-green-400' : 'text-blue-300/50'
                    }`}>
                      <FaCheckCircle className="text-xs" />
                      <span>{req.text}</span>
                    </div>
                  ))}
                </div>

                {/* Terms and Conditions */}
                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    id="agreeToTerms"
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleChange}
                    className="mt-1 w-4 h-4 accent-blue-500 rounded"
                    required
                  />
                  <label htmlFor="agreeToTerms" className="text-sm text-blue-200">
                    I agree to the{' '}
                    <a href="#" className="text-blue-300 hover:text-blue-200 underline">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-blue-300 hover:text-blue-200 underline">Privacy Policy</a>
                  </label>
                </div>
                {errors.agreeToTerms && (
                  <p className="text-xs text-red-400">{errors.agreeToTerms}</p>
                )}

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-white font-semibold text-lg hover:from-blue-600 hover:to-purple-600 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating Account...</span>
                    </div>
                  ) : (
                    <span className="flex items-center justify-center space-x-2">
                      <span>Create Account</span>
                      <FaArrowRight />
                    </span>
                  )}
                </motion.button>

                {/* Login Link */}
                <div className="text-center pt-4">
                  <p className="text-blue-200 text-sm">
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-blue-300 hover:text-blue-200">
                      Sign in
                    </Link>
                  </p>
                </div>
              </form>
            </motion.div>

            {/* Security Badge */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 flex items-center justify-center space-x-2"
            >
              <FaShieldAlt className="text-blue-300/70" />
              <span className="text-xs text-blue-300/70">Secure Registration • 256-bit Encryption</span>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SignUp