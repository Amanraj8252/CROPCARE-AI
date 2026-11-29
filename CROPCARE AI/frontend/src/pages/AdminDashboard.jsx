import { useEffect, useState } from 'react'
import { adminAPI } from '../api'
import Layout from '../components/Layout'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Users, Activity, TrendingUp, AlertCircle } from 'lucide-react'

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4']

export default function AdminDashboard() {
    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        adminAPI.getAnalytics()
            .then(r => setAnalytics(r.data))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return (
        <Layout>
            <div className="p-8 grid grid-cols-2 gap-4">
                {[...Array(6)].map((_, i) => <div key={i} className="h-40 skeleton rounded-2xl" />)}
            </div>
        </Layout>
    )

    const { users, predictions, disease_distribution, crop_distribution, monthly_predictions } = analytics || {}

    return (
        <Layout>
            <div className="p-8 space-y-8">
                <div>
                    <h1 className="text-2xl font-bold text-white">Admin Analytics</h1>
                    <p className="text-slate-400 mt-1">System-wide overview of all users and predictions</p>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Users', value: users?.total, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                        { label: 'Farmers', value: users?.farmers, icon: Activity, color: 'text-green-400', bg: 'bg-green-500/10' },
                        { label: 'Admins', value: users?.admins, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                        { label: 'Total Predictions', value: predictions?.total, icon: AlertCircle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                    ].map(({ label, value, icon: Icon, color, bg }) => (
                        <div key={label} className="stat-card">
                            <div className={`inline-flex p-2.5 rounded-xl ${bg} mb-3`}>
                                <Icon className={`w-5 h-5 ${color}`} />
                            </div>
                            <p className="text-2xl font-bold text-white">{value ?? '—'}</p>
                            <p className="text-sm text-slate-400 mt-0.5">{label}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Disease Distribution */}
                    {disease_distribution?.length > 0 && (
                        <div className="glass-card p-6">
                            <h3 className="text-base font-semibold text-white mb-4">Top Diseases Detected</h3>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={disease_distribution.slice(0, 6)} layout="vertical" margin={{ left: 10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                                    <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} />
                                    <YAxis dataKey="disease" type="category" tick={{ fill: '#94a3b8', fontSize: 10 }} width={120} />
                                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                                    <Bar dataKey="count" fill="#22c55e" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {/* Crop Distribution Pie */}
                    {crop_distribution?.length > 0 && (
                        <div className="glass-card p-6">
                            <h3 className="text-base font-semibold text-white mb-4">Crop Type Distribution</h3>
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie data={crop_distribution} dataKey="count" nameKey="crop" cx="50%" cy="50%" outerRadius={80} label={({ crop, percent }) => `${crop} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                        {crop_distribution.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Monthly Trend */}
                {monthly_predictions?.length > 0 && (
                    <div className="glass-card p-6">
                        <h3 className="text-base font-semibold text-white mb-4">Monthly Predictions Trend</h3>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={[...monthly_predictions].reverse()}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                                <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>
        </Layout>
    )
}
