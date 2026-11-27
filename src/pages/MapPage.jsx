import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useState } from 'react'

// Fix default marker icons for Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Color-coded custom icons
const createIcon = (color) => new L.DivIcon({
  className: '',
  html: `<div style="
    width:16px; height:16px; border-radius:50%;
    background:${color}; border:2px solid white;
    box-shadow: 0 0 8px ${color};
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

const icons = {
  closed:      createIcon('#ef4444'),   // 🔴 Red
  restricted:  createIcon('#f97316'),   // 🟠 Orange
  caution:     createIcon('#eab308'),   // 🟡 Yellow
  unverified:  createIcon('#a855f7'),   // 🟣 Purple
  resolved:    createIcon('#22c55e'),   // 🟢 Green
}

// Demo incidents (your city — change coordinates to your city!)
const demoIncidents = [
  { id: 1, type: 'Waterlogging',   lat: 18.5204, lng: 73.8567, severity: 'High',   status: 'restricted',  road: 'MG Road, Pune',         time: '10 mins ago', confirms: 8, disagrees: 1 },
  { id: 2, type: 'Accident',       lat: 18.5290, lng: 73.8744, severity: 'Medium', status: 'caution',     road: 'FC Road, Pune',          time: '25 mins ago', confirms: 5, disagrees: 2 },
  { id: 3, type: 'Road Blockage',  lat: 18.5121, lng: 73.8372, severity: 'High',   status: 'closed',      road: 'Karve Road, Pune',       time: '5 mins ago',  confirms: 12, disagrees: 0 },
  { id: 4, type: 'Construction',   lat: 18.5350, lng: 73.8650, severity: 'Low',    status: 'caution',     road: 'JM Road, Pune',          time: '1 hr ago',    confirms: 3, disagrees: 1 },
  { id: 5, type: 'Pothole',        lat: 18.5080, lng: 73.8550, severity: 'Low',    status: 'unverified',  road: 'Sinhagad Road, Pune',    time: '2 mins ago',  confirms: 1, disagrees: 0 },
]

const statusColors = {
  closed:     'bg-red-900 text-red-300 border-red-700',
  restricted: 'bg-orange-900 text-orange-300 border-orange-700',
  caution:    'bg-yellow-900 text-yellow-300 border-yellow-700',
  unverified: 'bg-purple-900 text-purple-300 border-purple-700',
  resolved:   'bg-green-900 text-green-300 border-green-700',
}

function MapPage() {
  const [selected, setSelected] = useState(null)

  return (
    <div className="flex h-[calc(100vh-56px)]">

      {/* Sidebar */}
      <div className="w-80 bg-slate-800 border-r border-slate-700 overflow-y-auto flex-shrink-0">
        <div className="p-4 border-b border-slate-700">
          <h2 className="font-bold text-white text-lg">🔴 Live Incidents</h2>
          <p className="text-slate-400 text-xs mt-1">{demoIncidents.length} active alerts near you</p>
        </div>

        {/* Legend */}
        <div className="p-3 border-b border-slate-700 flex flex-wrap gap-2 text-xs">
          {[
            ['🔴', 'Closed'],
            ['🟠', 'Restricted'],
            ['🟡', 'Caution'],
            ['🟣', 'Unverified'],
            ['🟢', 'Resolved'],
          ].map(([dot, label]) => (
            <span key={label} className="flex items-center gap-1 text-slate-300">{dot} {label}</span>
          ))}
        </div>

        {/* Incident list */}
        {demoIncidents.map((inc) => (
          <div
            key={inc.id}
            onClick={() => setSelected(inc)}
            className={`p-4 border-b border-slate-700 cursor-pointer hover:bg-slate-700 transition-all
              ${selected?.id === inc.id ? 'bg-slate-700 border-l-4 border-l-blue-500' : ''}`}
          >
            <div className="flex justify-between items-start mb-1">
              <span className="font-semibold text-white text-sm">{inc.type}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[inc.status]}`}>
                {inc.status}
              </span>
            </div>
            <p className="text-slate-400 text-xs">{inc.road}</p>
            <div className="flex justify-between mt-2 text-xs text-slate-500">
              <span>⏱ {inc.time}</span>
              <span>✅ {inc.confirms} 👎 {inc.disagrees}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          center={[18.5204, 73.8567]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {demoIncidents.map((inc) => (
            <Marker
              key={inc.id}
              position={[inc.lat, inc.lng]}
              icon={icons[inc.status]}
              eventHandlers={{ click: () => setSelected(inc) }}
            >
              <Popup>
                <div className="text-sm min-w-[180px]">
                  <strong>{inc.type}</strong><br />
                  <span className="text-gray-600">{inc.road}</span><br />
                  <span>Severity: {inc.severity}</span><br />
                  <span>Status: <strong>{inc.status}</strong></span><br />
                  <span>✅ {inc.confirms} confirmed · 👎 {inc.disagrees} disagreed</span>
                </div>
              </Popup>
              <Circle
                center={[inc.lat, inc.lng]}
                radius={300}
                pathOptions={{
                  color: inc.status === 'closed' ? '#ef4444' : inc.status === 'restricted' ? '#f97316' : '#eab308',
                  fillOpacity: 0.1,
                }}
              />
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}

export default MapPage
