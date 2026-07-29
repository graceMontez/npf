import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import MembersManagement from './MembersManagement'
import AdminManagement from './AdminManagement'
import PendingApprovals from './PendingApprovals'
import AttendanceSessionManager from './AttendanceSessionManager'
import SemesterManager from './SemesterManager'

export default function AdminDashboard() {
  const { signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('pending')
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const tabs = [
    { id: 'pending', label: '⏳ Pending', icon: '⏳' },
    { id: 'members', label: '👥 Members', icon: '👥' },
    { id: 'admins', label: '🛡️ Admins', icon: '🛡️' },
    { id: 'attendance', label: '📋 Attendance', icon: '📋' },
    { id: 'semesters', label: '📚 Semesters', icon: '📚' },
  ]

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setIsMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#008200] px-4 py-3 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* Hamburger Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white p-1.5 hover:bg-white/20 rounded-lg transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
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

      {/* Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Sidebar Menu */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-2xl z-50 transition-transform duration-300 ease-in-out ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="NPF" className="w-10 h-10 rounded-full object-cover border-2 border-[#008200]" />
            <div>
              <h2 className="font-bold text-[#008200]">NPF Admin</h2>
              <p className="text-[10px] text-gray-400">Navigation</p>
            </div>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${
                activeTab === tab.id
                  ? 'bg-[#008200] text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="font-medium text-sm">{tab.label}</span>
              {activeTab === tab.id && (
                <span className="ml-auto text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">Active</span>
              )}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all"
          >
            <span className="text-xl">🚪</span>
            <span className="font-medium text-sm">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-4">
        {activeTab === 'pending' && <PendingApprovals />}
        {activeTab === 'members' && <MembersManagement />}
        {activeTab === 'admins' && <AdminManagement />}
        {activeTab === 'attendance' && <AttendanceSessionManager />}
        {activeTab === 'semesters' && <SemesterManager />}
      </div>
    </div>
  )
}