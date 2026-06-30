import { useState, useEffect } from 'react'
import api from '../api'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import { motion } from 'framer-motion'
import { UserGroupIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'

const Workers = () => {
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    skill: 'tailor',
    hourlyWage: 0,
    isAvailable: true
  })

  useEffect(() => {
    fetchWorkers()
  }, [])

  const fetchWorkers = async () => {
    try {
      const { data } = await api.get('/workers')
      setWorkers(data)
    } catch (error) {
      console.error(error)
      toast.error('Failed to fetch workers')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.put(`/workers/${editingId}`, formData)
        toast.success('Worker updated')
      } else {
        await api.post('/workers', formData)
        toast.success('Worker added')
      }
      setShowModal(false)
      setEditingId(null)
      setFormData({
        name: '',
        skill: 'tailor',
        hourlyWage: 0,
        isAvailable: true
      })
      fetchWorkers()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (worker) => {
    setEditingId(worker._id)
    setFormData({
      name: worker.name,
      skill: worker.skill,
      hourlyWage: worker.hourlyWage,
      isAvailable: worker.isAvailable
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this worker?')) {
      try {
        await api.delete(`/workers/${id}`)
        toast.success('Worker deleted')
        fetchWorkers()
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete')
      }
    }
  }

  const toggleAvailability = async (id, currentStatus) => {
    try {
      await api.put(`/workers/${id}`, { isAvailable: !currentStatus })
      toast.success(`Worker marked as ${!currentStatus ? 'available' : 'unavailable'}`)
      fetchWorkers()
    } catch (error) {
      toast.error('Failed to update availability')
    }
  }

  const getSkillColor = (skill) => {
    switch(skill) {
      case 'cutter': return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100'
      case 'tailor': return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
      case 'finisher': return 'bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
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
        <h1 className="text-3xl font-bold dark:text-white">Workers Management</h1>
        <button
          onClick={() => {
            setEditingId(null)
            setFormData({
              name: '',
              skill: 'tailor',
              hourlyWage: 0,
              isAvailable: true
            })
            setShowModal(true)
          }}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          + Add Worker
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Total Workers</h3>
              <p className="text-3xl font-bold dark:text-white">{workers.length}</p>
            </div>
            <UserGroupIcon className="h-8 w-8 text-blue-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Available</h3>
              <p className="text-3xl font-bold text-green-600">
                {workers.filter(w => w.isAvailable).length}
              </p>
            </div>
            <CheckCircleIcon className="h-8 w-8 text-green-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Busy</h3>
              <p className="text-3xl font-bold text-yellow-600">
                {workers.filter(w => !w.isAvailable).length}
              </p>
            </div>
            <XCircleIcon className="h-8 w-8 text-yellow-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-500 dark:text-gray-400 text-sm">Avg Wage</h3>
              <p className="text-3xl font-bold dark:text-white">
                ₹{workers.length ? (workers.reduce((sum, w) => sum + w.hourlyWage, 0) / workers.length).toFixed(2) : 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Workers Table */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Skill</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Hourly Wage</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Assigned Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {workers.map((worker) => (
                <tr key={worker._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">{worker.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getSkillColor(worker.skill)}`}>
                      {worker.skill}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">₹{worker.hourlyWage}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => toggleAvailability(worker._id, worker.isAvailable)}
                      className={`px-2 py-1 rounded-full text-xs font-semibold transition-colors
                        ${worker.isAvailable 
                          ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100 hover:bg-green-200' 
                          : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100 hover:bg-red-200'}`}
                    >
                      {worker.isAvailable ? 'Available' : 'Busy'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap dark:text-white">
                    {worker.assignedOrder?.orderNumber || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(worker)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(worker._id)}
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
        {workers.length === 0 && (
          <div className="text-center py-12">
            <UserGroupIcon className="h-12 w-12 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No workers found</p>
          </div>
        )}
      </div>

      {/* Modal for Add/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold mb-4 dark:text-white">
              {editingId ? 'Edit Worker' : 'Add New Worker'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>
              
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Skill</label>
                <select
                  name="skill"
                  value={formData.skill}
                  onChange={handleChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="cutter">Cutter</option>
                  <option value="tailor">Tailor</option>
                  <option value="finisher">Finisher</option>
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Hourly Wage (₹)</label>
                <input
                  type="number"
                  name="hourlyWage"
                  value={formData.hourlyWage}
                  onChange={handleChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isAvailable"
                  checked={formData.isAvailable}
                  onChange={handleChange}
                  className="mr-2 rounded dark:bg-gray-700"
                  id="isAvailable"
                />
                <label htmlFor="isAvailable" className="text-gray-700 dark:text-gray-300">
                  Available for work
                </label>
              </div>
              
              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
                >
                  {editingId ? 'Update' : 'Add'}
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
    </motion.div>
  )
}

export default Workers