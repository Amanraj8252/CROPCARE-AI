import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { farmerAPI } from '../api'
import Layout from '../components/Layout'
import toast from 'react-hot-toast'
import { Upload, ImagePlus, Leaf, MapPin, X, ChevronDown } from 'lucide-react'

const CROP_TYPES = ['Tomato', 'Potato', 'Corn', 'Wheat', 'Rice', 'Soybean', 'Cotton', 'Sugarcane', 'Other']

export default function PredictPage() {
    const [image, setImage] = useState(null)
    const [preview, setPreview] = useState(null)
    const [cropType, setCropType] = useState('')
    const [location, setLocation] = useState({ lat: null, lon: null, name: '' })
    const [dragOver, setDragOver] = useState(false)
    const [loading, setLoading] = useState(false)
    const fileRef = useRef(null)
    const navigate = useNavigate()

    const handleFile = (file) => {
        if (!file) return
        if (!file.type.startsWith('image/')) { toast.error('Please upload an image file'); return }
        if (file.size > 10 * 1024 * 1024) { toast.error('File too large (max 10MB)'); return }
        setImage(file)
        setPreview(URL.createObjectURL(file))
    }

    const getLocation = () => {
        if (!navigator.geolocation) { toast.error('Geolocation not supported'); return }
        navigator.geolocation.getCurrentPosition(
            pos => {
                setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude, name: 'Auto-detected' })
                toast.success('Location detected!')
            },
            () => toast.error('Could not get location')
        )
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!image) { toast.error('Please upload a crop image'); return }
        if (!cropType) { toast.error('Please select a crop type'); return }

        setLoading(true)
        const formData = new FormData()
        formData.append('image', image)
        formData.append('crop_type', cropType)
        if (location.lat) formData.append('latitude', location.lat)
        if (location.lon) formData.append('longitude', location.lon)
        if (location.name) formData.append('location_name', location.name)

        try {
            const res = await farmerAPI.predict(formData)
            toast.success('Analysis complete!')
            navigate(`/history/${res.data.id}`, { state: { prediction: res.data } })
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Prediction failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Layout>
            <div className="p-8 max-w-3xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Detect Crop Disease</h1>
                    <p className="text-slate-400 mt-1">Upload a leaf image to get instant AI-powered disease analysis</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Image Upload */}
                    <div className="glass-card p-6">
                        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                            <ImagePlus className="w-4 h-4 text-green-400" /> Upload Leaf Image
                        </h3>

                        <div
                            className={`upload-zone ${dragOver ? 'drag-over' : ''} ${preview ? 'border-green-500/50' : ''}`}
                            onClick={() => fileRef.current?.click()}
                            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
                        >
                            {preview ? (
                                <div className="relative inline-block">
                                    <img src={preview} alt="Leaf preview" className="max-h-64 rounded-xl object-contain" />
                                    <button
                                        type="button"
                                        onClick={e => { e.stopPropagation(); setImage(null); setPreview(null) }}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                                        <Upload className="w-8 h-8 text-green-400" />
                                    </div>
                                    <p className="text-slate-300 font-medium">Drop image here or click to browse</p>
                                    <p className="text-slate-500 text-sm mt-1">JPG, PNG, WebP up to 10MB</p>
                                </div>
                            )}
                        </div>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
                    </div>

                    {/* Crop Type */}
                    <div className="glass-card p-6">
                        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                            <Leaf className="w-4 h-4 text-green-400" /> Select Crop Type
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                            {CROP_TYPES.map(crop => (
                                <button
                                    key={crop}
                                    type="button"
                                    onClick={() => setCropType(crop)}
                                    className={`p-3 rounded-xl border text-sm font-medium transition-all text-center ${cropType === crop
                                            ? 'bg-green-500/20 border-green-500/50 text-green-300'
                                            : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                                        }`}
                                >
                                    {crop}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Location (Optional) */}
                    <div className="glass-card p-6">
                        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-green-400" /> Location{' '}
                            <span className="text-xs text-slate-500 font-normal">(optional)</span>
                        </h3>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                className="input-field flex-1"
                                placeholder="Enter location name (e.g., Punjab, India)"
                                value={location.name}
                                onChange={e => setLocation({ ...location, name: e.target.value })}
                            />
                            <button
                                type="button"
                                onClick={getLocation}
                                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:border-green-500/50 hover:text-green-300 transition-all text-sm font-medium flex items-center gap-2"
                            >
                                <MapPin className="w-4 h-4" /> Auto
                            </button>
                        </div>
                        {location.lat && (
                            <p className="text-xs text-green-400/80 mt-2">
                                📍 {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
                            </p>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading || !image || !cropType}
                        className="btn-primary w-full justify-center py-4 text-base glow-green"
                    >
                        {loading ? (
                            <>
                                <span className="spinner" />
                                Analyzing with AI...
                            </>
                        ) : (
                            <>
                                <Upload className="w-5 h-5" />
                                Analyze Crop Disease
                            </>
                        )}
                    </button>
                </form>
            </div>
        </Layout>
    )
}
