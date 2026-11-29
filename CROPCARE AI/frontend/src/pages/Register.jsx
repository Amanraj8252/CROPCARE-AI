import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../api'
import toast from 'react-hot-toast'
import { Leaf, Mail, Lock, User, UserCheck } from 'lucide-react'

export default function Register() {
    const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'farmer' })
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (form.password.length < 6) {
            toast.error('Password must be at least 6 characters')
            return
        }
        setLoading(true)
        try {
            await authAPI.register(form)
            toast.success('Account created! Please sign in.')
            navigate('/login')
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Registration failed')
        } finally {
            setLoading(false)
        }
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
                    <p className="text-slate-400 text-lg mt-2">Create your account</p>
                </div>

                {/* Card */}
                <div className="glass-card p-10">
                    <h2 className="text-2xl font-bold text-white mb-1">Create Account</h2>
                    <p className="text-slate-400 text-base mb-8">Fill in the details below to get started</p>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Full Name */}
                        <div>
                            <label className="block text-base font-semibold text-slate-200 mb-2">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none z-10" />
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="John Doe"
                                    value={form.full_name}
                                    onChange={e => setForm({ ...form, full_name: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-base font-semibold text-slate-200 mb-2">Email Address</label>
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
                            <label className="block text-base font-semibold text-slate-200 mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none z-10" />
                                <input
                                    type="password"
                                    className="input-field"
                                    placeholder="Minimum 6 characters"
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {/* Account Type */}
                        <div>
                            <label className="block text-base font-semibold text-slate-200 mb-3">Account Type</label>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { value: 'farmer', icon: Leaf, label: '🌾 Farmer', color: 'text-green-300' },
                                    { value: 'admin', icon: UserCheck, label: '🛡️ Admin', color: 'text-purple-300' },
                                ].map(({ value, label, color }) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setForm({ ...form, role: value })}
                                        className={`flex items-center justify-center gap-2 p-4 rounded-xl border text-base font-semibold transition-all ${form.role === value
                                                ? 'bg-green-500/20 border-green-500/50 text-green-300'
                                                : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                                            }`}
                                    >
                                        <span className={`text-base ${color}`}>{label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-primary w-full justify-center py-4 text-lg"
                            disabled={loading}
                        >
                            {loading ? <span className="spinner" /> : null}
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="text-center text-base text-slate-400 mt-7">
                        Already have an account?{' '}
                        <Link to="/login" className="text-green-400 hover:text-green-300 font-bold transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
