import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'

export default function MembersManagement() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedMember, setSelectedMember] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      setMembers(data || [])
    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (userId) => {
    if (!confirm('Delete this member permanently?')) return
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error
      setMessage('✅ Member deleted.')
      fetchMembers()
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
      fetchMembers()
    } catch (error) {
      setMessage('❌ ' + error.message)
    }
  }

  const filteredMembers = members.filter((member) => {
    const matchesSearch = member.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          member.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || member.membership_status === filterStatus
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: members.length,
    members: members.filter(m => m.membership_status === 'member').length,
    alumni: members.filter(m => m.membership_status === 'alumni').length,
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-xs text-gray-500">Total Members</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <p className="text-2xl font-bold text-[#008200]">{stats.members}</p>
          <p className="text-xs text-gray-500">Active Members</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <p className="text-2xl font-bold text-gray-600">{stats.alumni}</p>
          <p className="text-xs text-gray-500">Alumni</p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
        <div className="p-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="font-semibold text-gray-800">👥 All Members</h2>
            <p className="text-xs text-gray-500">Manage and view all approved members</p>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none flex-1 sm:w-48"
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none"
            >
              <option value="all">All Status</option>
              <option value="member">Members</option>
              <option value="alumni">Alumni</option>
            </select>
            <button
              onClick={fetchMembers}
              className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 transition-colors"
            >
              🔄
            </button>
          </div>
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
        ) : filteredMembers.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {searchTerm ? 'No matching members' : 'No members yet'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Denomination</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{member.full_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{member.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${
                        member.membership_status === 'alumni'
                          ? 'bg-gray-200 text-gray-700'
                          : 'bg-[#008200]/10 text-[#008200]'
                      }`}>
                        {member.membership_status === 'alumni' ? '🎓 Alumni' : '👤 Member'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{member.denomination || '-'}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleMembership(member.id, member.membership_status)}
                        className={`px-3 py-1 text-xs rounded-xl transition-all mr-2 ${
                          member.membership_status === 'alumni'
                            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            : 'bg-[#008200]/10 text-[#008200] hover:bg-[#008200]/20'
                        }`}
                      >
                        {member.membership_status === 'alumni' ? '↩️ Member' : '🎓 Alumni'}
                      </button>
                      <button
                        onClick={() => {
                          setSelectedMember(member)
                          setShowDetailModal(true)
                        }}
                        className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-xl hover:bg-blue-200 transition-all mr-2"
                      >
                        👁️ View
                      </button>
                      <button
                        onClick={() => handleDelete(member.id)}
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

      {/* Member Detail Modal */}
      {showDetailModal && selectedMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-800">Member Details</h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-center mb-4">
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-3xl font-bold text-gray-600 overflow-hidden">
                  {selectedMember.photo_url ? (
                    <img src={selectedMember.photo_url} alt={selectedMember.full_name} className="w-full h-full object-cover" />
                  ) : (
                    selectedMember.full_name?.charAt(0)?.toUpperCase()
                  )}
                </div>
              </div>

              <DetailRow label="Full Name" value={selectedMember.full_name} />
              <DetailRow label="Email" value={selectedMember.email} />
              <DetailRow label="Denomination" value={selectedMember.denomination} />
              <DetailRow label="Program of Study" value={selectedMember.program_of_study} />
              <DetailRow label="Index Number" value={selectedMember.index_number} />
              <DetailRow label="Level" value={selectedMember.level_of_study} />
              <DetailRow label="Residence" value={selectedMember.residence} />
              <DetailRow label="Contact" value={selectedMember.contact_number} />
              <DetailRow label="Status" value={selectedMember.membership_status === 'alumni' ? '🎓 Alumni' : '👤 Member'} />
              <DetailRow label="Joined" value={new Date(selectedMember.created_at).toLocaleDateString()} />
            </div>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => {
                  setShowDetailModal(false)
                  handleDelete(selectedMember.id)
                }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all text-sm"
              >
                Delete Member
              </button>
              <button
                onClick={() => setShowDetailModal(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
      <span className="text-sm text-gray-800 text-right ml-3">{value || 'Not specified'}</span>
    </div>
  )
}