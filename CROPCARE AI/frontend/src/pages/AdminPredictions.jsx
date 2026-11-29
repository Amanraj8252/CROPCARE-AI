import { useEffect, useState } from 'react'
import { adminAPI } from '../api'
import Layout from '../components/Layout'
import toast from 'react-hot-toast'
import { Trash2, Search, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'

const SEVERITY_COLOR = {
    none: 'severity-none', mild: 'severity-mild',
    moderate: 'severity-moderate', severe: 'severity-severe',
}

export default function AdminPredictions() {
    const [predictions, setPredictions] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        adminAPI.getPredictions()
            .then(r => setPredictions(r.data))
            .finally(() => setLoading(false))
    }, [])

    const deletePrediction = async (id) => {
        if (!confirm('Delete this prediction?')) return
        try {
            await adminAPI.deletePrediction(id)
            setPredictions(ps => ps.filter(p => p.id !== id))
            toast.success('Prediction deleted')
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Delete failed')
        }
    }

    const filtered = predictions.filter(p =>
        p.disease_name.toLowerCase().includes(search.toLowerCase()) ||
        p.crop_type.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <Layout>
            <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">All Predictions</h1>
                        <p className="text-slate-400 mt-1">{predictions.length} total records</p>
                    </div>
                </div>

                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        className="input-field pl-11"
                        placeholder="Search by disease or crop type..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="glass-card overflow-hidden">
                    {loading ? (
                        <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-14 skeleton rounded-xl" />)}</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>User ID</th>
                                        <th>Crop</th>
                                        <th>Disease</th>
                                        <th>Confidence</th>
                                        <th>Severity</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(p => (
                                        <tr key={p.id}>
                                            <td className="text-slate-500 text-xs font-mono">#{p.id}</td>
                                            <td className="text-slate-500 text-xs">User #{p.user_id}</td>
                                            <td className="font-medium text-white">{p.crop_type}</td>
                                            <td>{p.disease_name}</td>
                                            <td>
                                                <span className="text-xs font-medium text-slate-300">
                                                    {(p.confidence * 100).toFixed(1)}%
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${SEVERITY_COLOR[p.severity] || 'severity-mild'}`}>
                                                    {p.severity}
                                                </span>
                                            </td>
                                            <td className="text-slate-500 text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => deletePrediction(p.id)}
                                                        className="btn-danger"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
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
