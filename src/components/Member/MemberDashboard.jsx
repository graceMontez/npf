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

const WAVE_PATH = 'M0,0 H300 V70 C230,120 200,35 130,80 C75,115 50,60 0,95 Z'

function DetailRow({ label, value, last }) {
  return (
    <div className={`flex items-baseline justify-between py-2 ${last ? '' : 'border-b border-[#62AF50]/20'}`}>
      <span className="text-[11px] font-bold text-gray-800 flex-shrink-0">{label}:</span>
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
            <svg viewBox="0 0 300 460" className="absolute top-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '210px' }}>
              <g transform="translate(0,10)">
                <path d={WAVE_PATH} fill="#62AF50" />
              </g>
              <path d={WAVE_PATH} fill="#1C2733" />
            </svg>

            <div className="absolute top-4 left-5 flex items-center gap-2">
              <img src="/logo.jpg" alt="NPF" className="w-6 h-6 rounded-full object-cover border border-white" />
              <div className="text-white leading-tight">
                <p className="font-bold text-sm">NPF</p>
                <p className="text-[9px] text-gray-300">National Prayer Foundation</p>
              </div>
            </div>

            <div className="absolute top-14 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full border-[5px] border-white bg-gray-100 shadow-md overflow-hidden flex items-center justify-center">
              {profile?.photo_url ? (
                <img src={profile.photo_url} alt={profile?.full_name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-[#62AF50]">{getInitials(profile?.full_name)}</span>
              )}
            </div>

            <div className="pt-[168px] px-5 text-center">
              <p className="text-xl font-extrabold text-gray-900 leading-tight">
                <span className="font-extrabold">{first}</span>{' '}
                <span className="font-normal">{rest}</span>
              </p>
              <span
                className={`inline-block mt-2 text-white text-[10px] font-bold tracking-widest px-4 py-1 rounded-full ${
                  isAlumni ? 'bg-gray-500' : 'bg-[#62AF50]'
                }`}
              >
                {isAlumni ? 'ALUMNI' : 'MEMBER'}
              </span>
            </div>

            <div className="px-6 mt-4">
              <DetailRow label="Program" value={profile?.program_of_study} />
              <DetailRow label="Index No" value={profile?.index_number} />
              <DetailRow label="Level" value={profile?.level_of_study} />
              <DetailRow label="Residence" value={profile?.residence} />
              <DetailRow label="Contact" value={profile?.contact_number} last />
            </div>

            <div className="absolute bottom-3 left-0 right-0 text-center">
              <p className="text-[10px] text-gray-400 italic">"Keep on Keeping on" · Tap to flip →</p>
            </div>
          </div>

          {/* BACK */}
          <div
            style={{ backfaceVisibility: 'hidden', position: 'absolute', inset: 0, transform: 'rotateY(180deg)' }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
          >
            <svg viewBox="0 0 300 460" className="absolute top-0 left-0 w-full" preserveAspectRatio="none" style={{ height: '170px' }}>
              <g transform="translate(0,10)">
                <path d="M0,0 H300 V60 C220,100 180,30 100,70 C55,92 30,58 0,85 Z" fill="#62AF50" />
              </g>
              <path d="M0,0 H300 V60 C220,100 180,30 100,70 C55,92 30,58 0,85 Z" fill="#1C2733" />
            </svg>

            <div className="pt-8 text-center relative">
              <img src="/logo.jpg" alt="NPF" className="w-8 h-8 rounded-full object-cover border-2 border-white mx-auto mb-2" />
              <p className="text-white font-bold text-sm">National Prayer Foundation</p>
            </div>

            <div className="px-6 mt-8">
              <DetailRow label="Denomination" value={profile?.denomination} />
              <DetailRow label="Email" value={profile?.email} last />
            </div>

            <div className="flex flex-col items-center mt-4">
              <img src={qrSrc} alt="QR code with contact details" className="w-20 h-20 rounded-lg border border-gray-200" />
              <p className="text-[9px] text-gray-400 mt-1">Scan for contact details</p>
            </div>

            <p className="px-6 text-[10px] text-gray-400 text-center leading-relaxed mt-4">
              This card is property of NPF and must be presented for verification at fellowship events.
            </p>

            <div className="absolute bottom-3 left-0 right-0 text-center">
              <p className="text-[10px] text-gray-400 italic">← Tap to flip back</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function MemberDashboard() {
  const { profile, signOut } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#008200] px-4 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="NPF" className="w-10 h-10 rounded-full object-cover border-2 border-white" />
            <div>
              <h1 className="text-xl font-bold text-white">NPF</h1>
              <p className="text-xs text-gray-300">National Prayer Foundation</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="px-4 py-2 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-all text-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        {/* Welcome Card */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">Welcome, {profile?.full_name || 'Member'}! 👋</h2>
          <p className="text-gray-500 text-sm italic mt-1">"Keep on Keeping on"</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500">Email</p>
              <p className="font-medium text-gray-800">{profile?.email}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500">Denomination</p>
              <p className="font-medium text-gray-800">{profile?.denomination || 'Not specified'}</p>
            </div>
          </div>
        </div>

        {/* Member ID Card */}
        <IDCard profile={profile} />

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">📖</div>
            <h3 className="font-semibold text-gray-800">My Profile</h3>
            <p className="text-sm text-gray-500">View your profile information</p>
            <button className="mt-3 text-[#008200] text-sm font-medium hover:underline">
              View Profile →
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-semibold text-gray-800">Attendance</h3>
            <p className="text-sm text-gray-500">Check your attendance history</p>
            <button className="mt-3 text-[#008200] text-sm font-medium hover:underline">
              View Attendance →
            </button>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
          <div className="max-w-4xl mx-auto flex justify-around py-3">
            <button className="text-[#008200] font-medium text-sm">Home</button>
            <button className="text-gray-400 text-sm">Profile</button>
            <button className="text-gray-400 text-sm">Attendance</button>
          </div>
        </div>
      </div>
    </div>
  )
}