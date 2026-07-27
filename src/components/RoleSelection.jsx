import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function RoleSelection() {
  const navigate = useNavigate()
  const { profile, user, signOut } = useAuth()

  const handleSelectRole = (role) => {
    if (role === 'admin') {
      navigate('/admin')
    } else {
      navigate('/dashboard')
    }
  }

  // If user is not an admin, skip this screen and go to dashboard
  if (!profile?.is_admin) {
    navigate('/dashboard')
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-8 text-center">
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <img 
            src="/logo.jpg" 
            alt="NPF Logo" 
            className="w-20 h-20 rounded-full object-cover border-2 border-[#008200]"
          />
        </div>
        <h1 className="text-2xl font-bold text-[#008200]">Welcome, {profile?.full_name || 'Admin'}!</h1>
        <p className="text-gray-500 text-sm mb-6">You have admin privileges. Choose how you want to enter:</p>

        {/* Role Selection Buttons */}
        <div className="space-y-4">
          <button
            onClick={() => handleSelectRole('admin')}
            className="w-full py-4 px-4 bg-[#008200] text-white font-semibold rounded-2xl hover:bg-[#006400] transition-all duration-200 shadow-md flex items-center justify-center gap-3"
          >
            <span className="text-2xl">🛡️</span>
            <div className="text-left">
              <p className="font-bold">Enter as Admin</p>
              <p className="text-xs opacity-80">Manage users, approvals, and settings</p>
            </div>
          </button>

          <button
            onClick={() => handleSelectRole('user')}
            className="w-full py-4 px-4 bg-gray-100 text-gray-800 font-semibold rounded-2xl hover:bg-gray-200 transition-all duration-200 flex items-center justify-center gap-3"
          >
            <span className="text-2xl">👤</span>
            <div className="text-left">
              <p className="font-bold">Enter as Member</p>
              <p className="text-xs text-gray-500">View your ID card and attendance</p>
            </div>
          </button>
        </div>

        {/* Sign Out */}
        <button
          onClick={signOut}
          className="mt-6 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  )
}