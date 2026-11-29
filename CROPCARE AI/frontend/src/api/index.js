import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

const api = axios.create({
    baseURL: API_BASE,
    timeout: 30000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Handle 401 globally
api.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

// ─── Auth ───────────────────────────────────────────────────────────────────
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
}

// ─── Farmer ─────────────────────────────────────────────────────────────────
export const farmerAPI = {
    predict: (formData) =>
        api.post('/farmer/predict', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    getHistory: (skip = 0, limit = 20) =>
        api.get(`/farmer/history?skip=${skip}&limit=${limit}`),
    getPrediction: (id) => api.get(`/farmer/predictions/${id}`),
    getDashboard: () => api.get('/farmer/dashboard'),
}

// ─── Admin ──────────────────────────────────────────────────────────────────
export const adminAPI = {
    getUsers: (role) => api.get(`/admin/users${role ? `?role=${role}` : ''}`),
    getPredictions: () => api.get('/admin/predictions'),
    deletePrediction: (id) => api.delete(`/admin/predictions/${id}`),
    toggleUser: (id) => api.put(`/admin/users/${id}/toggle-active`),
    getAnalytics: () => api.get('/admin/analytics'),
}

export default api
