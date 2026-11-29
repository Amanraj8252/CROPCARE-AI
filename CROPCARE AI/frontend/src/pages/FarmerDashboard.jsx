import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { farmerAPI } from '../api'
import Layout from '../components/Layout'
import { Upload, Activity, AlertTriangle, CheckCircle, TrendingUp, Clock, ChevronRight } from 'lucide-react'

const SEVERITY_COLOR = {
    none: 'severity-none', mild: 'severity-mild',
    moderate: 'severity-moderate', severe: 'severity-severe',
}

export default function FarmerDashboard() {
    const { user } = useAuth()
    const [stats, setStats] = useState(null)
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        Promise.all([farmerAPI.getDashboard(), farmerAPI.getHistory(0, 5)])
            .then(([statsRes, histRes]) => {
                setStats(statsRes.data)
                setHistory(histRes.data)
            })
            .finally(() => setLoading(false))
    }, [])

    const statCards = stats ? [
        { label: 'Total Scans', value: stats.total_predictions, icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        { label: 'Unique Diseases', value: stats.unique_diseases, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        { label: 'Avg Confidence', value: `${(stats.avg_confidence * 100).toFixed(1)}%`, icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-500/10' },
        { label: 'This Month', value: stats.predictions_this_month, icon: Clock, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    ] : []

    return (
        <Layout>
            <div className="p-8 space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Welcome back, <span className="gradient-text">{user?.full_name?.split(' ')[0]}</span> 👋
                        </h1>
                        <p className="text-slate-400 mt-1">Monitor your crop health and disease predictions</p>
                    </div>
                    <Link to="/predict" className="btn-primary glow-green">
                        <Upload className="w-4 h-4" />
                        Scan New Crop
                    </Link>
                </div>

                {/* Stats */}
                {loading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="stat-card h-24 skeleton" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
                            <div key={label} className="stat-card">
                                <div className={`inline-flex p-2.5 rounded-xl ${bg} mb-3`}>
                                    <Icon className={`w-5 h-5 ${color}`} />
                                </div>
                                <p className="text-2xl font-bold text-white">{value}</p>
                                <p className="text-sm text-slate-400 mt-0.5">{label}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Severity Breakdown */}
                {stats && Object.keys(stats.severity_breakdown).length > 0 && (
                    <div className="glass-card p-6">
                        <h3 className="text-lg font-semibold text-white mb-4">Severity Breakdown</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {Object.entries(stats.severity_breakdown).map(([sev, count]) => (
                                <div key={sev} className="text-center p-4 rounded-xl bg-slate-800/50">
                                    <p className="text-xl font-bold text-white">{count}</p>
                                    <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${SEVERITY_COLOR[sev] || 'severity-mild'}`}>
                                        {sev}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Most Common Disease */}
                {stats?.most_common_disease && (
                    <div className="glass-card p-6 border-l-4 border-amber-500/50">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                            <div>
                                <p className="text-sm text-slate-400">Most Frequently Detected Disease</p>
                                <p className="text-white font-semibold">{stats.most_common_disease}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Recent Predictions */}
                <div className="glass-card">
                    <div className="flex items-center justify-between p-6 border-b border-slate-800/50">
                        <h3 className="text-lg font-semibold text-white">Recent Scans</h3>
                        <Link to="/history" className="text-sm text-green-400 hover:text-green-300 flex items-center gap-1">
                            View all <ChevronRight className="w-3 h-3" />
                        </Link>
                    </div>
                    {loading ? (
                        <div className="p-6 space-y-3">
                            {[...Array(3)].map((_, i) => <div key={i} className="h-14 skeleton rounded-xl" />)}
                        </div>
                    ) : history.length === 0 ? (
                        <div className="p-12 text-center">
                            <Upload className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                            <p className="text-slate-400">No predictions yet.</p>
                            <Link to="/predict" className="btn-primary mt-4 inline-flex">Start your first scan</Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Crop</th>
                                        <th>Disease</th>
                                        <th>Confidence</th>
                                        <th>Severity</th>
                                        <th>Date</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {history.map(p => (
                                        <tr key={p.id} className="group">
                                            <td className="font-medium text-white">{p.crop_type}</td>
                                            <td>{p.disease_name}</td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <div className="confidence-bar w-16">
                                                        <div className="confidence-fill bg-green-500" style={{ width: `${(p.confidence * 100).toFixed(0)}%` }} />
                                                    </div>
                                                    <span className="text-xs">{(p.confidence * 100).toFixed(1)}%</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${SEVERITY_COLOR[p.severity] || 'severity-mild'}`}>
                                                    {p.severity}
                                                </span>
                                            </td>
                                            <td className="text-slate-500 text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                                            <td>
                                                <Link to={`/history/${p.id}`} className="text-green-400 hover:text-green-300 text-xs flex items-center gap-1">
                                                    View <ChevronRight className="w-3 h-3" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Quick tip */}
                <div className="glass-card p-5 flex items-start gap-4">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-white">Pro Tip</p>
                        <p className="text-sm text-slate-400 mt-0.5">
                            For best accuracy, upload clear, well-lit photos of individual leaves showing visible symptoms on a plain background.
                        </p>
                    </div>
                </div>
            </div>
        </Layout>
    )
}
