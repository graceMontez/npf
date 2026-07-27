import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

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

// Minimal clean waves - shorter height, positioned correctly
const TOP_WAVE = 'M0,20 Q75,5 150,20 T300,15 L300,120 Q200,140 100,110 T0,130 Z'
const TOP_WAVE_OVERLAY = 'M0,40 Q80,25 160,40 T300,35 L300,130 Q200,150 100,120 T0,150 Z'
const BOTTOM_WAVE = 'M0,0 Q80,20 160,0 T300,15 L300,50 Q200,65 100,40 T0,60 Z'

// Back side
const TOP_WAVE_BACK = 'M0,15 Q90,0 180,15 T300,10 L300,110 Q200,130 100,100 T0,120 Z'
const TOP_WAVE_BACK_OVERLAY = 'M0,35 Q100,20 200,35 T300,30 L300,120 Q200,140 100,110 T0,140 Z'
const BOTTOM_WAVE_BACK = 'M0,0 Q75,15 150,0 T300,10 L300,45 Q200,60 100,35 T0,55 Z'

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
            {/* Top Wave - shorter, sits behind content */}
            <svg viewBox="0 0 300 160" className="absolute top-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '150px' }}>
              <path d={TOP_WAVE} fill="#62AF50" />
              <path d={TOP_WAVE_OVERLAY} fill="#1C2733" opacity="0.9" />
            </svg>

            <div className="absolute top-3 left-4 flex items-center gap-2 z-10">
              <img src="/logo.jpg" alt="NPF" className="w-5 h-5 rounded-full object-cover border border-white" />
              <div className="text-white leading-tight">
                <p className="font-bold text-xs">NPF</p>
                <p className="text-[7px] text-gray-300">National Prayer Foundation</p>
              </div>
            </div>

            {/* Profile Photo - positioned correctly */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full border-[4px] border-white bg-gray-100 shadow-xl overflow-hidden flex items-center justify-center z-10">
              {profile?.photo_url ? (
                <img src={profile.photo_url} alt={profile?.full_name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-[#62AF50]">{getInitials(profile?.full_name)}</span>
              )}
            </div>

            {/* Content - adjusted spacing */}
            <div className="pt-36 px-5 text-center relative z-10">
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

            {/* Bottom Wave - shorter */}
            <svg viewBox="0 0 300 55" className="absolute bottom-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '50px' }}>
              <path d={BOTTOM_WAVE} fill="#62AF50" opacity="0.5" />
              <path d="M0,0 Q80,20 160,0 T300,15 L300,50 Q200,65 100,40 T0,60 Z" fill="#1C2733" opacity="0.8" />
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
            {/* Top Waves - back */}
            <svg viewBox="0 0 300 140" className="absolute top-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '130px' }}>
              <path d={TOP_WAVE_BACK} fill="#62AF50" />
              <path d={TOP_WAVE_BACK_OVERLAY} fill="#1C2733" opacity="0.9" />
            </svg>

            <div className="pt-8 text-center relative z-10">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm mx-auto flex items-center justify-center border-2 border-white">
                <img src="/logo.jpg" alt="NPF" className="w-7 h-7 rounded-full object-cover" />
              </div>
              <p className="text-white font-bold text-xs mt-1.5">National Prayer Foundation</p>
            </div>

            <div className="px-5 mt-6 relative z-10">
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

            {/* Bottom Waves - back */}
            <svg viewBox="0 0 300 50" className="absolute bottom-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '45px' }}>
              <path d={BOTTOM_WAVE_BACK} fill="#62AF50" opacity="0.5" />
              <path d="M0,0 Q75,15 150,0 T300,10 L300,45 Q200,60 100,35 T0,55 Z" fill="#1C2733" opacity="0.8" />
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

  const attendance = { present: 2, total: 4 }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#008200] px-4 py-3 shadow-md">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="NPF" className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-md" />
            <div>
              <h1 className="text-lg font-bold text-white">NPF</h1>
              <p className="text-[10px] text-gray-300">
                Welcome, {profile?.full_name || 'Member'}!
              </p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="px-3 py-1.5 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all text-xs backdrop-blur-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        <IDCard profile={profile} />

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Attendance */}
          <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-all duration-300">
            <div className="text-2xl mb-1">📋</div>
            <h3 className="font-semibold text-gray-800 text-sm">Attendance</h3>
            <p className="text-xs text-gray-500">Your attendance record</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-xl font-bold text-[#008200]">{attendance.present}</span>
              <span className="text-gray-400 text-xs">/ {attendance.total} sessions</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1 mt-1.5">
              <div 
                className="bg-[#008200] h-1 rounded-full transition-all duration-500" 
                style={{ width: `${(attendance.present / attendance.total) * 100}%` }}
              ></div>
            </div>
            <button className="mt-2 text-[#008200] text-xs font-medium hover:underline">
              View History →
            </button>
          </div>

          {/* Edit Profile */}
          <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-all duration-300">
            <div className="text-2xl mb-1">✏️</div>
            <h3 className="font-semibold text-gray-800 text-sm">Edit Profile</h3>
            <p className="text-xs text-gray-500">Update your details</p>
            <div className="mt-2 flex items-start gap-1.5 bg-amber-50 p-1.5 rounded-lg border border-amber-200">
              <span className="text-amber-500 text-xs">⚠️</span>
              <p className="text-[10px] text-amber-700 leading-relaxed">
                Update your details for your card to be fully updated
              </p>
            </div>
            <button className="mt-2 text-[#008200] text-xs font-medium hover:underline">
              Edit Profile →
            </button>
          </div>

          {/* Prayer Requests */}
          <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-all duration-300">
            <div className="text-2xl mb-1">🙏</div>
            <h3 className="font-semibold text-gray-800 text-sm">Prayer Requests</h3>
            <p className="text-xs text-gray-500">Share and view prayer needs</p>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
              3 active requests
            </div>
            <button className="mt-2 text-[#008200] text-xs font-medium hover:underline">
              View Requests →
            </button>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-4xl mx-auto flex justify-around py-2.5">
            <button className="text-[#008200] font-medium text-xs flex flex-col items-center gap-0">
              <span className="text-lg leading-none">🏠</span>
              <span>Home</span>
            </button>
            <button className="text-gray-400 text-xs flex flex-col items-center gap-0 hover:text-[#008200] transition-colors">
              <span className="text-lg leading-none">👤</span>
              <span>Profile</span>
            </button>
            <button className="text-gray-400 text-xs flex flex-col items-center gap-0 hover:text-[#008200] transition-colors">
              <span className="text-lg leading-none">📋</span>
              <span>Attendance</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}