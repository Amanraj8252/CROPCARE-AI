import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { farmerAPI } from '../api'
import Layout from '../components/Layout'
import { History, ChevronRight, Search, Filter } from 'lucide-react'

const SEVERITY_COLOR = {
    none: 'severity-none', mild: 'severity-mild',
    moderate: 'severity-moderate', severe: 'severity-severe',
}

export default function PredictionHistory() {
    const [predictions, setPredictions] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        farmerAPI.getHistory(0, 50)
            .then(r => setPredictions(r.data))
            .finally(() => setLoading(false))
    }, [])

    const filtered = predictions.filter(p =>
        p.disease_name.toLowerCase().includes(search.toLowerCase()) ||
        p.crop_type.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <Layout>
            <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Prediction History</h1>
                        <p className="text-slate-400 mt-1">{predictions.length} total analyses</p>
                    </div>
                    <Link to="/predict" className="btn-primary">New Scan</Link>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        className="input-field pl-11"
                        placeholder="Search by crop or disease name..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {/* Table */}
                <div className="glass-card overflow-hidden">
                    {loading ? (
                        <div className="p-8 space-y-3">
                            {[...Array(5)].map((_, i) => <div key={i} className="h-14 skeleton rounded-xl" />)}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="p-16 text-center">
                            <History className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                            <p className="text-slate-400">{search ? 'No results found.' : 'No predictions yet.'}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Crop</th>
                                        <th>Disease Detected</th>
                                        <th>Confidence</th>
                                        <th>Severity</th>
                                        <th>Location</th>
                                        <th>Date</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((p, i) => (
                                        <tr key={p.id}>
                                            <td className="text-slate-600 text-xs font-mono">#{p.id}</td>
                                            <td className="font-medium text-white">{p.crop_type}</td>
                                            <td>
                                                <span className="text-slate-200">{p.disease_name}</span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <div className="confidence-bar w-14">
                                                        <div
                                                            className="confidence-fill bg-green-500"
                                                            style={{ width: `${(p.confidence * 100).toFixed(0)}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-slate-400">{(p.confidence * 100).toFixed(1)}%</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${SEVERITY_COLOR[p.severity] || 'severity-mild'}`}>
                                                    {p.severity}
                                                </span>
                                            </td>
                                            <td className="text-slate-500 text-xs">
                                                {p.location_name || '—'}
                                            </td>
                                            <td className="text-slate-500 text-xs">
                                                {new Date(p.created_at).toLocaleDateString()}
                                            </td>
                                            <td>
                                                <Link
                                                    to={`/history/${p.id}`}
                                                    className="inline-flex items-center gap-1 text-green-400 hover:text-green-300 text-xs font-medium"
                                                >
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
            </div>
        </Layout>
    )
}
