import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'

export default function AdminDashboard() {
  const { signOut } = useAuth()
  const [pendingUsers, setPendingUsers] = useState([])
  const [approvedUsers, setApprovedUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      
      setPendingUsers(data?.filter(u => !u.is_approved) || [])
      setApprovedUsers(data?.filter(u => u.is_approved) || [])
      
    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (userId) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_approved: true })
        .eq('id', userId)

      if (error) throw error
      
      setMessage('✅ User approved!')
      fetchUsers()

    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const handleDelete = async (userId) => {
    if (!confirm('Delete this user?')) return
    
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error
      
      setMessage('✅ User deleted.')
      fetchUsers()

    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const handleToggleMembership = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'alumni' ? 'member' : 'alumni'
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ membership_status: newStatus })
        .eq('id', userId)

      if (error) throw error

      setMessage(`✅ Marked as ${newStatus === 'alumni' ? 'Alumni' : 'Member'}.`)
      fetchUsers()

    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#008200] px-4 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="NPF" className="w-10 h-10 rounded-full object-cover border-2 border-white" />
            <div>
              <h1 className="text-xl font-bold text-white">NPF Admin</h1>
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

      <div className="max-w-6xl mx-auto p-4">
        {message && (
          <div className={`mb-4 p-3 rounded-xl ${
            message.includes('✅') 
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {/* Pending Users */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6 border border-gray-100">
          <div className="p-4 border-b bg-yellow-50/50">
            <h2 className="font-semibold text-yellow-800">
              ⏳ Pending Approval ({pendingUsers.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : pendingUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No pending users</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Denomination</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {pendingUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{user.full_name}</td>
                      <td className="px-4 py-3 text-sm">{user.email}</td>
                      <td className="px-4 py-3 text-sm">{user.denomination || '-'}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleApprove(user.id)}
                          className="px-3 py-1 bg-[#008200] text-white text-xs rounded-xl hover:bg-[#006400] transition-all mr-2"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="px-3 py-1 bg-red-600 text-white text-xs rounded-xl hover:bg-red-700 transition-all"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Approved Users */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <div className="p-4 border-b bg-green-50/50">
            <h2 className="font-semibold text-green-800">
              ✅ Approved Members ({approvedUsers.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : approvedUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No approved members yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Denomination</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {approvedUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{user.full_name}</td>
                      <td className="px-4 py-3 text-sm">{user.email}</td>
                      <td className="px-4 py-3 text-sm">{user.denomination || '-'}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleMembership(user.id, user.membership_status)}
                          className={`px-3 py-1 text-xs rounded-xl transition-all mr-2 ${
                            user.membership_status === 'alumni'
                              ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                              : 'bg-[#008200]/10 text-[#008200] hover:bg-[#008200]/20'
                          }`}
                        >
                          {user.membership_status === 'alumni' ? 'Mark as Member' : 'Mark as Alumni'}
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="px-3 py-1 bg-red-600 text-white text-xs rounded-xl hover:bg-red-700 transition-all"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
          <div className="max-w-6xl mx-auto flex justify-around py-3">
            <button className="text-[#008200] font-medium text-sm">Dashboard</button>
            <button className="text-gray-400 text-sm">Members</button>
            <button className="text-gray-400 text-sm">Settings</button>
          </div>
        </div>
      </div>
    </div>
  )
}