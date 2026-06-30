// client/src/pages/Settings.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import { motion, AnimatePresence } from 'framer-motion'
import Background from '../components/Background'
import { 
  SunIcon, 
  MoonIcon, 
  BellIcon, 
  UserIcon,
  BuildingOfficeIcon,
  ShieldExclamationIcon,
  CameraIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  DocumentCheckIcon,
  XCircleIcon,
  LockClosedIcon,
  GlobeAltIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  ClockIcon,
  CalendarIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  Cog6ToothIcon,
  PaintBrushIcon,
  BellAlertIcon,
  KeyIcon,
  UserCircleIcon,
  SparklesIcon,
  ChartBarIcon,
  ServerIcon,
  CommandLineIcon,
  FolderIcon,
  CubeIcon,
  CogIcon
} from '@heroicons/react/24/outline'

const Settings = () => {
  const { user, logout } = useAuth()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    phone: '',
    department: '',
    position: '',
    joinDate: '',
    avatar: '',
    bio: '',
    skills: [],
    emergencyContact: '',
    address: '',
    birthDate: ''
  })

  const [companySettings, setCompanySettings] = useState({
    companyName: 'SmartStitch',
    logo: '',
    gstRate: 18,
    currency: 'INR',
    currencySymbol: '₹',
    address: '',
    phone: '',
    email: '',
    website: '',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    fiscalYearStart: '2024-04-01',
    businessType: 'manufacturing',
    registrationNumber: '',
    taxId: '',
    foundedYear: 2020,
    employees: 25,
    workingHours: {  // Fixed: Ensure workingHours is defined
      start: '09:00',
      end: '18:00'
    },
    socialMedia: {
      facebook: '',
      instagram: '',
      linkedin: '',
      twitter: ''
    }
  })

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    desktopNotifications: true,
    orderUpdates: true,
    inventoryAlerts: true,
    paymentReminders: true,
    weeklyReports: false,
    smsAlerts: false,
    workerUpdates: true,
    productionAlerts: true,
    systemAlerts: true,
    marketingEmails: false,
    digestEmails: false
  })

  const [backupSettings, setBackupSettings] = useState({
    autoBackup: false,
    backupFrequency: 'daily',
    backupTime: '02:00',
    retentionDays: 30,
    lastBackup: null,
    backupLocation: 'local',
    cloudProvider: 'none',
    includeMedia: true,
    compressBackup: true
  })

  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'system',
    primaryColor: 'blue',
    sidebarCollapsed: false,
    denseMode: false,
    animationsEnabled: true,
    fontSize: 'medium',
    borderRadius: 'medium'
  })

  const [advancedSettings, setAdvancedSettings] = useState({
    debugMode: false,
    maintenanceMode: false,
    apiTimeout: 30,
    itemsPerPage: 20,
    autoSave: true,
    versionCheck: true,
    errorReporting: true,
    performanceMetrics: false
  })

  const [invoiceSettings, setInvoiceSettings] = useState({
    prefix: 'INV',
    nextNumber: 1001,
    footer: 'Thank you for your business!',
    terms: 'Payment due within 30 days',
    taxInclusive: true,
    showDiscount: true,
    showTax: true,
    logoPosition: 'left',
    paperSize: 'A4',
    defaultDueDays: 30
  })

  useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        department: user.department || 'Production',
        position: user.position || 'Team Member',
        joinDate: user.joinDate || new Date().toISOString().split('T')[0],
        avatar: user.avatar || `https://ui-avatars.com/api/?name=${user.name || 'User'}&background=3B82F6&color=fff&bold=true&size=128`,
        bio: user.bio || 'Passionate about creating quality products and delivering exceptional results.',
        skills: user.skills || ['Production Planning', 'Quality Control', 'Team Leadership'],
        emergencyContact: user.emergencyContact || '',
        address: user.address || '',
        birthDate: user.birthDate || '1990-01-01'
      }))
    }
    
    loadSavedSettings()
  }, [user])

  const loadSavedSettings = () => {
    // Load all settings from localStorage
    const savedCompany = localStorage.getItem('companySettings')
    if (savedCompany) {
      const parsed = JSON.parse(savedCompany)
      // Ensure workingHours exists
      if (!parsed.workingHours) {
        parsed.workingHours = { start: '09:00', end: '18:00' }
      }
      // Ensure socialMedia exists
      if (!parsed.socialMedia) {
        parsed.socialMedia = { facebook: '', instagram: '', linkedin: '', twitter: '' }
      }
      setCompanySettings(parsed)
    }
    
    const savedNotifications = localStorage.getItem('notificationSettings')
    if (savedNotifications) {
      setNotificationSettings(JSON.parse(savedNotifications))
    }
    
    const savedBackup = localStorage.getItem('backupSettings')
    if (savedBackup) {
      setBackupSettings(JSON.parse(savedBackup))
    }

    const savedAppearance = localStorage.getItem('appearanceSettings')
    if (savedAppearance) {
      setAppearanceSettings(JSON.parse(savedAppearance))
    }

    const savedAdvanced = localStorage.getItem('advancedSettings')
    if (savedAdvanced) {
      setAdvancedSettings(JSON.parse(savedAdvanced))
    }

    const savedInvoice = localStorage.getItem('invoiceSettings')
    if (savedInvoice) {
      setInvoiceSettings(JSON.parse(savedInvoice))
    }
  }

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value })
  }

  const handleCompanyChange = (e) => {
    const { name, value } = e.target
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setCompanySettings(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent] || {}),
          [child]: value
        }
      }))
    } else {
      setCompanySettings(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleNotificationChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setNotificationSettings({ ...notificationSettings, [e.target.name]: value })
  }

  const handleBackupChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setBackupSettings({ ...backupSettings, [e.target.name]: value })
  }

  const handleAppearanceChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setAppearanceSettings({ ...appearanceSettings, [e.target.name]: value })
  }

  const handleAdvancedChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setAdvancedSettings({ ...advancedSettings, [e.target.name]: value })
  }

  const handleInvoiceChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setInvoiceSettings({ ...invoiceSettings, [e.target.name]: value })
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size must be less than 2MB')
        return
      }
      
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file')
        return
      }

      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUploadPhoto = async () => {
    if (!selectedFile) return

    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      setProfileData(prev => ({
        ...prev,
        avatar: previewUrl
      }))
      
      toast.success('Profile picture updated successfully')
      setShowPhotoModal(false)
      setSelectedFile(null)
      setPreviewUrl('')
    } catch (error) {
      toast.error('Failed to upload image')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    
    if (profileData.newPassword && profileData.newPassword !== profileData.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    if (profileData.newPassword && profileData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      toast.success('Profile updated successfully')
      
      setProfileData({
        ...profileData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error) {
      toast.error('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleCompanySubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('companySettings', JSON.stringify(companySettings))
    toast.success('Company settings saved successfully')
  }

  const handleNotificationSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings))
    toast.success('Notification preferences saved')
  }

  const handleBackupSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('backupSettings', JSON.stringify(backupSettings))
    toast.success('Backup settings saved')
  }

  const handleAppearanceSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('appearanceSettings', JSON.stringify(appearanceSettings))
    toast.success('Appearance settings saved')
    if (appearanceSettings.theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else if (appearanceSettings.theme === 'light') {
      document.documentElement.classList.remove('dark')
    }
  }

  const handleAdvancedSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('advancedSettings', JSON.stringify(advancedSettings))
    toast.success('Advanced settings saved')
  }

  const handleInvoiceSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('invoiceSettings', JSON.stringify(invoiceSettings))
    toast.success('Invoice settings saved')
  }

  const handleBackupNow = () => {
    toast.loading('Creating backup...', { id: 'backup' })
    setTimeout(() => {
      setBackupSettings(prev => ({
        ...prev,
        lastBackup: new Date().toISOString()
      }))
      toast.success('Backup created successfully', { id: 'backup' })
    }, 2000)
  }

  const handleRestoreBackup = () => {
    if (window.confirm('Restore from backup? Current data will be overwritten.')) {
      toast.success('Restore initiated')
    }
  }

  const handleDeleteAccount = async () => {
    if (window.confirm('⚠️ WARNING: This will permanently delete your account and all associated data. This action cannot be undone. Are you absolutely sure?')) {
      toast.success('Account deletion request submitted')
      setTimeout(() => logout(), 2000)
    }
  }

  const handleExportData = () => {
    const data = {
      profile: {
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        department: profileData.department
      },
      settings: {
        company: companySettings,
        notifications: notificationSettings,
        backup: backupSettings,
        appearance: appearanceSettings,
        advanced: advancedSettings,
        invoice: invoiceSettings
      }
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `smartstitch-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    toast.success('Settings exported successfully')
  }

  const handleImportData = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result)
          if (data.settings?.company) {
            const importedCompany = data.settings.company
            // Ensure workingHours exists
            if (!importedCompany.workingHours) {
              importedCompany.workingHours = { start: '09:00', end: '18:00' }
            }
            if (!importedCompany.socialMedia) {
              importedCompany.socialMedia = { facebook: '', instagram: '', linkedin: '', twitter: '' }
            }
            setCompanySettings(importedCompany)
          }
          if (data.settings?.notifications) setNotificationSettings(data.settings.notifications)
          if (data.settings?.backup) setBackupSettings(data.settings.backup)
          if (data.settings?.appearance) setAppearanceSettings(data.settings.appearance)
          if (data.settings?.advanced) setAdvancedSettings(data.settings.advanced)
          if (data.settings?.invoice) setInvoiceSettings(data.settings.invoice)
          toast.success('Settings imported successfully')
        } catch (error) {
          toast.error('Invalid backup file')
        }
      }
      reader.readAsText(file)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  }

  const primaryColors = [
    { name: 'Blue', value: 'blue', class: 'bg-blue-500' },
    { name: 'Purple', value: 'purple', class: 'bg-purple-500' },
    { name: 'Green', value: 'green', class: 'bg-green-500' },
    { name: 'Red', value: 'red', class: 'bg-red-500' },
    { name: 'Orange', value: 'orange', class: 'bg-orange-500' },
    { name: 'Pink', value: 'pink', class: 'bg-pink-500' }
  ]

  if (!user) return <Loader />

  return (
    <Background>
      <div className="min-h-screen p-4 sm:p-6 lg:p-8">
        {/* Header with Gradient */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl"
        >
          <div className="absolute inset-0 bg-grid-white/[0.1] bg-[length:16px_16px]" />
          <div className="relative z-10">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-white/20 p-3 backdrop-blur-sm">
                <Cog6ToothIcon className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-4xl font-bold">Settings</h1>
                <p className="mt-2 text-blue-100">
                  Customize your experience and manage your account preferences
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-blue-100">
              <ClockIcon className="h-4 w-4" />
              Last updated: {new Date().toLocaleString()}
            </div>
          </div>
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        </motion.div>

        {/* Settings Navigation Tabs */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-wrap gap-2 rounded-2xl bg-white/50 p-2 backdrop-blur-xl dark:bg-gray-800/50"
        >
          <TabButton 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')}
            icon={<UserCircleIcon className="h-5 w-5" />}
            label="Profile"
          />
          <TabButton 
            active={activeTab === 'company'} 
            onClick={() => setActiveTab('company')}
            icon={<BuildingOfficeIcon className="h-5 w-5" />}
            label="Company"
          />
          <TabButton 
            active={activeTab === 'notifications'} 
            onClick={() => setActiveTab('notifications')}
            icon={<BellIcon className="h-5 w-5" />}
            label="Notifications"
          />
          <TabButton 
            active={activeTab === 'appearance'} 
            onClick={() => setActiveTab('appearance')}
            icon={<PaintBrushIcon className="h-5 w-5" />}
            label="Appearance"
          />
          <TabButton 
            active={activeTab === 'invoice'} 
            onClick={() => setActiveTab('invoice')}
            icon={<DocumentCheckIcon className="h-5 w-5" />}
            label="Invoice"
          />
          <TabButton 
            active={activeTab === 'backup'} 
            onClick={() => setActiveTab('backup')}
            icon={<ServerIcon className="h-5 w-5" />}
            label="Backup"
          />
          <TabButton 
            active={activeTab === 'advanced'} 
            onClick={() => setActiveTab('advanced')}
            icon={<CommandLineIcon className="h-5 w-5" />}
            label="Advanced"
          />
        </motion.div>

        {/* Profile Settings Tab */}
        {activeTab === 'profile' && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 lg:grid-cols-3"
          >
            {/* Profile Card */}
            <motion.div variants={itemVariants} className="lg:col-span-1">
              <div className="group relative overflow-hidden rounded-3xl bg-white shadow-xl transition-all hover:shadow-2xl dark:bg-gray-800">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 transition-opacity group-hover:opacity-100" />
                
                {/* Cover Image */}
                <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600" />
                
                {/* Avatar */}
                <div className="relative -mt-16 flex justify-center px-6">
                  <div className="relative">
                    <div className="h-32 w-32 overflow-hidden rounded-2xl border-4 border-white shadow-xl dark:border-gray-800">
                      {profileData.avatar ? (
                        <img 
                          src={profileData.avatar} 
                          alt={profileData.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-4xl font-bold text-white">
                          {profileData.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                      )}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowPhotoModal(true)}
                      className="absolute -bottom-2 -right-2 rounded-full bg-blue-600 p-2 text-white shadow-lg transition hover:bg-blue-700"
                    >
                      <CameraIcon className="h-5 w-5" />
                    </motion.button>
                  </div>
                </div>

                {/* Profile Info */}
                <div className="px-6 pb-6 pt-4 text-center">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {profileData.name || 'User Name'}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {profileData.position} • {profileData.department}
                  </p>
                  
                  {/* Stats */}
                  <div className="mt-4 grid grid-cols-3 gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                    <div>
                      <p className="text-2xl font-bold text-blue-600">156</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Orders</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-600">98%</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Success</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">12</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Projects</p>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                    {profileData.bio}
                  </p>

                  {/* Skills */}
                  <div className="mt-4">
                    <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profileData.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Personal Information Form */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <div className="rounded-3xl bg-white p-6 shadow-xl dark:bg-gray-800">
                <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
                  Personal Information
                </h2>
                
                <form onSubmit={handleProfileSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <UserIcon className="h-4 w-4" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={profileData.name}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <EnvelopeIcon className="h-4 w-4" />
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={profileData.email}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <DevicePhoneMobileIcon className="h-4 w-4" />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <BuildingOfficeIcon className="h-4 w-4" />
                        Department
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={profileData.department}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <BriefcaseIcon className="h-4 w-4" />
                        Position
                      </label>
                      <input
                        type="text"
                        name="position"
                        value={profileData.position}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <CalendarIcon className="h-4 w-4" />
                        Join Date
                      </label>
                      <input
                        type="date"
                        name="joinDate"
                        value={profileData.joinDate}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <CalendarIcon className="h-4 w-4" />
                        Birth Date
                      </label>
                      <input
                        type="date"
                        name="birthDate"
                        value={profileData.birthDate}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <MapPinIcon className="h-4 w-4" />
                        Address
                      </label>
                      <textarea
                        name="address"
                        value={profileData.address}
                        onChange={handleProfileChange}
                        rows="2"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                        placeholder="Enter your address"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <DocumentTextIcon className="h-4 w-4" />
                        Bio
                      </label>
                      <textarea
                        name="bio"
                        value={profileData.bio}
                        onChange={handleProfileChange}
                        rows="3"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <PhoneIcon className="h-4 w-4" />
                        Emergency Contact
                      </label>
                      <input
                        type="tel"
                        name="emergencyContact"
                        value={profileData.emergencyContact}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                        placeholder="Emergency contact number"
                      />
                    </div>
                  </div>

                  {/* Password Change Section */}
                  <div className="rounded-xl bg-gray-50 p-6 dark:bg-gray-700/50">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                      <KeyIcon className="h-5 w-5 text-blue-500" />
                      Change Password
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Current Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="currentPassword"
                            value={profileData.currentPassword}
                            onChange={handleProfileChange}
                            className="w-full rounded-xl border border-gray-200 bg-white p-3 pr-10 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                          >
                            {showPassword ? '👁️' : '👁️‍🗨️'}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          New Password
                        </label>
                        <input
                          type="password"
                          name="newPassword"
                          value={profileData.newPassword}
                          onChange={handleProfileChange}
                          className="w-full rounded-xl border border-gray-200 bg-white p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                          minLength="6"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          name="confirmPassword"
                          value={profileData.confirmPassword}
                          onChange={handleProfileChange}
                          className={`w-full rounded-xl border p-3 transition focus:outline-none focus:ring-2 dark:bg-gray-800 dark:text-white ${
                            profileData.confirmPassword && profileData.newPassword !== profileData.confirmPassword
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                              : 'border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 dark:border-gray-600'
                          }`}
                        />
                        {profileData.confirmPassword && profileData.newPassword !== profileData.confirmPassword && (
                          <p className="mt-1 text-sm text-red-500">Passwords do not match</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-lg font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Updating...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <CheckCircleIcon className="h-5 w-5" />
                        Update Profile
                      </div>
                    )}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Company Settings Tab */}
        {activeTab === 'company' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white p-6 shadow-xl dark:bg-gray-800"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 p-3 text-white">
                <BuildingOfficeIcon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Company Settings
              </h2>
            </div>
            
            <form onSubmit={handleCompanySubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Basic Information */}
                <div className="col-span-2">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                    Basic Information
                  </h3>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Company Name
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={companySettings.companyName}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Business Type
                  </label>
                  <select
                    name="businessType"
                    value={companySettings.businessType}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="manufacturing">Manufacturing</option>
                    <option value="retail">Retail</option>
                    <option value="wholesale">Wholesale</option>
                    <option value="service">Service Provider</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Registration Number
                  </label>
                  <input
                    type="text"
                    name="registrationNumber"
                    value={companySettings.registrationNumber}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="GST/PAN/TAN"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Tax ID
                  </label>
                  <input
                    type="text"
                    name="taxId"
                    value={companySettings.taxId}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="Tax identification number"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Founded Year
                  </label>
                  <input
                    type="number"
                    name="foundedYear"
                    value={companySettings.foundedYear}
                    onChange={handleCompanyChange}
                    min="1900"
                    max={new Date().getFullYear()}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Number of Employees
                  </label>
                  <input
                    type="number"
                    name="employees"
                    value={companySettings.employees}
                    onChange={handleCompanyChange}
                    min="1"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                {/* Contact Information */}
                <div className="col-span-2 mt-4">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                    Contact Information
                  </h3>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <EnvelopeIcon className="h-4 w-4" />
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={companySettings.email}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="company@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <DevicePhoneMobileIcon className="h-4 w-4" />
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={companySettings.phone}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="+91 12345 67890"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <GlobeAltIcon className="h-4 w-4" />
                    Website
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={companySettings.website}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="https://example.com"
                  />
                </div>

                <div className="col-span-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <MapPinIcon className="h-4 w-4" />
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={companySettings.address}
                    onChange={handleCompanyChange}
                    rows="3"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="Enter company address"
                  />
                </div>

                {/* Financial Settings */}
                <div className="col-span-2 mt-4">
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                    <CurrencyDollarIcon className="h-5 w-5 text-green-500" />
                    Financial Settings
                  </h3>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    GST Rate (%)
                  </label>
                  <input
                    type="number"
                    name="gstRate"
                    value={companySettings.gstRate}
                    onChange={handleCompanyChange}
                    min="0"
                    max="100"
                    step="0.1"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Currency
                  </label>
                  <select
                    name="currency"
                    value={companySettings.currency}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Fiscal Year Start
                  </label>
                  <input
                    type="date"
                    name="fiscalYearStart"
                    value={companySettings.fiscalYearStart}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                {/* Working Hours */}
                <div className="col-span-2 mt-4">
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                    <ClockIcon className="h-5 w-5 text-blue-500" />
                    Working Hours
                  </h3>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Start Time
                  </label>
                  <input
                    type="time"
                    name="workingHours.start"
                    value={companySettings.workingHours?.start || '09:00'}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    End Time
                  </label>
                  <input
                    type="time"
                    name="workingHours.end"
                    value={companySettings.workingHours?.end || '18:00'}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                {/* Social Media */}
                <div className="col-span-2 mt-4">
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                    <GlobeAltIcon className="h-5 w-5 text-purple-500" />
                    Social Media
                  </h3>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <span className="text-blue-600">f</span>
                    Facebook
                  </label>
                  <input
                    type="url"
                    name="socialMedia.facebook"
                    value={companySettings.socialMedia?.facebook || ''}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="https://facebook.com/company"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <span className="text-pink-600">📷</span>
                    Instagram
                  </label>
                  <input
                    type="url"
                    name="socialMedia.instagram"
                    value={companySettings.socialMedia?.instagram || ''}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="https://instagram.com/company"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <span className="text-blue-700">in</span>
                    LinkedIn
                  </label>
                  <input
                    type="url"
                    name="socialMedia.linkedin"
                    value={companySettings.socialMedia?.linkedin || ''}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="https://linkedin.com/company"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <span className="text-blue-400">🐦</span>
                    Twitter
                  </label>
                  <input
                    type="url"
                    name="socialMedia.twitter"
                    value={companySettings.socialMedia?.twitter || ''}
                    onChange={handleCompanyChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="https://twitter.com/company"
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-lg font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700"
              >
                <div className="flex items-center justify-center gap-2">
                  <DocumentCheckIcon className="h-5 w-5" />
                  Save Company Settings
                </div>
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white p-6 shadow-xl dark:bg-gray-800"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 p-3 text-white">
                <BellIcon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Notification Preferences
              </h2>
            </div>
            
            <form onSubmit={handleNotificationSubmit}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { id: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
                  { id: 'pushNotifications', label: 'Push Notifications', desc: 'Browser push notifications' },
                  { id: 'desktopNotifications', label: 'Desktop Notifications', desc: 'System desktop notifications' },
                  { id: 'orderUpdates', label: 'Order Updates', desc: 'Get notified about order status changes' },
                  { id: 'inventoryAlerts', label: 'Inventory Alerts', desc: 'Low stock notifications' },
                  { id: 'paymentReminders', label: 'Payment Reminders', desc: 'Reminders for pending payments' },
                  { id: 'weeklyReports', label: 'Weekly Reports', desc: 'Receive weekly performance reports' },
                  { id: 'smsAlerts', label: 'SMS Alerts', desc: 'Get text message alerts' },
                  { id: 'workerUpdates', label: 'Worker Updates', desc: 'Notifications about worker activities' },
                  { id: 'productionAlerts', label: 'Production Alerts', desc: 'Production milestone notifications' },
                  { id: 'systemAlerts', label: 'System Alerts', desc: 'System maintenance and updates' },
                  { id: 'marketingEmails', label: 'Marketing Emails', desc: 'Promotional and marketing emails' }
                ].map((item) => {
                  return (
                    <div key={item.id} className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{item.label}</h3>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                      </div>
                      
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          name={item.id}
                          checked={notificationSettings[item.id]}
                          onChange={handleNotificationChange}
                          className="peer sr-only"
                        />
                        <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
                      </label>
                    </div>
                  )
                })}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-lg font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700"
              >
                <div className="flex items-center justify-center gap-2">
                  <CheckCircleIcon className="h-5 w-5" />
                  Save Notification Preferences
                </div>
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white p-6 shadow-xl dark:bg-gray-800"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 p-3 text-white">
                <PaintBrushIcon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Appearance Settings
              </h2>
            </div>
            
            <form onSubmit={handleAppearanceSubmit} className="space-y-6">
              {/* Theme Selection */}
              <div>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Theme</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    { id: 'light', name: 'Light', icon: SunIcon, bg: 'bg-yellow-400' },
                    { id: 'dark', name: 'Dark', icon: MoonIcon, bg: 'bg-blue-900' },
                    { id: 'system', name: 'System', icon: CogIcon, bg: 'bg-gray-500' }
                  ].map((theme) => {
                    const Icon = theme.icon
                    return (
                      <label
                        key={theme.id}
                        className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                          appearanceSettings.theme === theme.id
                            ? 'border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/20'
                            : 'border-gray-200 hover:border-blue-200 dark:border-gray-700 dark:hover:border-gray-600'
                        }`}
                      >
                        <input
                          type="radio"
                          name="theme"
                          value={theme.id}
                          checked={appearanceSettings.theme === theme.id}
                          onChange={handleAppearanceChange}
                          className="hidden"
                        />
                        <div className="flex flex-col items-center gap-2">
                          <div className={`rounded-full ${theme.bg} p-3 text-white`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{theme.name}</span>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* Primary Color */}
              <div>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Primary Color</h3>
                <div className="flex flex-wrap gap-3">
                  {primaryColors.map((color) => (
                    <label
                      key={color.value}
                      className={`cursor-pointer rounded-full transition-all ${
                        appearanceSettings.primaryColor === color.value
                          ? 'scale-110 ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-800'
                          : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="primaryColor"
                        value={color.value}
                        checked={appearanceSettings.primaryColor === color.value}
                        onChange={handleAppearanceChange}
                        className="hidden"
                      />
                      <div className={`h-10 w-10 rounded-full ${color.class}`} title={color.name} />
                    </label>
                  ))}
                </div>
              </div>

              {/* Layout Settings */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Font Size
                  </label>
                  <select
                    name="fontSize"
                    value={appearanceSettings.fontSize}
                    onChange={handleAppearanceChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Border Radius
                  </label>
                  <select
                    name="borderRadius"
                    value={appearanceSettings.borderRadius}
                    onChange={handleAppearanceChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="small">Small (4px)</option>
                    <option value="medium">Medium (8px)</option>
                    <option value="large">Large (12px)</option>
                  </select>
                </div>
              </div>

              {/* Toggle Options */}
              <div className="space-y-3">
                {[
                  { id: 'sidebarCollapsed', label: 'Collapsed Sidebar', desc: 'Keep sidebar collapsed by default' },
                  { id: 'denseMode', label: 'Dense Mode', desc: 'Show more content with reduced spacing' },
                  { id: 'animationsEnabled', label: 'Enable Animations', desc: 'Show smooth transitions and effects' }
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{item.label}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        name={item.id}
                        checked={appearanceSettings[item.id]}
                        onChange={handleAppearanceChange}
                        className="peer sr-only"
                      />
                      <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
                    </label>
                  </div>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-lg font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700"
              >
                <div className="flex items-center justify-center gap-2">
                  <PaintBrushIcon className="h-5 w-5" />
                  Apply Appearance Settings
                </div>
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Invoice Settings Tab */}
        {activeTab === 'invoice' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white p-6 shadow-xl dark:bg-gray-800"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 p-3 text-white">
                <DocumentCheckIcon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Invoice Settings
              </h2>
            </div>
            
            <form onSubmit={handleInvoiceSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Invoice Prefix
                  </label>
                  <input
                    type="text"
                    name="prefix"
                    value={invoiceSettings.prefix}
                    onChange={handleInvoiceChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="INV"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Next Invoice Number
                  </label>
                  <input
                    type="number"
                    name="nextNumber"
                    value={invoiceSettings.nextNumber}
                    onChange={handleInvoiceChange}
                    min="1"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Default Due Days
                  </label>
                  <input
                    type="number"
                    name="defaultDueDays"
                    value={invoiceSettings.defaultDueDays}
                    onChange={handleInvoiceChange}
                    min="1"
                    max="365"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Paper Size
                  </label>
                  <select
                    name="paperSize"
                    value={invoiceSettings.paperSize}
                    onChange={handleInvoiceChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="A4">A4</option>
                    <option value="Letter">Letter</option>
                    <option value="Legal">Legal</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Logo Position
                  </label>
                  <select
                    name="logoPosition"
                    value={invoiceSettings.logoPosition}
                    onChange={handleInvoiceChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                      { id: 'taxInclusive', label: 'Tax Inclusive' },
                      { id: 'showDiscount', label: 'Show Discount' },
                      { id: 'showTax', label: 'Show Tax' }
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                        <span className="font-medium text-gray-900 dark:text-white">{item.label}</span>
                        <label className="relative inline-flex cursor-pointer items-center">
                          <input
                            type="checkbox"
                            name={item.id}
                            checked={invoiceSettings[item.id]}
                            onChange={handleInvoiceChange}
                            className="peer sr-only"
                          />
                          <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Footer Text
                  </label>
                  <input
                    type="text"
                    name="footer"
                    value={invoiceSettings.footer}
                    onChange={handleInvoiceChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="Thank you for your business!"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Terms & Conditions
                  </label>
                  <textarea
                    name="terms"
                    value={invoiceSettings.terms}
                    onChange={handleInvoiceChange}
                    rows="4"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                    placeholder="Payment due within 30 days"
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-lg font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700"
              >
                <div className="flex items-center justify-center gap-2">
                  <DocumentCheckIcon className="h-5 w-5" />
                  Save Invoice Settings
                </div>
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Backup & Security Tab */}
        {activeTab === 'backup' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white p-6 shadow-xl dark:bg-gray-800"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-red-500 to-orange-500 p-3 text-white">
                <ServerIcon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Backup & Security
              </h2>
            </div>
            
            {/* Backup Status Cards */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white">
                <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-white/10 blur-2xl transition-all group-hover:scale-150" />
                <div className="relative z-10">
                  <h3 className="text-lg font-semibold">Manual Backup</h3>
                  <p className="mt-1 text-sm text-blue-100">Create a manual backup of all your data</p>
                  {backupSettings.lastBackup && (
                    <p className="mt-2 text-xs text-blue-200">
                      Last backup: {new Date(backupSettings.lastBackup).toLocaleString()}
                    </p>
                  )}
                  <button
                    onClick={handleBackupNow}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-blue-600 transition hover:bg-blue-50"
                  >
                    <CloudArrowUpIcon className="h-5 w-5" />
                    Backup Now
                  </button>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 p-6 text-white">
                <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-white/10 blur-2xl transition-all group-hover:scale-150" />
                <div className="relative z-10">
                  <h3 className="text-lg font-semibold">Restore Backup</h3>
                  <p className="mt-1 text-sm text-purple-100">Restore from a previous backup</p>
                  <p className="mt-2 text-xs text-purple-200">
                    Available backups: 3
                  </p>
                  <button
                    onClick={handleRestoreBackup}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-purple-600 transition hover:bg-purple-50"
                  >
                    <CloudArrowUpIcon className="h-5 w-5 rotate-180" />
                    Restore
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={handleBackupSubmit} className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Auto Backup Settings
              </h3>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Backup Frequency
                  </label>
                  <select
                    name="backupFrequency"
                    value={backupSettings.backupFrequency}
                    onChange={handleBackupChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Backup Time
                  </label>
                  <input
                    type="time"
                    name="backupTime"
                    value={backupSettings.backupTime}
                    onChange={handleBackupChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Retention (days)
                  </label>
                  <input
                    type="number"
                    name="retentionDays"
                    value={backupSettings.retentionDays}
                    onChange={handleBackupChange}
                    min="1"
                    max="365"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Backup Location
                  </label>
                  <select
                    name="backupLocation"
                    value={backupSettings.backupLocation}
                    onChange={handleBackupChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  >
                    <option value="local">Local Storage</option>
                    <option value="cloud">Cloud Storage</option>
                    <option value="both">Both</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                      { id: 'autoBackup', label: 'Enable Auto Backup' },
                      { id: 'includeMedia', label: 'Include Media Files' },
                      { id: 'compressBackup', label: 'Compress Backup' }
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                        <span className="font-medium text-gray-900 dark:text-white">{item.label}</span>
                        <label className="relative inline-flex cursor-pointer items-center">
                          <input
                            type="checkbox"
                            name={item.id}
                            checked={backupSettings[item.id]}
                            onChange={handleBackupChange}
                            className="peer sr-only"
                          />
                          <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-lg font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700"
              >
                <div className="flex items-center justify-center gap-2">
                  <DocumentCheckIcon className="h-5 w-5" />
                  Save Backup Settings
                </div>
              </motion.button>
            </form>

            {/* Data Export/Import */}
            <div className="mt-8 rounded-xl bg-gray-50 p-6 dark:bg-gray-700/50">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                <FolderIcon className="h-5 w-5 text-blue-500" />
                Data Export/Import
              </h3>
              
              <div className="flex flex-wrap gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleExportData}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition hover:from-blue-600 hover:to-blue-700"
                >
                  <ArrowDownTrayIcon className="h-5 w-5" />
                  Export Settings
                </motion.button>
                
                <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-gray-500 to-gray-600 px-6 py-3 font-semibold text-white shadow-lg transition hover:from-gray-600 hover:to-gray-700">
                  <ArrowUpTrayIcon className="h-5 w-5" />
                  Import Settings
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </motion.div>
        )}

        {/* Advanced Settings Tab */}
        {activeTab === 'advanced' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white p-6 shadow-xl dark:bg-gray-800"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 p-3 text-white">
                <CommandLineIcon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Advanced Settings
              </h2>
            </div>
            
            <form onSubmit={handleAdvancedSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    API Timeout (seconds)
                  </label>
                  <input
                    type="number"
                    name="apiTimeout"
                    value={advancedSettings.apiTimeout}
                    onChange={handleAdvancedChange}
                    min="5"
                    max="120"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Items Per Page
                  </label>
                  <input
                    type="number"
                    name="itemsPerPage"
                    value={advancedSettings.itemsPerPage}
                    onChange={handleAdvancedChange}
                    min="10"
                    max="100"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-700/50 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { id: 'autoSave', label: 'Auto Save', desc: 'Automatically save changes while editing' },
                  { id: 'versionCheck', label: 'Version Check', desc: 'Check for updates automatically' },
                  { id: 'errorReporting', label: 'Error Reporting', desc: 'Send anonymous error reports' },
                  { id: 'performanceMetrics', label: 'Performance Metrics', desc: 'Track and display performance data' },
                  { id: 'debugMode', label: 'Debug Mode', desc: 'Show debug information (developers only)' },
                  { id: 'maintenanceMode', label: 'Maintenance Mode', desc: 'Put system in maintenance mode' }
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{item.label}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        name={item.id}
                        checked={advancedSettings[item.id]}
                        onChange={handleAdvancedChange}
                        className="peer sr-only"
                      />
                      <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
                    </label>
                  </div>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-lg font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700"
              >
                <div className="flex items-center justify-center gap-2">
                  <Cog6ToothIcon className="h-5 w-5" />
                  Save Advanced Settings
                </div>
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Danger Zone - Only for Admin */}
        {user?.role === 'admin' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <div className="rounded-3xl border-2 border-red-200 bg-white p-6 shadow-xl dark:border-red-900 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-gradient-to-br from-red-500 to-red-600 p-3 text-white">
                  <ShieldExclamationIcon className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold text-red-600 dark:text-red-400">
                  Danger Zone
                </h2>
              </div>
              
              <div className="mt-4 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete Account</h3>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleDeleteAccount}
                  className="whitespace-nowrap rounded-xl bg-gradient-to-r from-red-500 to-red-600 px-6 py-3 font-semibold text-white shadow-lg transition hover:from-red-600 hover:to-red-700"
                >
                  Delete Account
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Photo Upload Modal */}
      <AnimatePresence>
        {showPhotoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowPhotoModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-gray-800"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="mb-4 text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Upload Profile Picture
              </h3>

              <div className="mb-6 flex flex-col items-center">
                <div className="relative mb-4">
                  <div className="h-32 w-32 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 shadow-xl">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                    ) : profileData.avatar ? (
                      <img src={profileData.avatar} alt={profileData.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-white">
                        {profileData.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>
                  
                  <div className="absolute -bottom-2 -right-2 rounded-full bg-green-500 p-1">
                    <div className="h-3 w-3 rounded-full bg-white" />
                  </div>
                </div>

                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2 text-blue-600 transition hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30">
                    <CameraIcon className="h-5 w-5" />
                    <span>Choose a file</span>
                  </div>
                </label>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  JPG, PNG or GIF (Max 2MB)
                </p>
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleUploadPhoto}
                  disabled={!selectedFile || loading}
                  className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-3 font-semibold text-white shadow-lg transition hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Uploading...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <CloudArrowUpIcon className="h-5 w-5" />
                      Upload
                    </div>
                  )}
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setShowPhotoModal(false)
                    setSelectedFile(null)
                    setPreviewUrl('')
                  }}
                  className="flex-1 rounded-xl bg-gray-200 px-4 py-3 font-semibold text-gray-800 transition hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                >
                  Cancel
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Background>
  )
}

// Helper Icons
const BriefcaseIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
  </svg>
)

const DocumentTextIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
)

const PhoneIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
  </svg>
)

// Tab Button Component
const TabButton = ({ active, onClick, icon, label }) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
      active
        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700/50'
    }`}
  >
    {icon}
    {label}
  </motion.button>
)

export default Settings