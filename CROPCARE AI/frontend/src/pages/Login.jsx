import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../api'
import toast from 'react-hot-toast'
import { Leaf, Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react'

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' })
    const [showPass, setShowPass] = useState(false)
    const [loading, setLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await authAPI.login(form)
            login(res.data)
            toast.success(`Welcome back, ${res.data.full_name}!`)
            navigate(res.data.role === 'admin' ? '/admin' : '/dashboard')
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Login failed')
        } finally {
            setLoading(false)
        }
    }

    const fillCredentials = (role) => {
        if (role === 'farmer') {
            setForm({ email: 'farmer@cropdetect.ai', password: 'Farmer@123' })
        } else {
            setForm({ email: 'admin@cropdetect.ai', password: 'Admin@123' })
        }
        toast.success(`${role === 'farmer' ? 'Farmer' : 'Admin'} credentials filled!`)
    }

    return (
        <div className="hero-bg min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-lg animate-fade-in">

                {/* Logo */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-green-600/20 border border-green-500/30 mb-5">
                        <Leaf className="w-10 h-10 text-green-400" />
                    </div>
                    <h1 className="text-4xl font-extrabold text-white tracking-tight">Smart Crop AI</h1>
                    <p className="text-slate-400 text-lg mt-2">Disease Detection & Monitoring System</p>
                </div>

                {/* Card */}
                <div className="glass-card p-10">
                    <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
                    <p className="text-slate-400 text-base mb-8">Sign in to your account</p>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Email */}
                        <div>
                            <label className="block text-base font-semibold text-slate-200 mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none z-10" />
                                <input
                                    type="email"
                                    className="input-field"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-base font-semibold text-slate-200 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none z-10" />
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    className="input-field"
                                    style={{ paddingRight: '3rem' }}
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(!showPass)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors z-10"
                                >
                                    {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            className="btn-primary w-full justify-center py-4 text-lg glow-green"
                            disabled={loading}
                        >
                            {loading ? <span className="spinner" /> : <LogIn className="w-5 h-5" />}
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    {/* Demo Credentials */}
                    <div className="mt-8 rounded-2xl bg-green-900/20 border border-green-800/40 overflow-hidden">
                        <div className="px-5 py-3 border-b border-green-800/30">
                            <span className="text-green-300 font-semibold text-sm">🧪 Demo Credentials — Click to auto-fill</span>
                        </div>
                        <div className="grid grid-cols-2 divide-x divide-green-900/40">
                            <button
                                type="button"
                                onClick={() => fillCredentials('farmer')}
                                className="p-5 text-left hover:bg-green-800/20 transition-colors"
                            >
                                <p className="text-green-400 font-bold text-base mb-2">🌾 Farmer</p>
                                <p className="text-slate-300 text-sm leading-relaxed">farmer@cropdetect.ai</p>
                                <p className="text-slate-400 text-sm mt-1 font-medium">Farmer@123</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => fillCredentials('admin')}
                                className="p-5 text-left hover:bg-green-800/20 transition-colors"
                            >
                                <p className="text-purple-400 font-bold text-base mb-2">🛡️ Admin</p>
                                <p className="text-slate-300 text-sm leading-relaxed">admin@cropdetect.ai</p>
                                <p className="text-slate-400 text-sm mt-1 font-medium">Admin@123</p>
                            </button>
                        </div>
                    </div>

                    <p className="text-center text-base text-slate-400 mt-7">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-green-400 hover:text-green-300 font-bold transition-colors">
                            Register here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
