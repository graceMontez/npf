import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function RequestAccess() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    denomination: '',
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      // Check if email already requested
      const { data: existing } = await supabase
        .from('access_requests')
        .select('email, status')
        .eq('email', formData.email)
        .single()

      if (existing) {
        if (existing.status === 'pending') {
          setMessage('⏳ Your request is already pending approval.')
          setLoading(false)
          return
        }
        if (existing.status === 'approved') {
          setMessage('✅ You are already approved! Please sign up.')
          setLoading(false)
          return
        }
      }

      // Submit request
      const { error } = await supabase
        .from('access_requests')
        .insert([{
          full_name: formData.fullName,
          email: formData.email,
          denomination: formData.denomination || null,
          status: 'pending'
        }])

      if (error) throw error

      setSuccess(true)
      setMessage('✅ Request submitted! You\'ll receive approval soon.')
      setFormData({ fullName: '', email: '', denomination: '' })

    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-4">
        <div className="text-5xl mb-4">🙏</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Request Sent!</h3>
        <p className="text-gray-600 text-sm">
          Your request has been submitted to the admin.<br />
          You will receive approval shortly.
        </p>
        <button
          onClick={() => {
            setSuccess(false)
            setMessage('')
          }}
          className="mt-4 text-blue-600 hover:underline text-sm"
        >
          Submit another request
        </button>
      </div>
    )
  }

  return (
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
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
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
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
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
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
        />
      </div>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${
          message.includes('✅') || message.includes('🙏')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : message.includes('⏳')
            ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Submitting...
          </span>
        ) : (
          'Request Access'
        )}
      </button>

      <div className="text-center text-xs text-gray-400">
        <p>An admin will review your request and approve it.</p>
        <p className="mt-1">You'll be notified when approved.</p>
      </div>
    </form>
  )
}