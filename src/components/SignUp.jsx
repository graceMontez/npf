import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function SignUp() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    denomination: '',
    programOfStudy: '',
    indexNumber: '',
    residence: '',
    levelOfStudy: '',
    contactNumber: '',
  })
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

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
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      })

      if (authError) throw authError

      if (authData.user) {
        let photoUrl = null

        if (photoFile) {
          const fileExt = photoFile.name.split('.').pop()
          const filePath = `${authData.user.id}/photo.${fileExt}`

          const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, photoFile, { upsert: true })

          if (uploadError) throw uploadError

          const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(filePath)

          photoUrl = publicUrlData.publicUrl
        }

        const { error: profileError } = await supabase
          .from('profiles')
          .insert([{
            id: authData.user.id,
            email: formData.email,
            full_name: formData.fullName,
            denomination: formData.denomination || null,
            program_of_study: formData.programOfStudy || null,
            index_number: formData.indexNumber || null,
            residence: formData.residence || null,
            level_of_study: formData.levelOfStudy || null,
            contact_number: formData.contactNumber || null,
            photo_url: photoUrl,
            is_admin: false,
            is_approved: false,
          }])

        if (profileError) throw profileError
      }

      setSuccess(true)

    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-lg max-w-md w-full p-8 text-center">
          <div className="text-5xl mb-4">⏳</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Pending Approval</h3>
          <p className="text-gray-500">
            Your account has been created!<br />
            Please wait for admin approval.
          </p>
          <p className="text-[#008200] text-sm italic mt-4">"Keep on Keeping on"</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 text-[#008200] hover:underline font-medium"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-lg max-w-md w-full p-8">
        
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img 
              src="/logo.jpg" 
              alt="NPF Logo" 
              className="w-16 h-16 rounded-full object-cover border-2 border-[#008200]"
            />
          </div>
          <h1 className="text-2xl font-bold text-[#008200]">Join NPF</h1>
          <p className="text-gray-500 text-sm">National Prayer Foundation</p>
          <p className="text-[#008200] text-xs italic mt-1">"Keep on Keeping on"</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password * (min 6 characters)
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
              minLength={6}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Denomination (Optional)
            </label>
            <input
              type="text"
              name="denomination"
              value={formData.denomination}
              onChange={handleChange}
              placeholder="e.g., Catholic, Pentecostal, etc."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
            />
          </div>

          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">ID Card Details (Optional)</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden flex-shrink-0">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl">📷</span>
              )}
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Profile Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#008200] file:text-white hover:file:bg-[#006400]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Program of Study
            </label>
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Index Number
              </label>
              <input
                type="text"
                name="indexNumber"
                value={formData.indexNumber}
                onChange={handleChange}
                placeholder="e.g., 10432520"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Level
              </label>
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
              Residence
            </label>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contact Number
            </label>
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
            <div className="p-3 rounded-xl text-sm bg-red-50 text-red-700 border border-red-200">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-[#008200] text-white font-medium rounded-xl hover:bg-[#006400] transition-all duration-200 disabled:opacity-50 shadow-md"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-sm text-[#008200] hover:underline font-medium"
            >
              Already have an account? Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}