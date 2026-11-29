import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
    Leaf, LayoutDashboard, Upload, History,
    Users, BarChart3, LogOut, Settings, ChevronRight
} from 'lucide-react'

const farmerNav = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/predict', icon: Upload, label: 'Detect Disease' },
    { to: '/history', icon: History, label: 'My History' },
]

const adminNav = [
    { to: '/admin', icon: BarChart3, label: 'Analytics' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/predictions', icon: History, label: 'All Predictions' },
]

export default function Layout({ children }) {
    const { user, logout, isAdmin } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const navItems = isAdmin ? adminNav : farmerNav

    return (
        <div className="flex h-screen overflow-hidden bg-slate-950">
            {/* Sidebar */}
            <aside className="w-64 flex flex-col flex-shrink-0 bg-slate-900 border-r border-slate-800">
                {/* Logo */}
                <div className="p-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-600/20 border border-green-500/30 flex items-center justify-center">
                            <Leaf className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                            <p className="font-bold text-white text-sm leading-tight">Smart Crop AI</p>
                            <p className="text-xs text-slate-500">Disease Detection</p>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map(({ to, icon: Icon, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === '/admin'}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            <Icon className="w-4 h-4 flex-shrink-0" />
                            <span className="flex-1">{label}</span>
                            <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                        </NavLink>
                    ))}
                </nav>

                {/* User profile */}
                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-green-600/30 flex items-center justify-center text-green-400 font-semibold text-sm">
                            {user?.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
                            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all text-sm font-medium"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>
        </div>
    )
}
