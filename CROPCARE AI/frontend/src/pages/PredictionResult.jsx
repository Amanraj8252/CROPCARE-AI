import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { farmerAPI } from '../api'
import Layout from '../components/Layout'
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ReferenceLine, Area, AreaChart
} from 'recharts'
import { AlertTriangle, CheckCircle, Leaf, MapPin, Calendar, ArrowLeft, Info } from 'lucide-react'

const SEVERITY_STYLE = {
    none: { cls: 'severity-none', label: 'Healthy', icon: CheckCircle, iconCls: 'text-green-400' },
    mild: { cls: 'severity-mild', label: 'Mild', icon: AlertTriangle, iconCls: 'text-yellow-400' },
    moderate: { cls: 'severity-moderate', label: 'Moderate', icon: AlertTriangle, iconCls: 'text-orange-400' },
    severe: { cls: 'severity-severe', label: 'Severe', icon: AlertTriangle, iconCls: 'text-red-400' },
}

const RISK_COLOR = { low: '#22c55e', medium: '#eab308', high: '#f97316', critical: '#ef4444' }

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null
    const d = payload[0].payload
    return (
        <div className="glass-card p-3 text-xs">
            <p className="text-slate-300 mb-1">{d.date}</p>
            <p className="font-semibold" style={{ color: RISK_COLOR[d.risk_level] }}>
                Risk: {d.risk_score}% ({d.risk_level})
            </p>
        </div>
    )
}

export default function PredictionResult() {
    const { id } = useParams()
    const location = useLocation()
    const [prediction, setPrediction] = useState(location.state?.prediction || null)
    const [loading, setLoading] = useState(!prediction)
    const [forecastDays, setForecastDays] = useState(7)

    useEffect(() => {
        if (!prediction) {
            farmerAPI.getPrediction(id)
                .then(r => setPrediction(r.data))
                .finally(() => setLoading(false))
        }
    }, [id])

    if (loading) return (
        <Layout>
            <div className="p-8 space-y-4">
                {[...Array(4)].map((_, i) => <div key={i} className="h-32 skeleton rounded-2xl" />)}
            </div>
        </Layout>
    )

    if (!prediction) return (
        <Layout>
            <div className="p-8 text-center text-slate-400">
                Prediction not found. <Link to="/history" className="text-green-400">Go back</Link>
            </div>
        </Layout>
    )

    const severity = SEVERITY_STYLE[prediction.severity] || SEVERITY_STYLE.mild
    const SevIcon = severity.icon
    const chartData = (prediction.forecast_data || []).slice(0, forecastDays)
    const avgRisk = chartData.length ? (chartData.reduce((s, d) => s + d.risk_score, 0) / chartData.length).toFixed(1) : 0
    const peakRisk = chartData.length ? Math.max(...chartData.map(d => d.risk_score)).toFixed(1) : 0

    return (
        <Layout>
            <div className="p-8 max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link to="/history" className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors">
                        <ArrowLeft className="w-4 h-4 text-slate-300" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Disease Analysis Report</h1>
                        <p className="text-slate-400 text-sm mt-0.5">
                            {prediction.crop_type} · {new Date(prediction.created_at).toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Disease Result Card */}
                <div className="glass-card p-6 border border-slate-700/50">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                        {/* Image */}
                        <div className="relative flex-shrink-0">
                            <img
                                src={`http://localhost:8000/${prediction.image_path}`}
                                alt="Scanned leaf"
                                onError={e => { e.target.src = 'https://placehold.co/160x160/1e293b/22c55e?text=Leaf' }}
                                className="w-40 h-40 rounded-2xl object-cover border border-slate-700"
                            />
                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/40 to-transparent" />
                            <span className="absolute bottom-2 left-2 text-xs text-slate-300 bg-black/50 px-2 py-0.5 rounded-full">
                                Original
                            </span>
                        </div>

                        {/* Details */}
                        <div className="flex-1 space-y-3">
                            <div className="flex items-center gap-3">
                                <SevIcon className={`w-6 h-6 ${severity.iconCls}`} />
                                <h2 className="text-xl font-bold text-white">{prediction.disease_name}</h2>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${severity.cls}`}>
                                    {severity.label} Infection
                                </span>
                                <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                    <Leaf className="w-3 h-3 inline mr-1" />{prediction.crop_type}
                                </span>
                            </div>

                            {/* Confidence */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-slate-400">AI Confidence</span>
                                    <span className="text-sm font-bold text-white">{(prediction.confidence * 100).toFixed(1)}%</span>
                                </div>
                                <div className="confidence-bar">
                                    <div
                                        className="confidence-fill"
                                        style={{
                                            width: `${prediction.confidence * 100}%`,
                                            background: `linear-gradient(90deg, #16a34a, ${prediction.confidence > 0.8 ? '#22c55e' : '#f59e0b'})`
                                        }}
                                    />
                                </div>
                            </div>

                            {prediction.location_name && (
                                <p className="text-sm text-slate-400 flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-green-400" /> {prediction.location_name}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Treatment */}
                {prediction.treatment && (
                    <div className="glass-card p-6">
                        <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
                            <Info className="w-4 h-4 text-green-400" /> Treatment Recommendation
                        </h3>
                        <p className="text-slate-300 text-sm leading-relaxed">{prediction.treatment}</p>
                    </div>
                )}

                {/* Forecast Chart */}
                {chartData.length > 0 && (
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-semibold text-white flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-green-400" /> Risk Forecast
                            </h3>
                            <div className="flex gap-2">
                                {[7, 14, 30].map(d => (
                                    <button
                                        key={d}
                                        onClick={() => setForecastDays(d)}
                                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${forecastDays === d
                                                ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                                                : 'text-slate-400 hover:text-slate-200 border border-transparent'
                                            }`}
                                    >
                                        {d}d
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Summary stats */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            {[
                                { label: 'Avg Risk', value: `${avgRisk}%`, color: '#22c55e' },
                                { label: 'Peak Risk', value: `${peakRisk}%`, color: '#ef4444' },
                                { label: 'Days Tracked', value: chartData.length, color: '#94a3b8' },
                            ].map(({ label, value, color }) => (
                                <div key={label} className="text-center p-3 rounded-xl bg-slate-800/50">
                                    <p className="text-lg font-bold" style={{ color }}>{value}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                                </div>
                            ))}
                        </div>

                        <ResponsiveContainer width="100%" height={240}>
                            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} label={{ value: 'Day', position: 'insideBottomRight', fill: '#64748b', fontSize: 10 }} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} domain={[0, 100]} />
                                <Tooltip content={<CustomTooltip />} />
                                <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="4 2" label={{ value: 'High', fill: '#ef4444', fontSize: 10 }} />
                                <ReferenceLine y={45} stroke="#f97316" strokeDasharray="4 2" label={{ value: 'Med', fill: '#f97316', fontSize: 10 }} />
                                <Area type="monotone" dataKey="risk_score" stroke="#ef4444" strokeWidth={2} fill="url(#riskGradient)" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>

                        <div className="flex justify-center gap-6 mt-3 text-xs">
                            {Object.entries(RISK_COLOR).map(([l, c]) => (
                                <span key={l} className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: c }} />
                                    <span className="text-slate-400 capitalize">{l}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    )
}
