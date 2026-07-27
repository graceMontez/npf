import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'

export default function AttendanceSessionManager() {
  const { profile } = useAuth()
  const [sessions, setSessions] = useState([])
  const [activeSession, setActiveSession] = useState(null)
  const [showNewSession, setShowNewSession] = useState(false)
  const [sessionName, setSessionName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchSessions()
    checkActiveSession()
  }, [])

  const fetchSessions = async () => {
    const { data } = await supabase
      .from('attendance_sessions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
    setSessions(data || [])
  }

  const checkActiveSession = async () => {
    const { data } = await supabase
      .from('attendance_sessions')
      .select('*')
      .eq('status', 'active')
      .maybeSingle()
    setActiveSession(data)
  }

  const launchSession = async () => {
    if (!sessionName.trim()) {
      setMessage('⚠️ Please enter a session name')
      return
    }

    if (activeSession) {
      setMessage('⚠️ There is already an active session. Close it first.')
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('attendance_sessions')
        .insert([{
          session_name: sessionName,
          session_date: new Date().toISOString().split('T')[0],
          status: 'active',
          created_by: profile.id
        }])
        .select()
        .single()

      if (error) throw error

      setActiveSession(data)
      setSessionName('')
      setShowNewSession(false)
      setMessage(`✅ Session "${sessionName}" launched!`)
      fetchSessions()
    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const closeSession = async () => {
    if (!confirm('Close this session?')) return

    try {
      const { error } = await supabase
        .from('attendance_sessions')
        .update({ status: 'closed' })
        .eq('id', activeSession.id)

      if (error) throw error

      setActiveSession(null)
      setMessage('✅ Session closed.')
      fetchSessions()
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">📋 Attendance Sessions</h2>
          <p className="text-sm text-gray-500">Launch and manage attendance sessions</p>
        </div>
        {!activeSession && (
          <button
            onClick={() => setShowNewSession(true)}
            className="px-4 py-2 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all text-sm"
          >
            + Launch Session
          </button>
        )}
      </div>

      {activeSession && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold text-green-800">🟢 Active Session</p>
              <p className="text-sm text-green-700">{activeSession.session_name}</p>
              <p className="text-xs text-green-600">
                Started: {new Date(activeSession.created_at).toLocaleString()}
              </p>
            </div>
            <button
              onClick={closeSession}
              className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all text-sm"
            >
              Close Session
            </button>
          </div>
        </div>
      )}

      {message && (
        <div className={`p-3 rounded-xl text-sm mb-4 ${
          message.includes('✅')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      {showNewSession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Launch New Session</h3>
            <input
              type="text"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              placeholder="e.g., Sunday Service - Week 3"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none mb-4"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && launchSession()}
            />
            <div className="flex gap-3">
              <button
                onClick={launchSession}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all disabled:opacity-50"
              >
                {loading ? 'Launching...' : 'Launch Session'}
              </button>
              <button
                onClick={() => setShowNewSession(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Recent Sessions</h3>
        {sessions.length === 0 ? (
          <p className="text-sm text-gray-400">No sessions yet</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={`flex justify-between items-center p-3 rounded-xl border ${
                  session.status === 'active'
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-100 bg-gray-50'
                }`}
              >
                <div>
                  <p className="font-medium text-gray-800">{session.session_name}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(session.created_at).toLocaleDateString()} • 
                    {session.status === 'active' ? '🟢 Active' : '🔒 Closed'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    window.location.href = `/admin/attendance/${session.id}`
                  }}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs hover:bg-blue-200 transition-colors"
                >
                  View Sheet
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}