import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext' // Add this

// Define available permissions
const PERMISSIONS = {
  manage_members: { label: 'Manage Members', description: 'View, edit, and delete members' },
  manage_admins: { label: 'Manage Admins', description: 'Add/remove admins and assign permissions' },
  approve_users: { label: 'Approve Users', description: 'Review and approve pending user requests' },
  manage_attendance: { label: 'Manage Attendance', description: 'View and manage attendance records' },
  view_reports: { label: 'View Reports', description: 'View analytics and reports' },
  manage_prayer_requests: { label: 'Manage Prayer Requests', description: 'Moderate prayer requests' },
}

export default function AdminManagement() {
  const [admins, setAdmins] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedAdmin, setSelectedAdmin] = useState(null)
  const [showPermissionModal, setShowPermissionModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const { profile: currentUser } = useAuth() // Assuming you have useAuth

  useEffect(() => {
    fetchAdmins()
    fetchAllUsers()
  }, [])

  const fetchAdmins = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_admin', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      setAdmins(data || [])
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const fetchAllUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, is_admin, is_approved')
        .eq('is_approved', true)
        .order('full_name')

      if (error) throw error
      setAllUsers(data || [])
    } finally {
      setLoading(false)
    }
  }

  const handleAddAdmin = async (userId) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          is_admin: true,
          permissions: {
            manage_members: true,
            approve_users: true,
            manage_attendance: true,
            view_reports: false,
            manage_admins: false,
            manage_prayer_requests: false,
          }
        })
        .eq('id', userId)

      if (error) throw error
      setMessage('✅ Admin added successfully!')
      setShowAddModal(false)
      fetchAdmins()
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const handleRemoveAdmin = async (userId) => {
    if (!confirm('Remove this user as admin?')) return
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: false, permissions: null })
        .eq('id', userId)

      if (error) throw error
      setMessage('✅ Admin removed.')
      fetchAdmins()
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const handleUpdatePermissions = async (userId, permissions) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ permissions })
        .eq('id', userId)

      if (error) throw error
      setMessage('✅ Permissions updated!')
      setShowPermissionModal(false)
      fetchAdmins()
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const nonAdminUsers = allUsers.filter(user => !user.is_admin)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
        <div className="p-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="font-semibold text-gray-800">🛡️ Admin Management</h2>
            <p className="text-xs text-gray-500">Manage administrators and their permissions</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all text-sm flex items-center gap-2"
          >
            <span>+</span> Add Admin
          </button>
        </div>

        {message && (
          <div className={`p-3 m-4 rounded-xl text-sm ${
            message.includes('✅')
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : admins.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No admins found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Permissions</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {admins.map((admin) => {
                  const permCount = admin.permissions ? Object.values(admin.permissions).filter(Boolean).length : 0
                  const isCurrentUser = admin.id === currentUser?.id

                  return (
                    <tr key={admin.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium">
                        {admin.full_name}
                        {isCurrentUser && (
                          <span className="ml-2 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">You</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{admin.email}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                            {permCount} permissions
                          </span>
                          <button
                            onClick={() => {
                              setSelectedAdmin(admin)
                              setShowPermissionModal(true)
                            }}
                            className="text-xs text-blue-600 hover:underline"
                            disabled={isCurrentUser}
                          >
                            {isCurrentUser ? '(Yourself)' : 'Edit'}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleRemoveAdmin(admin.id)}
                          className="px-3 py-1 bg-red-600 text-white text-xs rounded-xl hover:bg-red-700 transition-all"
                          disabled={isCurrentUser}
                          title={isCurrentUser ? "You can't remove yourself" : ''}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Admin Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-800">Add New Admin</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {nonAdminUsers.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No eligible users to add as admin</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {nonAdminUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl border border-gray-100"
                  >
                    <div>
                      <p className="font-medium text-gray-800">{user.full_name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <button
                      onClick={() => handleAddAdmin(user.id)}
                      className="px-3 py-1 bg-[#008200] text-white text-xs rounded-lg hover:bg-[#006400] transition-colors"
                    >
                      Make Admin
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowAddModal(false)}
              className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Permissions Modal */}
      {showPermissionModal && selectedAdmin && (
        <PermissionModal
          admin={selectedAdmin}
          onSave={handleUpdatePermissions}
          onClose={() => setShowPermissionModal(false)}
          currentUserId={currentUser?.id}
        />
      )}
    </div>
  )
}

// Permission Modal Component
function PermissionModal({ admin, onSave, onClose, currentUserId }) {
  const [permissions, setPermissions] = useState(admin.permissions || {})
  const [saving, setSaving] = useState(false)

  const togglePermission = (key) => {
    setPermissions(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    await onSave(admin.id, permissions)
    setSaving(false)
  }

  const isCurrentUser = admin.id === currentUserId

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Edit Permissions</h3>
            <p className="text-sm text-gray-500">{admin.full_name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {isCurrentUser && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 text-sm text-yellow-700">
            ⚠️ You're editing your own permissions. Be careful not to lock yourself out.
          </div>
        )}

        <div className="space-y-3">
          {Object.entries(PERMISSIONS).map(([key, { label, description }]) => (
            <label
              key={key}
              className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                permissions[key]
                  ? 'border-[#008200] bg-[#008200]/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={permissions[key] || false}
                onChange={() => togglePermission(key)}
                className="mt-0.5 w-4 h-4 text-[#008200] focus:ring-[#008200] border-gray-300 rounded"
              />
              <div>
                <p className="font-medium text-gray-800 text-sm">{label}</p>
                <p className="text-xs text-gray-500">{description}</p>
              </div>
            </label>
          ))}
        </div>

        <div className="mt-6 flex gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-4 py-2 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all text-sm disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Permissions'}
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
      </div>
  )
}