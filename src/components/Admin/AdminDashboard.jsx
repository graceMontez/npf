import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import MembersManagement from './MembersManagement'
import AdminManagement from './AdminManagement'
import PendingApprovals from './PendingApprovals'
import AttendanceSessionManager from './AttendanceSessionManager'

export default function AdminDashboard() {
  const { signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('pending')

  const tabs = [
    { id: 'pending', label: '⏳ Pending', icon: '⏳' },
    { id: 'members', label: '👥 Members', icon: '👥' },
    { id: 'admins', label: '🛡️ Admins', icon: '🛡️' },
    { id: 'attendance', label: '📋 Attendance', icon: '📋' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#008200] px-4 py-3 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="NPF" className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-md" />
            <div>
              <h1 className="text-lg font-bold text-white">NPF Admin</h1>
              <p className="text-[10px] text-gray-300">National Prayer Foundation</p>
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

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-[61px] z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium transition-all relative whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-[#008200]'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#008200] rounded-full"></span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-4">
        {activeTab === 'pending' && <PendingApprovals />}
        {activeTab === 'members' && <MembersManagement />}
        {activeTab === 'admins' && <AdminManagement />}
        {activeTab === 'attendance' && <AttendanceSessionManager />}
      </div>
    </div>
  )
}