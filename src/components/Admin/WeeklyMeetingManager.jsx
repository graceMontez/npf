import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'

export default function WeeklyMeetingManager({ semesterId }) {
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({
    meeting_week: 1,
    meeting_date: '',
    topic: '',
    speaker: '',
  })
  const [semester, setSemester] = useState(null)

  useEffect(() => {
    if (semesterId) {
      fetchSemester()
      fetchMeetings()
    }
  }, [semesterId])

  const fetchSemester = async () => {
    try {
      const { data, error } = await supabase
        .from('semesters')
        .select('*')
        .eq('id', semesterId)
        .single()
      if (error) throw error
      setSemester(data)
    } catch (error) {
      console.error('Error fetching semester:', error)
    }
  }

  const fetchMeetings = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('weekly_meetings')
        .select('*')
        .eq('semester_id', semesterId)
        .order('meeting_week', { ascending: true })
      
      if (error) throw error
      setMeetings(data || [])
      
      // Auto-set next week number
      if (data && data.length > 0) {
        const nextWeek = Math.max(...data.map(m => m.meeting_week)) + 1
        setFormData(prev => ({ ...prev, meeting_week: nextWeek }))
      }
    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateMeeting = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    
    try {
      // Check if a meeting with this week number already exists
      const existing = meetings.find(m => m.meeting_week === formData.meeting_week)
      if (existing) {
        setMessage(`⚠️ Week ${formData.meeting_week} already exists. Please use a different week number.`)
        setLoading(false)
        return
      }

      const { error } = await supabase
        .from('weekly_meetings')
        .insert([{
          semester_id: semesterId,
          meeting_week: formData.meeting_week,
          meeting_date: formData.meeting_date,
          topic: formData.topic || null,
          speaker: formData.speaker || null,
        }])

      if (error) throw error

      setMessage(`✅ Week ${formData.meeting_week} meeting created!`)
      setShowAddModal(false)
      setFormData({
        meeting_week: formData.meeting_week + 1,
        meeting_date: '',
        topic: '',
        speaker: '',
      })
      fetchMeetings()
    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteMeeting = async (id) => {
    if (!confirm('Delete this meeting?')) return
    try {
      const { error } = await supabase
        .from('weekly_meetings')
        .delete()
        .eq('id', id)
      if (error) throw error
      setMessage('✅ Meeting deleted.')
      fetchMeetings()
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const getNextWeekNumber = () => {
    if (meetings.length === 0) return 1
    return Math.max(...meetings.map(m => m.meeting_week)) + 1
  }

  return (
    <div>
      {/* Header with Add Button */}
      <div className="flex justify-between items-center mb-3">
        <div>
          <h4 className="font-medium text-gray-700 text-sm">📅 Weekly Meetings</h4>
          {semester && (
            <p className="text-xs text-gray-400">{semester.name}</p>
          )}
        </div>
        <button
          onClick={() => {
            setFormData(prev => ({ 
              ...prev, 
              meeting_week: getNextWeekNumber(),
              meeting_date: '',
              topic: '',
              speaker: '',
            }))
            setShowAddModal(true)
          }}
          className="px-3 py-1.5 bg-[#008200] text-white text-xs rounded-lg hover:bg-[#006400] transition-all"
        >
          + Add Meeting
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-2 rounded-lg text-xs mb-3 ${
          message.includes('✅')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : message.includes('⚠️')
            ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      {/* Meetings List */}
      {loading ? (
        <div className="p-4 text-center text-gray-400 text-sm">Loading meetings...</div>
      ) : meetings.length === 0 ? (
        <div className="p-4 text-center text-gray-400 text-sm border border-dashed border-gray-300 rounded-lg">
          No weekly meetings scheduled yet.
          <br />
          <span className="text-xs">Click "Add Meeting" to create one.</span>
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="flex justify-between items-center p-3 rounded-lg border border-gray-200 bg-white hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#008200]/10 text-[#008200] flex items-center justify-center font-bold text-sm">
                  {meeting.meeting_week}
                </span>
                <div>
                  <p className="font-medium text-gray-800 text-sm">
                    Week {meeting.meeting_week}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(meeting.meeting_date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                  {meeting.topic && (
                    <p className="text-xs text-gray-600">📖 {meeting.topic}</p>
                  )}
                  {meeting.speaker && (
                    <p className="text-xs text-gray-500">🎤 {meeting.speaker}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDeleteMeeting(meeting.id)}
                className="px-2.5 py-1 bg-red-50 text-red-500 text-xs rounded-lg hover:bg-red-100 transition-all"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Meeting Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Add Weekly Meeting</h3>
                {semester && (
                  <p className="text-xs text-gray-500">{semester.name}</p>
                )}
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateMeeting}>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Week Number *
                  </label>
                  <input
                    type="number"
                    value={formData.meeting_week}
                    onChange={(e) => setFormData({ ...formData, meeting_week: parseInt(e.target.value) })}
                    min={1}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Next available: {getNextWeekNumber()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting Date *
                  </label>
                  <input
                    type="date"
                    value={formData.meeting_date}
                    onChange={(e) => setFormData({ ...formData, meeting_date: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Topic (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="e.g., Faith in Action"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Speaker (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.speaker}
                    onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
                    placeholder="e.g., Pastor John"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Add Meeting'}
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