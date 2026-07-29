import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabaseClient'

export default function AttendanceHistory() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAttendanceHistory()
  }, [])

  const fetchAttendanceHistory = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('attendance_records')
        .select(`
          id,
          checked_in_at,
          weekly_meetings!inner (
            meeting_week,
            meeting_date,
            semesters!inner (
              name,
              academic_year
            )
          )
        `)
        .eq('member_id', profile.id)
        .order('checked_in_at', { ascending: false })

      if (error) throw error
      setAttendanceRecords(data || [])
    } catch (error) {
      console.error('Error fetching attendance history:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#008200]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#008200] px-4 py-3 shadow-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-white hover:bg-white/20 p-2 rounded-lg transition-all"
            >
              ←
            </button>
            <h1 className="text-white font-bold">📋 Attendance History</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <div>
              <h2 className="font-semibold text-gray-800">All Check-ins</h2>
              <p className="text-xs text-gray-500">Total: {attendanceRecords.length} sessions</p>
            </div>
          </div>

          {attendanceRecords.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p className="text-4xl mb-2">📋</p>
              <p>No attendance records yet</p>
              <button
                onClick={() => navigate('/dashboard')}
                className="mt-3 text-[#008200] text-sm hover:underline"
              >
                ← Back to Dashboard
              </button>
            </div>
          ) : (
            <div className="divide-y">
              {attendanceRecords.map((record) => (
                <div key={record.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-800">
                      {record.weekly_meetings?.semesters?.name || 'Unknown Semester'}
                    </p>
                    <p className="text-sm text-gray-500">
                      Week {record.weekly_meetings?.meeting_week}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-green-600 font-medium">
                      ✅ Checked in
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(record.checked_in_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Back Button */}
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-[#008200] text-sm font-medium hover:underline"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}