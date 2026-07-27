import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'

export default function AttendanceScanner() {
  const { sessionId } = useParams()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [members, setMembers] = useState([])
  const [attendance, setAttendance] = useState({})
  const [loading, setLoading] = useState(true)
  const [scanInput, setScanInput] = useState('')
  const [message, setMessage] = useState('')
  const [session, setSession] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [recentScans, setRecentScans] = useState([])
  const inputRef = useRef(null)

  useEffect(() => {
    fetchSessionAndMembers()
    setTimeout(() => inputRef.current?.focus(), 500)
  }, [sessionId])

  const fetchSessionAndMembers = async () => {
    setLoading(true)
    try {
      const { data: sessionData } = await supabase
        .from('attendance_sessions')
        .select('*')
        .eq('id', sessionId)
        .single()
      setSession(sessionData)

      if (sessionData?.status === 'closed') {
        setMessage('⚠️ This session is already closed.')
      }

      const { data: membersData } = await supabase
        .from('profiles')
        .select('id, full_name, email, npf_number, index_number, denomination, photo_url')
        .eq('is_approved', true)
        .order('full_name')
      setMembers(membersData || [])

      const { data: attendanceData } = await supabase
        .from('attendance_records')
        .select('member_id')
        .eq('session_id', sessionId)

      const attendanceMap = {}
      attendanceData?.forEach(record => {
        attendanceMap[record.member_id] = true
      })
      setAttendance(attendanceMap)

    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleScan = async (input) => {
    const value = input.trim().toUpperCase()
    if (!value) return

    setScanInput('')

    if (session?.status === 'closed') {
      setMessage('⚠️ This session is already closed.')
      return
    }

    const member = members.find(
      m => m.npf_number?.toUpperCase() === value || 
           m.index_number?.toUpperCase() === value
    )

    if (!member) {
      setMessage('❌ Member not found. Check NPF/Index number.')
      playSound(false)
      return
    }

    if (attendance[member.id]) {
      setMessage(`⏳ ${member.full_name} already checked in`)
      playSound(false)
      return
    }

    try {
      const { error } = await supabase
        .from('attendance_records')
        .insert([{
          session_id: sessionId,
          member_id: member.id,
          check_in_method: 'scan',
          scanned_by: profile.id
        }])

      if (error) throw error

      setAttendance(prev => ({ ...prev, [member.id]: true }))
      setRecentScans(prev => [{ name: member.full_name, time: new Date() }, ...prev].slice(0, 10))
      setMessage(`✅ ${member.full_name} checked in!`)
      playSound(true)

    } catch (error) {
      setMessage('❌ ' + error.message)
      playSound(false)
    }
  }

  const playSound = (success) => {
    try {
      const audio = new Audio(
        success 
          ? 'https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3'
          : 'https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3'
      )
      audio.volume = 0.3
      audio.play()
    } catch (e) {}
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleScan(scanInput)
    }
  }

  const filteredMembers = members.filter(m =>
    m.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.npf_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.index_number?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const presentCount = Object.values(attendance).filter(Boolean).length

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#008200]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#008200] px-4 py-3 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-white font-bold">📋 Attendance Scanner</h1>
            <p className="text-xs text-gray-300">{session?.session_name}</p>
          </div>
          <button
            onClick={() => navigate('/admin')}
            className="px-3 py-1.5 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all text-sm"
          >
            Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                session?.status === 'active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                <span className={`w-2 h-2 rounded-full ${session?.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></span>
                {session?.status === 'active' ? 'Active' : 'Closed'}
              </span>
              <span className="ml-3 text-sm text-gray-600">
                {presentCount} / {members.length} checked in
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {new Date(session?.created_at).toLocaleDateString()}
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div 
              className="bg-[#008200] h-2 rounded-full transition-all duration-300" 
              style={{ width: `${members.length > 0 ? (presentCount / members.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                📷 Scan NPF Number or Index Number
              </label>
              <input
                ref={inputRef}
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Scan or type NPF-XXXXXX or index number..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none text-lg font-mono"
                disabled={session?.status === 'closed'}
                autoFocus
              />
            </div>
            <button
              onClick={() => handleScan(scanInput)}
              disabled={session?.status === 'closed'}
              className="px-6 py-3 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all disabled:opacity-50 text-lg"
            >
              🔍
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            💡 Scan using a barcode scanner or type manually. Press Enter to submit.
          </p>
        </div>

        {message && (
          <div className={`p-3 rounded-xl text-sm mb-4 ${
            message.includes('✅')
              ? 'bg-green-50 text-green-700 border border-green-200'
              : message.includes('⏳')
              ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {recentScans.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
            <h3 className="text-sm font-medium text-gray-500 mb-2">🕐 Recent Check-ins</h3>
            <div className="flex flex-wrap gap-2">
              {recentScans.map((scan, index) => (
                <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  ✅ {scan.name}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h3 className="font-semibold text-gray-800">👥 Attendance Sheet</h3>
            <input
              type="text"
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none w-full sm:w-48"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">NPF Number</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Index</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredMembers.map((member, index) => {
                  const isPresent = attendance[member.id]
                  return (
                    <tr key={member.id} className={isPresent ? 'bg-green-50' : 'hover:bg-gray-50'}>
                      <td className="px-4 py-3 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-4 py-3 text-sm font-mono font-bold text-[#008200]">
                        {member.npf_number || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">{member.full_name}</td>
                      <td className="px-4 py-3 text-sm font-mono text-gray-600">
                        {member.index_number || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                          isPresent
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {isPresent ? '✅ Present' : '⏳ Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {!isPresent && session?.status === 'active' && (
                          <button
                            onClick={() => handleScan(member.npf_number || member.index_number || '')}
                            className="px-3 py-1 bg-[#008200] text-white text-xs rounded-lg hover:bg-[#006400] transition-colors"
                          >
                            Check In
                          </button>
                        )}
                        {isPresent && (
                          <span className="text-xs text-green-600">✓ Checked in</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}