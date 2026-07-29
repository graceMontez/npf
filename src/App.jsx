import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './components/Home'
import SignUp from './components/SignUp'
import MemberDashboard from './components/Member/MemberDashboard'
import EditProfile from './components/Member/EditProfile'
import AttendanceHistory from './components/Member/AttendanceHistory'
import AdminDashboard from './components/Admin/AdminDashboard'
import RoleSelection from './components/RoleSelection'
import AttendanceSessionManager from './components/Admin/AttendanceSessionManager'
import AttendanceScanner from './components/Admin/AttendanceScanner'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          
          <Route path="/role-selection" element={
            <ProtectedRoute requireApproved={true}>
              <RoleSelection />
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute requireApproved={true}>
              <MemberDashboard />
            </ProtectedRoute>
          } />

          <Route path="/profile/edit" element={
            <ProtectedRoute requireApproved={true}>
              <EditProfile />
            </ProtectedRoute>
          } />

          <Route path="/attendance-history" element={
            <ProtectedRoute requireApproved={true}>
              <AttendanceHistory />
            </ProtectedRoute>
          } />
          
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin={true} requireApproved={true}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/admin/attendance/:sessionId" element={
            <ProtectedRoute requireAdmin={true} requireApproved={true}>
              <AttendanceScanner />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App