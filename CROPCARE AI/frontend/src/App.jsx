import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, RoleRoute } from './routes/ProtectedRoute'

import Login from './pages/Login'
import Register from './pages/Register'
import FarmerDashboard from './pages/FarmerDashboard'
import PredictPage from './pages/PredictPage'
import PredictionResult from './pages/PredictionResult'
import PredictionHistory from './pages/PredictionHistory'
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminPredictions from './pages/AdminPredictions'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #334155',
              borderRadius: '12px',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#0f172a' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#0f172a' } },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Farmer Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute><FarmerDashboard /></ProtectedRoute>
          } />
          <Route path="/predict" element={
            <ProtectedRoute><PredictPage /></ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute><PredictionHistory /></ProtectedRoute>
          } />
          <Route path="/history/:id" element={
            <ProtectedRoute><PredictionResult /></ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <RoleRoute role="admin"><AdminDashboard /></RoleRoute>
          } />
          <Route path="/admin/users" element={
            <RoleRoute role="admin"><AdminUsers /></RoleRoute>
          } />
          <Route path="/admin/predictions" element={
            <RoleRoute role="admin"><AdminPredictions /></RoleRoute>
          } />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
