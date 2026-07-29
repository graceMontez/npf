import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabaseClient'

function getInitials(name) {
  if (!name) return '?'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
}

function splitName(name) {
  if (!name) return { first: 'Member', rest: '' }
  const parts = name.trim().split(/\s+/)
  return { first: parts[0], rest: parts.slice(1).join(' ') }
}

const WAVE_TOP = 'M0,0 H300 V50 C220,90 80,110 0,150 Z'
const WAVE_TOP_ALT = 'M0,0 H300 V150 C220,110 80,90 0,50 Z'

function DetailRow({ label, value, last }) {
  return (
    <div className={`flex items-baseline justify-between py-1.5 ${last ? '' : 'border-b border-[#62AF50]/15'}`}>
      <span className="text-[10px] font-semibold text-gray-700 flex-shrink-0 uppercase tracking-wide">{label}:</span>
      <span className="text-xs text-gray-600 text-right ml-3">{value || 'Not specified'}</span>
    </div>
  )
}

function IDCard({ profile }) {
  const [flipped, setFlipped] = useState(false)
  const { first, rest } = splitName(profile?.full_name)
  const isAlumni = profile?.membership_status === 'alumni'
  const qrData = encodeURIComponent(
    `Email: ${profile?.email || 'N/A'}\nContact: ${profile?.contact_number || 'N/A'}`
  )
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=4&data=${qrData}`

  return (
    <div className="mb-6">
      <div style={{ perspective: '1200px' }} className="max-w-sm mx-auto">
        <div
          onClick={() => setFlipped((f) => !f)}
          style={{
            position: 'relative',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.6s',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            cursor: 'pointer',
            minHeight: '540px',
          }}
        >
          {/* FRONT */}
          <div
            style={{ backfaceVisibility: 'hidden', position: 'absolute', inset: 0 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
          >
            <svg viewBox="0 0 300 460" className="absolute top-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '220px' }}>
              <g transform="translate(0,10)">
                <path d={WAVE_TOP} fill="#62AF50" />
              </g>
              <path d={WAVE_TOP} fill="#1C2733" />
            </svg>

            <div className="absolute top-3 left-4 flex items-center gap-2 z-10">
              <img src="/logo.jpg" alt="NPF" className="w-5 h-5 rounded-full object-cover border border-white" />
              <div className="text-white leading-tight">
                <p className="font-bold text-xs">NPF</p>
                <p className="text-[7px] text-gray-300">National Prayer Foundation</p>
              </div>
            </div>

            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-35 h-35 rounded-full border-[6px] border-white bg-gray-100 shadow-xl overflow-hidden flex items-center justify-center z-10">
              {profile?.photo_url ? (
                <img src={profile.photo_url} alt={profile?.full_name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-[#62AF50]">{getInitials(profile?.full_name)}</span>
              )}
            </div>

            <div className="pt-44 px-5 text-center relative z-10">
              <p className="text-lg font-extrabold text-gray-900 leading-tight">
                <span>{first}</span>{' '}
                <span className="font-normal">{rest}</span>
              </p>
              <span
                className={`inline-block mt-1.5 text-white text-[9px] font-bold tracking-widest px-3 py-0.5 rounded-full shadow-md ${
                  isAlumni ? 'bg-gray-500' : 'bg-[#62AF50]'
                }`}
              >
                {isAlumni ? 'ALUMNI' : 'MEMBER'}
              </span>
            </div>

            <div className="px-5 mt-2 relative z-10">
              <DetailRow label="Program" value={profile?.program_of_study} />
              <DetailRow label="Index No" value={profile?.index_number} />
              <DetailRow label="Level" value={profile?.level_of_study} />
              <DetailRow label="Residence" value={profile?.residence} />
              <DetailRow label="Contact" value={profile?.contact_number} last />
            </div>

            <svg viewBox="0 0 300 460" className="absolute bottom-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '90px', transform: 'scaleY(-1)' }}>
              <g transform="translate(0,10)">
                <path d={WAVE_TOP} fill="#62AF50" />
              </g>
              <path d={WAVE_TOP} fill="#1C2733" />
            </svg>

            <div className="absolute bottom-1.5 left-0 right-0 text-center z-10">
              <p className="text-[7px] text-white/70 font-medium tracking-wider">✦ KEEP ON KEEPING ON ✦</p>
            </div>
          </div>

          {/* BACK */}
          <div
            style={{ backfaceVisibility: 'hidden', position: 'absolute', inset: 0, transform: 'rotateY(180deg)' }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
          >
            <svg viewBox="0 0 300 460" className="absolute top-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '190px' }}>
              <g transform="translate(0,10)">
                <path d={WAVE_TOP_ALT} fill="#62AF50" />
              </g>
              <path d={WAVE_TOP_ALT} fill="#1C2733" />
            </svg>

            <div className="pt-14 text-center relative z-10">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm mx-auto flex items-center justify-center border-2 border-white">
                <img src="/logo.jpg" alt="NPF" className="w-7 h-7 rounded-full object-cover" />
              </div>
              <p className="text-white font-bold text-xs mt-1.5">National Prayer Foundation</p>
            </div>

            <div className="px-5 mt-4 relative z-10">
              <DetailRow label="Denomination" value={profile?.denomination} />
              <DetailRow label="Email" value={profile?.email} last />
            </div>

            <div className="flex flex-col items-center mt-3 relative z-10">
              <div className="bg-white p-1 rounded-lg shadow-md">
                <img src={qrSrc} alt="QR code" className="w-14 h-14 rounded" />
              </div>
              <p className="text-[7px] text-gray-400 mt-1 tracking-wider">SCAN FOR CONTACT</p>
            </div>

            <p className="px-5 text-[8px] text-gray-400 text-center leading-relaxed mt-2 relative z-10">
              This card is property of NPF and must be presented for verification at fellowship events.
            </p>

            <svg viewBox="0 0 300 460" className="absolute bottom-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '90px', transform: 'scaleY(-1)' }}>
              <g transform="translate(0,10)">
                <path d={WAVE_TOP_ALT} fill="#62AF50" />
              </g>
              <path d={WAVE_TOP_ALT} fill="#1C2733" />
            </svg>

            <div className="absolute bottom-1.5 left-0 right-0 text-center z-10">
              <p className="text-[6px] text-white/50">← tap to flip back</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function MemberDashboard() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [semesterAttendance, setSemesterAttendance] = useState([])
  const [attendanceLoading, setAttendanceLoading] = useState(true)
  const [recentAttendance, setRecentAttendance] = useState([])

  useEffect(() => {
    if (profile?.id) {
      fetchSemesterAttendance()
      fetchRecentAttendance()
    }
  }, [profile])

  const fetchSemesterAttendance = async () => {
    setAttendanceLoading(true)
    try {
      const { data, error } = await supabase
        .from('member_semester_attendance')
        .select('*')
        .eq('member_id', profile.id)
        .order('semester_name', { ascending: false })

      if (error) throw error
      setSemesterAttendance(data || [])
    } catch (error) {
      console.error('Error fetching attendance:', error)
    } finally {
      setAttendanceLoading(false)
    }
  }

  const fetchRecentAttendance = async () => {
    try {
      const { data, error } = await supabase
        .from('attendance_records')
        .select(`
          id,
          checked_in_at,
          weekly_meetings!inner (
            meeting_week,
            meeting_date,
            semester_id,
            semesters!inner (
              name,
              academic_year
            )
          )
        `)
        .eq('member_id', profile.id)
        .order('checked_in_at', { ascending: false })
        .limit(5)

      if (error) throw error
      setRecentAttendance(data || [])
    } catch (error) {
      console.error('Error fetching recent attendance:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-28">
      {/* Header */}
      <div className="bg-[#008200] px-4 py-4 shadow-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="NPF" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md" />
            <div>
              <h1 className="text-lg font-bold text-white">NPF</h1>
              <p className="text-[10px] text-gray-300">
                Welcome, {profile?.full_name?.split(' ')[0] || 'Member'}!
              </p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="px-4 py-2 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-all text-xs backdrop-blur-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        <IDCard profile={profile} />

        {/* Quick Actions */}
        <div className="space-y-4">
          {/* Semester Attendance Card */}
          <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">📋</span>
              <div>
                <h3 className="font-semibold text-gray-800 text-base">My Attendance</h3>
                <p className="text-xs text-gray-500">Semester attendance record</p>
              </div>
            </div>
            
            {attendanceLoading ? (
              <div className="text-center text-gray-400 text-sm py-4">Loading...</div>
            ) : semesterAttendance.length === 0 ? (
              <div className="text-center text-gray-400 text-sm py-4">No semester records yet</div>
            ) : (
              <div className="space-y-3">
                {semesterAttendance.map((record) => {
                  const percentage = record.total_meetings > 0 
                    ? Math.round((record.attended_meetings / record.total_meetings) * 100) 
                    : 0
                  return (
                    <div key={record.semester_id} className="bg-gray-50 rounded-xl p-3">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-gray-700 truncate max-w-[150px]">
                          {record.semester_name}
                        </span>
                        <span className={`text-sm font-bold flex-shrink-0 ${
                          percentage >= 70 ? 'text-green-600' :
                          percentage >= 40 ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {record.attended_meetings}/{record.total_meetings}
                        </span>
                      </div>
                      {/* Progress Bar - Fixed width with overflow hidden */}
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${
                            percentage >= 70 ? 'bg-green-500' :
                            percentage >= 40 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                        <span>{percentage}% attendance</span>
                        <span>{record.attended_meetings} of {record.total_meetings} meetings</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            
            <button 
              onClick={() => navigate('/attendance-history')}
              className="mt-4 w-full py-3 bg-[#008200]/10 text-[#008200] text-sm font-medium rounded-xl hover:bg-[#008200]/20 transition-all active:scale-95"
            >
              View Full History →
            </button>
          </div>

          {/* Edit Profile Card */}
          <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">✏️</span>
              <div>
                <h3 className="font-semibold text-gray-800 text-base">Edit Profile</h3>
                <p className="text-xs text-gray-500">Update your details</p>
              </div>
            </div>
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 mb-3">
              <p className="text-xs text-amber-700">
                ⚠️ Update your details for your card to be fully updated
              </p>
            </div>
            <button
              onClick={() => navigate('/profile/edit')}
              className="w-full py-3 bg-[#008200] text-white text-sm font-medium rounded-xl hover:bg-[#006400] transition-all active:scale-95"
            >
              Edit Profile →
            </button>
          </div>
        </div>

        {/* Recent Attendance History */}
        {recentAttendance.length > 0 && (
          <div className="mt-4 bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">🕐 Recent Check-ins</h3>
            <div className="space-y-2">
              {recentAttendance.map((record) => (
                <div key={record.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 font-medium truncate">
                      {record.weekly_meetings?.semesters?.name || 'Unknown Semester'}
                    </p>
                    <p className="text-xs text-gray-400">
                      Week {record.weekly_meetings?.meeting_week}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <p className="text-xs text-green-600 font-medium">✅ Checked in</p>
                    <p className="text-[10px] text-gray-400">
                      {new Date(record.checked_in_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Navigation - Android Optimized */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-4xl mx-auto flex justify-around items-center py-2">
            <button 
              onClick={() => navigate('/dashboard')}
              className="flex-1 flex flex-col items-center gap-0.5 py-2 text-[#008200] font-medium text-xs"
            >
              <span className="text-2xl">🏠</span>
              <span>Home</span>
            </button>
            <button
              onClick={() => navigate('/profile/edit')}
              className="flex-1 flex flex-col items-center gap-0.5 py-2 text-gray-400 text-xs hover:text-[#008200] transition-colors"
            >
              <span className="text-2xl">👤</span>
              <span>Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}