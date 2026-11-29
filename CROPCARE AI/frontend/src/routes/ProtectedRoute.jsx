import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="text-center">
                    <div className="spinner w-10 h-10 border-4 mx-auto mb-4" />
                    <p className="text-slate-400 text-sm">Loading...</p>
                </div>
            </div>
        )
    }

    if (!user) return <Navigate to="/login" replace />
    return children
}

export function RoleRoute({ children, role }) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="spinner w-10 h-10 border-4 mx-auto" />
            </div>
        )
    }

    if (!user) return <Navigate to="/login" replace />
    if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
    return children
}
