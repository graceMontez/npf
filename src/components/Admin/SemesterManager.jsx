import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import WeeklyMeetingManager from './WeeklyMeetingManager'

export default function SemesterManager() {
  const [semesters, setSemesters] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [expandedSemester, setExpandedSemester] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    academic_year: '',
    semester_number: 1,
    start_date: '',
    end_date: '',
  })

  useEffect(() => {
    fetchSemesters()
  }, [])

  const fetchSemesters = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('semesters')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      setSemesters(data || [])
    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSemester = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Set all semesters as inactive first
      await supabase
        .from('semesters')
        .update({ is_active: false })
        .neq('is_active', false)

      const { error } = await supabase
        .from('semesters')
        .insert([{
          name: formData.name,
          academic_year: formData.academic_year,
          semester_number: formData.semester_number,
          start_date: formData.start_date,
          end_date: formData.end_date,
          is_active: true,
        }])

      if (error) throw error

      setMessage('✅ Semester created!')
      setShowAddModal(false)
      setFormData({
        name: '',
        academic_year: '',
        semester_number: 1,
        start_date: '',
        end_date: '',
      })
      fetchSemesters()
    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (id, currentStatus) => {
    try {
      if (!currentStatus) {
        await supabase
          .from('semesters')
          .update({ is_active: false })
          .neq('is_active', false)
      }

      const { error } = await supabase
        .from('semesters')
        .update({ is_active: !currentStatus })
        .eq('id', id)

      if (error) throw error
      setMessage(`✅ Semester ${!currentStatus ? 'activated' : 'deactivated'}`)
      fetchSemesters()
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this semester? This will also delete all associated meetings.')) return
    try {
      const { error } = await supabase
        .from('semesters')
        .delete()
        .eq('id', id)
      if (error) throw error
      setMessage('✅ Semester deleted.')
      fetchSemesters()
      if (expandedSemester === id) setExpandedSemester(null)
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const toggleExpand = (semesterId) => {
    if (expandedSemester === semesterId) {
      setExpandedSemester(null)
    } else {
      setExpandedSemester(semesterId)
    }
  }

  const activeSemester = semesters.find(s => s.is_active)

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">📚 Semester Management</h2>
          <p className="text-sm text-gray-500">Manage academic semesters and weekly meetings</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all text-sm"
        >
          + New Semester
        </button>
      </div>

      {message && (
        <div className={`p-3 rounded-xl text-sm mb-4 ${
          message.includes('✅')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading...</div>
      ) : semesters.length === 0 ? (
        <div className="p-8 text-center text-gray-500">No semesters created yet</div>
      ) : (
        <div className="space-y-3">
          {semesters.map((semester) => (
            <div key={semester.id} className="border rounded-xl overflow-hidden">
              {/* Semester Header */}
              <div
                className={`p-4 transition-all cursor-pointer ${
                  semester.is_active
                    ? 'border-green-300 bg-green-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
                onClick={() => toggleExpand(semester.id)}
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-800">{semester.name}</h3>
                      {semester.is_active && (
                        <span className="px-2 py-0.5 bg-green-500 text-white text-[10px] rounded-full font-medium">
                          Active
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {expandedSemester === semester.id ? '▲' : '▼'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {semester.academic_year} • Semester {semester.semester_number}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(semester.start_date).toLocaleDateString()} → {new Date(semester.end_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleExpand(semester.id)
                      }}
                      className={`px-3 py-1 text-xs rounded-lg transition-all ${
                        expandedSemester === semester.id
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      }`}
                    >
                      📅 {expandedSemester === semester.id ? 'Hide' : 'View'} Meetings
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleToggleActive(semester.id, semester.is_active)
                      }}
                      className={`px-3 py-1 text-xs rounded-lg transition-all ${
                        semester.is_active
                          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {semester.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(semester.id)
                      }}
                      className="px-3 py-1 bg-red-100 text-red-600 text-xs rounded-lg hover:bg-red-200 transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              {/* Weekly Meetings Section - expanded */}
              {expandedSemester === semester.id && (
                <div className="p-4 bg-gray-50 border-t border-gray-200">
                  <WeeklyMeetingManager semesterId={semester.id} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Active Semester Summary */}
      {activeSemester && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
          <p className="text-sm font-medium text-green-800">
            ✅ Current Active Semester: <span className="font-bold">{activeSemester.name}</span>
          </p>
          <p className="text-xs text-green-600">
            {new Date(activeSemester.start_date).toLocaleDateString()} → {new Date(activeSemester.end_date).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Add Semester Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-800">Create New Semester</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateSemester}>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Semester Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., 2025-2026 2nd Semester"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Academic Year *
                  </label>
                  <input
                    type="text"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                    placeholder="e.g., 2025-2026"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Semester Number *
                  </label>
                  <select
                    value={formData.semester_number}
                    onChange={(e) => setFormData({ ...formData, semester_number: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                  >
                    <option value={1}>1st Semester</option>
                    <option value={2}>2nd Semester</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date *
                    </label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Semester'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}