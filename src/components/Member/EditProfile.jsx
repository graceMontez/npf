import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabaseClient'

export default function EditProfile() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    denomination: '',
    programOfStudy: '',
    indexNumber: '',
    residence: '',
    levelOfStudy: '',
    contactNumber: '',
    npfNumber: '',
  })
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.full_name || '',
        denomination: profile.denomination || '',
        programOfStudy: profile.program_of_study || '',
        indexNumber: profile.index_number || '',
        residence: profile.residence || '',
        levelOfStudy: profile.level_of_study || '',
        contactNumber: profile.contact_number || '',
        npfNumber: profile.npf_number || '',
      })
      setPhotoPreview(profile.photo_url || null)
    }
  }, [profile])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      let photoUrl = profile?.photo_url || null

      if (photoFile) {
        const fileExt = photoFile.name.split('.').pop()
        const filePath = `${user.id}/photo.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, photoFile, { upsert: true })

        if (uploadError) throw uploadError

        const { data: publicUrlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath)

        photoUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name: formData.fullName,
          denomination: formData.denomination || null,
          program_of_study: formData.programOfStudy || null,
          index_number: formData.indexNumber || null,
          residence: formData.residence || null,
          level_of_study: formData.levelOfStudy || null,
          contact_number: formData.contactNumber || null,
          npf_number: formData.npfNumber || null,
          photo_url: photoUrl,
        })
        .eq('id', user.id)

      if (updateError) throw updateError

      await refreshProfile()
      setMessage('✅ Profile updated!')
      setTimeout(() => navigate('/dashboard'), 800)

    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-lg max-w-md w-full p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Edit Profile</h1>
            <p className="text-xs text-gray-500 mt-0.5">Keep your ID card up to date</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden flex-shrink-0">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl">📷</span>
              )}
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#008200] file:text-white hover:file:bg-[#006400]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Denomination</label>
            <input
              type="text"
              name="denomination"
              value={formData.denomination}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Program of Study</label>
            <input
              type="text"
              name="programOfStudy"
              value={formData.programOfStudy}
              onChange={handleChange}
              placeholder="e.g., BSc. Computer Science"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Index Number</label>
              <input
                type="text"
                name="indexNumber"
                value={formData.indexNumber}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
              <input
                type="text"
                name="levelOfStudy"
                value={formData.levelOfStudy}
                onChange={handleChange}
                placeholder="e.g., 300"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              NPF Number <span className="text-gray-400 font-normal">(used for attendance scanning)</span>
            </label>
            <input
              type="text"
              name="npfNumber"
              value={formData.npfNumber}
              onChange={handleChange}
              placeholder="e.g., NPF-000123"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Residence</label>
            <input
              type="text"
              name="residence"
              value={formData.residence}
              onChange={handleChange}
              placeholder="e.g., Africa Hall, Room 214"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
            <input
              type="tel"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
              placeholder="e.g., 024 123 4567"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          {message && (
            <p className="text-sm text-center">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#008200] text-white font-medium rounded-xl hover:bg-[#006400] transition-all disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}
