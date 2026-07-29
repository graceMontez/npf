import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'
import jsQR from 'jsqr'

export default function AttendanceScanner() {
  const { sessionId } = useParams()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [members, setMembers] = useState([])
  const [attendance, setAttendance] = useState({})
  const [loading, setLoading] = useState(true)
  const [scanInput, setScanInput] = useState('')
  const [message, setMessage] = useState('')
  const [session, setSession] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [recentScans, setRecentScans] = useState([])
  const [showScanner, setShowScanner] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const inputRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const animationRef = useRef(null)

  useEffect(() => {
    fetchSessionAndMembers()
    setTimeout(() => inputRef.current?.focus(), 500)
  }, [sessionId])

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      // Stop all video tracks when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks()
        tracks.forEach(track => track.stop())
      }
    }
  }, [])

  const fetchSessionAndMembers = async () => {
    setLoading(true)
    try {
      const { data: sessionData } = await supabase
        .from('attendance_sessions')
        .select('*')
        .eq('id', sessionId)
        .single()
      setSession(sessionData)

      if (sessionData?.status === 'closed') {
        setMessage('⚠️ This session is already closed.')
      }

      const { data: membersData } = await supabase
        .from('profiles')
        .select('id, full_name, email, npf_number, index_number, denomination, photo_url')
        .eq('is_approved', true)
        .order('full_name')
      setMembers(membersData || [])

      const { data: attendanceData } = await supabase
        .from('attendance_records')
        .select('member_id')
        .eq('session_id', sessionId)

      const attendanceMap = {}
      attendanceData?.forEach(record => {
        attendanceMap[record.member_id] = true
      })
      setAttendance(attendanceMap)

    } catch (error) {
      setMessage('❌ ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleScan = async (input) => {
    const value = input.trim().toUpperCase()
    if (!value) return

    setScanInput('')

    if (session?.status === 'closed') {
      setMessage('⚠️ This session is already closed.')
      return
    }

    const member = members.find(
      m => m.npf_number?.toUpperCase() === value || 
           m.index_number?.toUpperCase() === value
    )

    if (!member) {
      setMessage('❌ Member not found. Check NPF/Index number.')
      playSound(false)
      return
    }

    if (attendance[member.id]) {
      setMessage(`⏳ ${member.full_name} already checked in`)
      playSound(false)
      return
    }

    try {
      const { error } = await supabase
        .from('attendance_records')
        .insert([{
          session_id: sessionId,
          member_id: member.id,
          meeting_id: session?.meeting_id || null,
          check_in_method: 'scan',
          scanned_by: profile.id
        }])

      if (error) throw error

      setAttendance(prev => ({ ...prev, [member.id]: true }))
      setRecentScans(prev => [{ name: member.full_name, time: new Date() }, ...prev].slice(0, 10))
      setMessage(`✅ ${member.full_name} checked in!`)
      playSound(true)

    } catch (error) {
      setMessage('❌ ' + error.message)
      playSound(false)
    }
  }

  const playSound = (success) => {
    try {
      const audio = new Audio(
        success 
          ? 'https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3'
          : 'https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3'
      )
      audio.volume = 0.3
      audio.play()
    } catch (e) {}
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleScan(scanInput)
    }
  }

  // Start camera and QR scanning
  const startCamera = async () => {
    setShowScanner(true)
    setCameraError('')
    setIsScanning(true)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 720 }, height: { ideal: 720 } }
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        // Start scanning loop
        scanQRCode()
      }
    } catch (err) {
      console.error('Camera error:', err)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera permission denied. Please allow camera access in your browser settings.')
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera found. Please connect a camera and try again.')
      } else {
        setCameraError('Camera error: ' + (err.message || 'Unknown error'))
      }
      setIsScanning(false)
    }
  }

  // QR Code scanning loop
  const scanQRCode = () => {
    if (!videoRef.current || !canvasRef.current || !isScanning) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      })
      
      if (code && code.data) {
        const result = code.data.trim()
        if (result) {
          // Stop scanning
          setIsScanning(false)
          setShowScanner(false)
          // Stop camera
          if (video.srcObject) {
            const tracks = video.srcObject.getTracks()
            tracks.forEach(track => track.stop())
          }
          handleScan(result)
          return
        }
      }
    }

    // Continue scanning
    animationRef.current = requestAnimationFrame(scanQRCode)
  }

  // Stop camera and scanning
  const stopCamera = () => {
    setIsScanning(false)
    setShowScanner(false)
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
  }

  const filteredMembers = members.filter(m =>
    m.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.npf_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.index_number?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const presentCount = Object.values(attendance).filter(Boolean).length

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#008200]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-[#008200] px-4 py-3 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-white font-bold">📋 Attendance Scanner</h1>
            <p className="text-xs text-gray-300">{session?.session_name}</p>
            {session?.meeting_id && (
              <p className="text-[10px] text-gray-400">✅ Linked to Weekly Meeting</p>
            )}
            {!session?.meeting_id && (
              <p className="text-[10px] text-yellow-300">⚠️ Not linked to a weekly meeting</p>
            )}
          </div>
          <button
            onClick={() => navigate('/admin')}
            className="px-3 py-1.5 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all text-sm"
          >
            Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                session?.status === 'active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                <span className={`w-2 h-2 rounded-full ${session?.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></span>
                {session?.status === 'active' ? 'Active' : 'Closed'}
              </span>
              <span className="ml-3 text-sm text-gray-600">
                {presentCount} / {members.length} checked in
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {new Date(session?.created_at).toLocaleDateString()}
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div 
              className="bg-[#008200] h-2 rounded-full transition-all duration-300" 
              style={{ width: `${members.length > 0 ? (presentCount / members.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            📷 Scan or Enter Member Code
          </label>
          
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="NPF-XXXXXX or Index"
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none text-base font-mono bg-gray-50"
                disabled={session?.status === 'closed'}
                autoFocus
              />
              <button
                onClick={() => handleScan(scanInput)}
                disabled={session?.status === 'closed' || !scanInput.trim()}
                className="px-5 py-3 bg-[#008200] text-white rounded-xl hover:bg-[#006400] transition-all disabled:opacity-50 text-base font-medium min-w-[80px]"
              >
                Check
              </button>
            </div>

            <button
              onClick={startCamera}
              disabled={session?.status === 'closed'}
              className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 text-base font-medium flex items-center justify-center gap-2"
            >
              <span className="text-xl">📷</span>
              Scan QR Code
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-3 text-center">
            Type the NPF/Index number or tap "Scan QR Code" to use camera
          </p>
        </div>

        {/* QR Scanner Modal */}
        {showScanner && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold text-gray-800">📷 Scan QR Code</h3>
                <button
                  onClick={stopCamera}
                  className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                >
                  ×
                </button>
              </div>

              {cameraError ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  <p className="font-medium">⚠️ Camera Error</p>
                  <p className="text-xs mt-1">{cameraError}</p>
                  <button
                    onClick={stopCamera}
                    className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="rounded-xl overflow-hidden bg-black aspect-square relative">
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      playsInline
                      muted
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-48 h-48 border-2 border-white rounded-lg opacity-70"></div>
                    </div>
                    {isScanning && (
                      <div className="absolute bottom-4 left-0 right-0 text-center">
                        <div className="inline-flex items-center gap-2 bg-black/50 text-white text-xs px-3 py-1 rounded-full">
                          <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                          Scanning...
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-2">
                    Hold the member's QR code inside the box
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={stopCamera}
                      className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {message && (
          <div className={`p-3 rounded-xl text-sm mb-4 ${
            message.includes('✅')
              ? 'bg-green-50 text-green-700 border border-green-200'
              : message.includes('⏳')
              ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {recentScans.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
            <h3 className="text-sm font-medium text-gray-500 mb-2">🕐 Recent Check-ins</h3>
            <div className="flex flex-wrap gap-2">
              {recentScans.map((scan, index) => (
                <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  ✅ {scan.name}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h3 className="font-semibold text-gray-800">👥 Attendance Sheet</h3>
            <input
              type="text"
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008200] focus:border-transparent outline-none w-full sm:w-48"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#008200]">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider border border-[#006400]">#</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider border border-[#006400]">NPF</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider border border-[#006400]">Name</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider border border-[#006400] hidden sm:table-cell">Index</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider border border-[#006400]">Status</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider border border-[#006400]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member, index) => {
                  const isPresent = attendance[member.id]
                  return (
                    <tr 
                      key={member.id} 
                      className={`${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      } hover:bg-blue-50 transition-colors ${
                        isPresent ? 'border-l-4 border-l-green-500' : ''
                      }`}
                    >
                      <td className="px-3 py-3 text-sm text-gray-500 border border-gray-200 text-center">{index + 1}</td>
                      <td className="px-3 py-3 text-sm font-mono font-bold text-[#008200] border border-gray-200">
                        {member.npf_number || '—'}
                      </td>
                      <td className="px-3 py-3 text-sm font-medium text-gray-800 border border-gray-200 whitespace-nowrap">
                        {member.full_name}
                      </td>
                      <td className="px-3 py-3 text-sm font-mono text-gray-600 border border-gray-200 hidden sm:table-cell">
                        {member.index_number || '—'}
                      </td>
                      <td className="px-3 py-3 border border-gray-200">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          isPresent
                            ? 'bg-green-100 text-green-700 border border-green-300'
                            : 'bg-gray-100 text-gray-500 border border-gray-300'
                        }`}>
                          {isPresent ? '✅' : '⏳'}
                        </span>
                      </td>
                      <td className="px-3 py-3 border border-gray-200">
                        {!isPresent && session?.status === 'active' && (
                          <button
                            onClick={() => handleScan(member.npf_number || member.index_number || '')}
                            className="px-3 py-1.5 bg-[#008200] text-white text-xs rounded-lg hover:bg-[#006400] transition-colors shadow-sm whitespace-nowrap"
                          >
                            Check In
                          </button>
                        )}
                        {isPresent && (
                          <span className="text-xs text-green-600 font-medium whitespace-nowrap">✓ Done</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-2.5 border-t bg-gray-50 text-xs text-gray-500 flex flex-col sm:flex-row justify-between gap-1">
            <span>Showing {filteredMembers.length} of {members.length} members</span>
            <span className="font-medium text-[#008200]">{presentCount} checked in</span>
          </div>
        </div>
      </div>
    </div>
  )
}