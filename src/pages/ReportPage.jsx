import { useState, useEffect } from 'react'
import { AlertTriangle, MapPin, Send, CheckCircle, CloudRain, Navigation } from 'lucide-react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { submitIncident, reverseGeocodeRoad } from '../services/incidentService'
import { fetchLiveWeather } from '../services/weatherService'
import { getLiveUserCoordinates, VELLORE_DEFAULT } from '../services/locationService'

const incidentTypes = [
  'Waterlogging',
  'Accident',
  'Road Blockage',
  'Construction',
  'Heavy Rainfall',
  'Pothole / Damaged Road',
]

const pinIcon = new L.DivIcon({
  className: '',
  html: `<div style="width:20px; height:20px; border-radius:50%; background:#ef4444; border:3px solid white; box-shadow:0 0 10px #ef4444;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

function LocationPicker({ position, onPick }) {
  useMapEvents({
    click: (e) => onPick(e.latlng.lat, e.latlng.lng)
  })
  return position ? <Marker position={[position.lat, position.lng]} icon={pinIcon} /> : null
}

function MapFlyTo({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position && position.lat && position.lng) {
      map.flyTo([position.lat, position.lng], 14, { animate: true })
    }
  }, [position, map])
  return null
}

function ReportPage() {
  const [form, setForm] = useState({
    reporter_name: '',
    incident_type: 'Waterlogging',
    severity: 'medium',
    road: 'Katpadi Railway Underbridge, Vellore',
    description: '',
    latitude: VELLORE_DEFAULT.lat,
    longitude: VELLORE_DEFAULT.lng,
    rainfall_mm: 0,
  })

  const [loadingLoc, setLoadingLoc] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [liveWeather, setLiveWeather] = useState(null)

  useEffect(() => {
    handleAutoGPS()
  }, [])

  const handleAutoGPS = async () => {
    setLoadingLoc(true)
    const loc = await getLiveUserCoordinates()
    const road = await reverseGeocodeRoad(loc.lat, loc.lng)
    const weather = await fetchLiveWeather(loc.lat, loc.lng)

    setLiveWeather(weather)
    setForm(f => ({
      ...f,
      latitude: loc.lat,
      longitude: loc.lng,
      road: road || 'Vellore, Tamil Nadu',
      rainfall_mm: weather.rain_mm
    }))
    setLoadingLoc(false)
  }

  const handleMapPick = async (lat, lng) => {
    const road = await reverseGeocodeRoad(lat, lng)
    const weather = await fetchLiveWeather(lat, lng)
    setLiveWeather(weather)
    setForm(f => ({
      ...f,
      latitude: lat,
      longitude: lng,
      road,
      rainfall_mm: weather.rain_mm
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.road || !form.description) {
      alert('Please provide road name and a short description!')
      return
    }

    setSubmitting(true)
    await submitIncident(form)
    setSubmitting(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center bg-slate-900 px-4">
        <div className="text-center bg-slate-800 border border-green-700/60 rounded-3xl p-8 max-w-md shadow-2xl">
          <CheckCircle size={56} className="text-green-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Road Report Transmitted!</h2>
          <p className="text-slate-300 text-sm mb-4 leading-relaxed">
            Your report at <strong className="text-blue-400">{form.road}</strong> has been logged to the real-time road intelligence network.
          </p>
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700 text-xs text-slate-400 mb-6 text-left space-y-1">
            <div>• Initial Status: <span className="text-yellow-400 font-semibold">Caution</span></div>
            <div>• TrustGrid Baseline: <span className="text-blue-400 font-semibold">55% Confidence</span></div>
            <div>• Open-Meteo Rainfall: <span className="text-blue-300 font-semibold">{form.rainfall_mm} mm/h</span></div>
          </div>
          <button
            onClick={() => setSubmitted(false)}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold transition-all"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-900 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-500/10 border border-orange-500/30 rounded-xl text-orange-400">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Broadcast Road Incident</h1>
              <p className="text-slate-400 text-xs">Vellore Smart Road Intelligence Network</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAutoGPS}
            disabled={loadingLoc}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-900/40 border border-blue-600 hover:bg-blue-800 text-blue-300 rounded-xl text-xs font-semibold transition-all"
          >
            <Navigation size={13} className={loadingLoc ? 'animate-spin' : ''} />
            {loadingLoc ? 'Detecting Location...' : 'Use My GPS'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Your Name / Handle</label>
              <input
                type="text"
                placeholder="e.g. Commuter Manoj or Anonymous"
                value={form.reporter_name}
                onChange={e => setForm(f => ({ ...f, reporter_name: e.target.value }))}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Disruption Type *</label>
              <select
                value={form.incident_type}
                onChange={e => setForm(f => ({ ...f, incident_type: e.target.value }))}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              >
                {incidentTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Severity Level</label>
              <div className="grid grid-cols-3 gap-2">
                {['low', 'medium', 'high'].map(sev => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, severity: sev }))}
                    className={`py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                      form.severity === sev
                        ? sev === 'high' ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/30'
                          : sev === 'medium' ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-900/30'
                          : 'bg-green-600 border-green-500 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Road / Area Name *</label>
              <input
                type="text"
                required
                placeholder="Auto-detected or enter road name"
                value={form.road}
                onChange={e => setForm(f => ({ ...f, road: e.target.value }))}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Ground Description *</label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Katpadi subway flooded; light motor vehicles cannot cross."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            {liveWeather && (
              <div className="p-3 bg-blue-950/40 border border-blue-800/60 rounded-xl flex items-center justify-between text-xs">
                <span className="text-blue-300 flex items-center gap-1.5">
                  <CloudRain size={14} /> Open-Meteo Precipitation (Vellore):
                </span>
                <span className="font-bold text-white">{liveWeather.rain_mm} mm/h ({liveWeather.floodRisk})</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-orange-900/30 transition-all"
            >
              <Send size={16} />
              {submitting ? 'Broadcasting...' : 'Broadcast to Community & Authorities'}
            </button>
          </form>

          {/* Interactive Map Point Picker */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex flex-col h-[480px]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                <MapPin size={13} className="text-red-400" /> Tap on Map to Pin Exact Road
              </span>
              <span className="text-[11px] text-slate-400">
                {form.latitude.toFixed(4)}, {form.longitude.toFixed(4)}
              </span>
            </div>

            <div className="flex-1 rounded-xl overflow-hidden border border-slate-700">
              <MapContainer
                center={[form.latitude, form.longitude]}
                zoom={14}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapFlyTo position={{ lat: form.latitude, lng: form.longitude }} />
                <LocationPicker
                  position={{ lat: form.latitude, lng: form.longitude }}
                  onPick={handleMapPick}
                />
              </MapContainer>
            </div>
            
            <p className="text-[11px] text-slate-400 mt-2 text-center">
              Click anywhere on Vellore streets to automatically extract the street name and coordinates!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReportPage
