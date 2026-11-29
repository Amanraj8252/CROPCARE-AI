import { useEffect, useState } from 'react'
import { adminAPI } from '../api'
import Layout from '../components/Layout'
import toast from 'react-hot-toast'
import { Users, Search, ToggleRight, ToggleLeft } from 'lucide-react'

export default function AdminUsers() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        adminAPI.getUsers()
            .then(r => setUsers(r.data))
            .finally(() => setLoading(false))
    }, [])

    const toggleUser = async (id) => {
        try {
            const res = await adminAPI.toggleUser(id)
            setUsers(us => us.map(u => u.id === id ? { ...u, is_active: res.data.is_active } : u))
            toast.success(res.data.message)
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Action failed')
        }
    }

    const filtered = users.filter(u =>
        u.full_name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <Layout>
            <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">User Management</h1>
                        <p className="text-slate-400 mt-1">{users.length} total users</p>
                    </div>
                </div>

                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        className="input-field pl-11"
                        placeholder="Search by name or email..."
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
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                        <th>Joined</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(u => (
                                        <tr key={u.id}>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-lg bg-green-600/30 flex items-center justify-center text-green-400 text-xs font-bold">
                                                        {u.full_name.charAt(0)}
                                                    </div>
                                                    <span className="font-medium text-white">{u.full_name}</span>
                                                </div>
                                            </td>
                                            <td className="text-slate-400">{u.email}</td>
                                            <td>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin'
                                                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                                        : 'bg-green-500/20 text-green-300 border border-green-500/30'
                                                    }`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${u.is_active
                                                        ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                                                        : 'bg-red-500/20 text-red-300 border border-red-500/30'
                                                    }`}>
                                                    {u.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="text-slate-500 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                                            <td>
                                                <button
                                                    onClick={() => toggleUser(u.id)}
                                                    className={`flex items-center gap-1 text-xs font-medium transition-colors ${u.is_active ? 'text-red-400 hover:text-red-300' : 'text-green-400 hover:text-green-300'
                                                        }`}
                                                >
                                                    {u.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                                                    {u.is_active ? 'Deactivate' : 'Activate'}
                                                </button>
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
