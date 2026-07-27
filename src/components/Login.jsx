import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error
      
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('is_approved, is_admin, full_name')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError) {
        setMessage('❌ Error loading profile. Contact admin.')
        await supabase.auth.signOut()
        setLoading(false)
        return
      }

      if (!profile) {
        setMessage('❌ No profile found. Contact admin.')
        await supabase.auth.signOut()
        setLoading(false)
        return
      }

      if (!profile.is_approved) {
        await supabase.auth.signOut()
        setMessage('⏳ Your account is pending admin approval.')
        setLoading(false)
        return
      }

      setMessage(`✅ Welcome, ${profile.full_name}!`)
      
      setTimeout(() => {
        if (profile.is_admin) {
          navigate('/role-selection')  // ← Updated: goes to role selection
        } else {
          navigate('/dashboard')
        }
      }, 1000)

    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email Address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-[#008200] outline-none transition-all bg-gray-50"
        />
      </div>

      {message && (
        <div className={`p-3 rounded-xl text-sm ${
          message.includes('✅') || message.includes('Welcome')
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
        className="w-full py-3 px-4 bg-[#008200] text-white font-medium rounded-xl hover:bg-[#006400] transition-all duration-200 disabled:opacity-50 shadow-md"
      >
        {loading ? 'Signing In...' : 'Sign In'}
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={() => navigate('/signup')}
          className="text-sm text-[#008200] hover:underline font-medium"
        >
          New member? Sign Up
        </button>
      </div>
    </form>
  )
}