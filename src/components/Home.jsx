import { useState } from 'react'
import Login from './Login'
import InstallButton from './InstallButton'  // ← Add this import

function SplashScreen({ onNext }) {
  return (
    <div className="min-h-screen relative overflow-hidden bg-white flex flex-col items-center">
      <div className="flex-1 flex items-center justify-center z-10">
        <img
          src="/logo.jpg"
          alt="NPF Logo"
          className="w-[58vw] h-[58vw] max-w-72 max-h-72 rounded-full object-cover shadow-xl border-4 border-white"
        />
      </div>

      <button
        onClick={onNext}
        className="z-10 mb-12 px-12 py-3 bg-white text-[#004526] font-semibold text-lg rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all"
      >
        Next
      </button>

      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full pointer-events-none"
        style={{ height: '42vh' }}
      >
        <path d="M0,110 C90,60 160,150 240,110 C310,75 360,130 400,95 L400,300 L0,300 Z" fill="#90EE90" />
        <path d="M0,155 C100,105 170,195 250,150 C320,115 365,170 400,140 L400,300 L0,300 Z" fill="#008200" />
        <path d="M0,200 C110,155 180,235 260,195 C330,160 370,210 400,185 L400,300 L0,300 Z" fill="#004526" />
      </svg>
    </div>
  )
}

export default function Home() {
  const [showLogin, setShowLogin] = useState(false)

  if (!showLogin) {
    return <SplashScreen onNext={() => setShowLogin(true)} />
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-lg max-w-md w-full p-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img 
              src="/logo.jpg" 
              alt="NPF Logo" 
              className="w-20 h-20 rounded-full object-cover border-2 border-[#008200]"
            />
          </div>
          <h1 className="text-2xl font-bold text-[#008200]">NPF</h1>
          <p className="text-gray-500 text-sm">National Prayer Foundation</p>
          <p className="text-[#008200] text-sm italic mt-2">"Keep on Keeping on"</p>
        </div>

        <Login />

        {/* Install Button - Appears only on supported browsers */}
        <div className="mt-4">
          <InstallButton />
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400">Faith • Fellowship • Prayer</p>
        </div>
      </div>
    </div>
  )
}