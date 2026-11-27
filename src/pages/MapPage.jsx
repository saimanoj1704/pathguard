import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMapEvents, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { CloudRain, Navigation, AlertTriangle, ShieldCheck, ThumbsUp, ThumbsDown, CheckCircle2, RefreshCw, Zap, RotateCcw, LocateFixed, Radio } from 'lucide-react'
import { getIncidents, voteOnIncident, reverseGeocodeRoad, resetToRealDataset, submitIncident } from '../services/incidentService'
import { fetchLiveWeather } from '../services/weatherService'
import { fetchRealRoute } from '../services/routeService'
import { getLiveUserCoordinates, VELLORE_DEFAULT } from '../services/locationService'
import { supabase } from '../lib/supabaseClient'

// Custom map marker icon helper
const createCustomIcon = (color, label = '') => new L.DivIcon({
  className: 'custom-map-marker',
  html: `<div style="
    display:flex; align-items:center; justify-content:center;
    width:22px; height:22px; border-radius:50%;
    background:${color}; border:2px solid white;
    box-shadow: 0 0 10px ${color}; color:white; font-size:10px; font-weight:bold;
  ">${label}</div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

// Pulsating live user location marker
const userLocationIcon = new L.DivIcon({
  className: 'user-live-pin',
  html: `<div style="position:relative; width:22px; height:22px;">
    <div style="position:absolute; width:22px; height:22px; border-radius:50%; background:#3b82f6; border:3px solid white; box-shadow:0 0 12px #2563eb; z-index:2;"></div>
    <div style="position:absolute; width:44px; height:44px; border-radius:50%; background:rgba(59,130,246,0.35); top:-11px; left:-11px; animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite; z-index:1;"></div>
  </div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

const statusIcons = {
  closed: createCustomIcon('#ef4444', '!'),
  restricted: createCustomIcon('#f97316', '▲'),
  caution: createCustomIcon('#eab308', '•'),
  pending: createCustomIcon('#a855f7', '?'),
  resolved: createCustomIcon('#22c55e', '✓'),
}

// Map events and click listener
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => onMapClick(e.latlng)
  })
  return null
}

// Map view controller that dynamically flies to user position when center updates
function MapViewController({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, 14, { animate: true, duration: 1.2 })
    }
  }, [center, map])
  return null
}

function MapPage() {
  const [incidents, setIncidents] = useState([])
  const [selectedIncident, setSelectedIncident] = useState(null)
  
  // Start centered on Vellore
  const [center, setCenter] = useState([VELLORE_DEFAULT.lat, VELLORE_DEFAULT.lng])
  const [userLocation, setUserLocation] = useState(null)
  const [locatingUser, setLocatingUser] = useState(false)
  const [locationName, setLocationName] = useState('Vellore, Tamil Nadu')

  const [weather, setWeather] = useState(null)
  const [loadingWeather, setLoadingWeather] = useState(false)
  const [votingId, setVotingId] = useState(null)
  const [simulating, setSimulating] = useState(false)

  // Real OSRM Route Navigation state
  const [startPoint, setStartPoint] = useState(null)
  const [endPoint, setEndPoint] = useState(null)
  const [routeResults, setRouteResults] = useState(null)
  const [calculatingRoute, setCalculatingRoute] = useState(false)

  const loadData = async () => {
    const data = await getIncidents()
    setIncidents(data)
  }

  // Detect live location on mount & setup Realtime WebSockets
  useEffect(() => {
    loadData()
    handleLocateMe()

    const handleUpdate = () => loadData()
    window.addEventListener('pathguard_update', handleUpdate)

    // Supabase Live WebSocket Subscription
    const channel = supabase
      .channel('public_incidents_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incidents' },
        (payload) => {
          console.log('⚡ Supabase Realtime event received:', payload)
          loadData()
        }
      )
      .subscribe()

    return () => {
      window.removeEventListener('pathguard_update', handleUpdate)
      supabase.removeChannel(channel)
    }
  }, [])

  // Auto-detect location via GPS / IP and fetch weather
  const handleLocateMe = async () => {
    setLocatingUser(true)
    const loc = await getLiveUserCoordinates()
    const coords = [loc.lat, loc.lng]

    setUserLocation(coords)
    setCenter(coords)

    // Reverse geocode to find road / city name
    const street = await reverseGeocodeRoad(loc.lat, loc.lng)
    setLocationName(street)

    // Load real weather for this exact position
    loadWeather(loc.lat, loc.lng)
    setLocatingUser(false)
  }

  const loadWeather = async (lat, lng) => {
    setLoadingWeather(true)
    const w = await fetchLiveWeather(lat, lng)
    setWeather(w)
    setLoadingWeather(false)
  }

  const handleVote = async (incidentId, voteType) => {
    setVotingId(incidentId)
    await voteOnIncident(incidentId, voteType)
    await loadData()
    setVotingId(null)
  }

  const handleMapClick = async (latlng) => {
    if (!startPoint) {
      const road = await reverseGeocodeRoad(latlng.lat, latlng.lng)
      setStartPoint({ lat: latlng.lat, lng: latlng.lng, road })
    } else if (!endPoint) {
      const road = await reverseGeocodeRoad(latlng.lat, latlng.lng)
      setEndPoint({ lat: latlng.lat, lng: latlng.lng, road })
    }
  }

  const handleCalculateRoute = async () => {
    if (!startPoint || !endPoint) return
    setCalculatingRoute(true)
    const routes = await fetchRealRoute(startPoint, endPoint, incidents)
    setRouteResults(routes)
    setCalculatingRoute(false)
  }

  const resetRoute = () => {
    setStartPoint(null)
    setEndPoint(null)
    setRouteResults(null)
  }

  // Live Hackathon Pitch Demo: Simulates a sudden real flash-flood incident at user's current city
  const triggerLiveSimulation = async () => {
    setSimulating(true)
    const baseLat = userLocation ? userLocation[0] : VELLORE_DEFAULT.lat
    const baseLng = userLocation ? userLocation[1] : VELLORE_DEFAULT.lng

    const liveFlood = {
      reporter_name: 'Vellore Smart City Sensor #09',
      incident_type: 'Waterlogging',
      road: 'Katpadi Road near Old Bus Stand Underpass',
      description: 'FLASH ALERT: Inflow spike 2.1 ft after intense cloud burst. Water rising at 1.2 cm/min. Diverting heavy vehicles via bypass.',
      latitude: baseLat + (Math.random() - 0.5) * 0.015,
      longitude: baseLng + (Math.random() - 0.5) * 0.015,
      severity: 'high',
      rainfall_mm: 22.8
    }

    await submitIncident(liveFlood)
    await loadData()
    setSimulating(false)
  }

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-56px)] bg-slate-900">
      
      {/* Left Control Panel / Feed */}
      <div className="w-full md:w-96 bg-slate-800 border-r border-slate-700 flex flex-col h-full overflow-hidden z-10 shadow-xl">
        
        {/* Live Weather & Location Banner */}
        <div className="p-4 bg-slate-850 border-b border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Radio size={14} className="text-green-400 animate-pulse" /> Live Telemetry
            </span>
            <button
              onClick={handleLocateMe}
              disabled={locatingUser}
              className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-blue-600/30 border border-blue-500 text-blue-300 hover:bg-blue-600 hover:text-white transition-all"
            >
              <LocateFixed size={12} className={locatingUser ? 'animate-spin' : ''} />
              {locatingUser ? 'Locating...' : 'My Live Location'}
            </button>
          </div>

          <div className="text-xs text-slate-300 font-semibold mb-2 truncate">
            📍 <span className="text-white">{locationName}</span>
          </div>

          {weather ? (
            <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-700 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-white">{weather.temp_c}°C · {weather.isRaining ? 'Precipitation Active' : 'Sky Normal'}</div>
                <div className="text-xs text-slate-400">Rainfall: <strong className="text-blue-300">{weather.rain_mm} mm/h</strong></div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">Flood Hazard</div>
                <div className={`text-xs font-bold ${weather.riskColor}`}>{weather.floodRisk}</div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">Fetching live telemetry for your location...</div>
          )}
        </div>

        {/* Dynamic Real Routing Controls */}
        <div className="p-4 border-b border-slate-700 bg-slate-900/40">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Navigation size={14} className="text-green-400" /> Hazard-Aware Route Engine
            </h3>
            {(startPoint || endPoint) && (
              <button onClick={resetRoute} className="text-xs text-red-400 hover:underline">Reset</button>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
              <strong className="text-blue-400">Start (A):</strong> {startPoint ? startPoint.road : 'Click on map to pick Start'}
            </div>
            <div className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
              <strong className="text-green-400">Destination (B):</strong> {endPoint ? endPoint.road : 'Click on map to pick Destination'}
            </div>
            
            {startPoint && endPoint && (
              <button
                onClick={handleCalculateRoute}
                disabled={calculatingRoute}
                className="w-full mt-2 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg font-semibold flex items-center justify-center gap-1.5"
              >
                {calculatingRoute ? 'Computing Safe Routes...' : 'Calculate Safe Navigation Path'}
              </button>
            )}

            {routeResults && routeResults.length > 0 && (
              <div className="mt-3 p-2.5 rounded-lg bg-slate-800 border border-green-600/50">
                <div className="flex justify-between items-center text-white font-semibold">
                  <span>🚗 Recommended Path</span>
                  <span className="text-green-400">{routeResults[0].distanceKm} km</span>
                </div>
                <div className="text-slate-400 text-[11px] mt-1 flex justify-between">
                  <span>Est. Time: {routeResults[0].durationMins} mins</span>
                  <span>Safety: <strong className="text-green-400">{routeResults[0].safetyScore}/100</strong></span>
                </div>
                {routeResults[0].hazardCount > 0 ? (
                  <div className="text-orange-400 text-[11px] mt-1 flex items-center gap-1">
                    <AlertTriangle size={12} /> Diverted around {routeResults[0].hazardCount} road hazard(s)
                  </div>
                ) : (
                  <div className="text-emerald-400 text-[11px] mt-1 flex items-center gap-1">
                    <ShieldCheck size={12} /> 100% Clear of reported waterlogging / hazards
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Live Incident Stream */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Verified Incidents ({incidents.length})</span>
            <div className="flex items-center gap-2">
              <button
                onClick={triggerLiveSimulation}
                disabled={simulating}
                title="Simulate sudden live road disruption for hackathon presentation"
                className="flex items-center gap-1 px-2 py-0.5 bg-yellow-900/60 hover:bg-yellow-800 text-yellow-300 rounded border border-yellow-700 text-[10px] font-bold"
              >
                <Zap size={10} /> {simulating ? 'Surging...' : '+ Simulate Event'}
              </button>
              <button
                onClick={resetToRealDataset}
                title="Reset to Ground Truth Vellore Data"
                className="text-slate-400 hover:text-white"
              >
                <RotateCcw size={12} />
              </button>
            </div>
          </div>

          {incidents.map((inc) => (
            <div
              key={inc.id}
              onClick={() => {
                setSelectedIncident(inc)
                setCenter([inc.latitude, inc.longitude])
              }}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                selectedIncident?.id === inc.id ? 'bg-slate-700/80 border-blue-500 shadow-md' : 'bg-slate-800/80 border-slate-700 hover:border-slate-500'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-sm font-bold text-white">{inc.incident_type}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                  inc.road_impact === 'closed' ? 'bg-red-950 text-red-400 border-red-700' :
                  inc.road_impact === 'restricted' ? 'bg-orange-950 text-orange-400 border-orange-700' :
                  'bg-yellow-950 text-yellow-400 border-yellow-700'
                }`}>
                  {inc.road_impact || 'Caution'}
                </span>
              </div>
              <div className="text-xs text-slate-300 font-medium">{inc.road}</div>
              <div className="text-xs text-slate-400 line-clamp-2 mt-0.5">{inc.description}</div>

              <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1">
                  TrustGrid: <strong className="text-blue-300">{inc.trust_score || 50}%</strong>
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleVote(inc.id, 'confirm') }}
                    disabled={votingId === inc.id}
                    className="px-2 py-1 bg-green-900/40 hover:bg-green-900 text-green-300 rounded border border-green-700 flex items-center gap-1 text-[11px]"
                  >
                    <ThumbsUp size={11} /> {inc.confirms_count || 1}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleVote(inc.id, 'disagree') }}
                    disabled={votingId === inc.id}
                    className="px-2 py-1 bg-red-900/40 hover:bg-red-900 text-red-300 rounded border border-red-700 flex items-center gap-1 text-[11px]"
                  >
                    <ThumbsDown size={11} /> {inc.disagrees_count || 0}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Map View */}
      <div className="flex-1 relative h-full">
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onMapClick={handleMapClick} />
          <MapViewController center={center} />

          {/* User's Real Live Location Pin (Blue Pulsating) */}
          {userLocation && (
            <>
              <Marker position={userLocation} icon={userLocationIcon}>
                <Popup>
                  <div className="text-xs text-slate-900">
                    <strong className="text-blue-600">📍 You are here</strong>
                    <div className="text-slate-600 mt-0.5">{locationName}</div>
                  </div>
                </Popup>
              </Marker>
              <Circle
                center={userLocation}
                radius={200}
                pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.12 }}
              />
            </>
          )}

          {/* Draw Start & Destination Markers */}
          {startPoint && (
            <Marker position={[startPoint.lat, startPoint.lng]} icon={createCustomIcon('#3b82f6', 'A')}>
              <Popup><strong>Start Location:</strong><br />{startPoint.road}</Popup>
            </Marker>
          )}

          {endPoint && (
            <Marker position={[endPoint.lat, endPoint.lng]} icon={createCustomIcon('#10b981', 'B')}>
              <Popup><strong>Destination:</strong><br />{endPoint.road}</Popup>
            </Marker>
          )}

          {/* Draw Real OSRM Route Polylines */}
          {routeResults && routeResults.map((r, i) => (
            <Polyline
              key={i}
              positions={r.geometry.coordinates.map(([lng, lat]) => [lat, lng])}
              pathOptions={{
                color: r.isRecommended ? '#2563eb' : '#64748b',
                weight: r.isRecommended ? 6 : 3,
                opacity: r.isRecommended ? 0.9 : 0.4
              }}
            />
          ))}

          {/* Render Real Vellore Incident Markers & Hazard Radii */}
          {incidents.map((inc) => {
            const impact = inc.road_impact || 'caution'
            const markerIcon = statusIcons[impact] || statusIcons.caution
            const radiusColor = impact === 'closed' ? '#ef4444' : impact === 'restricted' ? '#f97316' : '#eab308'

            return (
              <Marker
                key={inc.id}
                position={[inc.latitude, inc.longitude]}
                icon={markerIcon}
                eventHandlers={{ click: () => setSelectedIncident(inc) }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs min-w-[200px]">
                    <div className="font-bold text-sm text-slate-800">{inc.incident_type}</div>
                    <div className="text-slate-600 font-medium">{inc.road}</div>
                    <div className="my-1.5 p-1.5 bg-slate-100 rounded text-slate-700">{inc.description}</div>
                    <div className="flex justify-between items-center text-[11px] mb-2">
                      <span>Status: <strong className="uppercase">{impact}</strong></span>
                      <span>Trust: <strong>{inc.trust_score || 50}%</strong></span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVote(inc.id, 'confirm')}
                        className="flex-1 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-center font-bold"
                      >
                        Confirm ({inc.confirms_count || 1})
                      </button>
                      <button
                        onClick={() => handleVote(inc.id, 'disagree')}
                        className="flex-1 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-center font-bold"
                      >
                        Disagree ({inc.disagrees_count || 0})
                      </button>
                    </div>
                  </div>
                </Popup>
                <Circle
                  center={[inc.latitude, inc.longitude]}
                  radius={300}
                  pathOptions={{ color: radiusColor, fillOpacity: 0.18 }}
                />
              </Marker>
            )
          })}
        </MapContainer>

        {/* Floating Quick Action Button */}
        <div className="absolute top-4 right-4 z-[400] flex flex-col items-end gap-2">
          <button
            onClick={handleLocateMe}
            className="flex items-center gap-1.5 bg-slate-900/95 backdrop-blur text-blue-400 hover:text-white hover:bg-blue-600 border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold shadow-2xl transition-all"
          >
            <LocateFixed size={14} className={locatingUser ? 'animate-spin' : ''} />
            Center on Vellore Live
          </button>
        </div>
      </div>
    </div>
  )
}

export default MapPage
