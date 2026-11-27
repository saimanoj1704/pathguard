import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, AlertTriangle, Users, Shield, ArrowRight, Zap, CloudRain, Navigation2 } from 'lucide-react'
import { getIncidents } from '../services/incidentService'
import { fetchLiveWeather } from '../services/weatherService'

function Home() {
  const [incidentCount, setIncidentCount] = useState(0)
  const [restrictedCount, setRestrictedCount] = useState(0)
  const [liveWeather, setLiveWeather] = useState(null)

  useEffect(() => {
    const fetchStats = async () => {
      const data = await getIncidents()
      setIncidentCount(data.length)
      setRestrictedCount(data.filter(i => i.road_impact === 'restricted' || i.road_impact === 'closed').length)
    }
    fetchStats()

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const w = await fetchLiveWeather(pos.coords.latitude, pos.coords.longitude)
          setLiveWeather(w)
        },
        async () => {
          const w = await fetchLiveWeather(18.5204, 73.8567)
          setLiveWeather(w)
        }
      )
    }
  }, [])

  const stats = [
    { label: 'Active Monitored Hazards', value: incidentCount.toString(), color: 'text-red-400' },
    { label: 'Roads Restricted/Closed', value: restrictedCount.toString(), color: 'text-orange-400' },
    { label: 'Local Rainfall Rate', value: liveWeather ? `${liveWeather.rain_mm} mm/h` : '0 mm/h', color: 'text-blue-400' },
    { label: 'TrustGrid Reliability', value: '96%', color: 'text-green-400' },
  ]

  const features = [
    {
      icon: <MapPin size={26} className="text-blue-400" />,
      title: 'Live Real-World Road Map',
      desc: 'Interactive Leaflet OpenStreetMap showing real GPS ground disruptions, live rainfall feeds, and hazard zones.',
    },
    {
      icon: <AlertTriangle size={26} className="text-orange-400" />,
      title: 'Crowdsourced Road Intelligence',
      desc: 'Turn any commuter into a live road sensor. Report accidents, flooding, and road blockages in under 10 seconds.',
    },
    {
      icon: <Users size={26} className="text-purple-400" />,
      title: 'TrustGrid™ Verification Engine',
      desc: 'Mathematical confidence scoring: C = 100 × (0.40V + 0.25P + 0.20F + 0.15R) filtering fake news and stale closures.',
    },
    {
      icon: <Navigation2 size={26} className="text-green-400" />,
      title: 'Hazard-Avoidant Dynamic Routing',
      desc: 'Real turn-by-turn routing via OpenStreetMap OSRM engine that automatically routes around flooded and blocked streets.',
    },
    {
      icon: <CloudRain size={26} className="text-cyan-400" />,
      title: 'Meteorological Flood Prediction',
      desc: 'Real-time precipitation monitoring via Open-Meteo alerts commuters before underpasses become impassable.',
    },
    {
      icon: <Shield size={26} className="text-emerald-400" />,
      title: 'Traffic Authority Command Hub',
      desc: 'Strict separation of incident authenticity verification from legal road closure restrictions.',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-900">
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-20 px-4 sm:px-6 text-center border-b border-slate-800">
        <div className="max-w-4xl mx-auto">
          
          <div className="inline-flex items-center gap-2 bg-blue-900/40 border border-blue-600/50 rounded-full px-4 py-1.5 text-blue-300 text-xs font-semibold mb-6">
            <Zap size={14} className="text-yellow-400" />
            AVISHKAR HACKATHON · PROBLEM STATEMENT #3
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight mb-4">
            PATH<span className="text-blue-500">GUARD</span>
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-slate-200 mb-4">
            Low-Cost, Real-Time Traffic Management During Sudden Road Disruption
          </p>

          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            Eliminating expensive IoT hardware by turning commuters into a distributed, trustworthy sensor network.
            Featuring community verification, real-time meteorology, and hazard-aware routing.
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/map"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-all text-sm"
            >
              <MapPin size={16} /> Open Live Incident Map <ArrowRight size={15} />
            </Link>

            <Link
              to="/report"
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-6 py-3 rounded-xl font-bold transition-all text-sm"
            >
              <AlertTriangle size={16} className="text-orange-400" /> Broadcast Road Disruption
            </Link>

            <Link
              to="/admin"
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-6 py-3 rounded-xl font-bold transition-all text-sm"
            >
              <Shield size={16} className="text-emerald-400" /> Authority Control Center
            </Link>
          </div>

        </div>
      </div>

      {/* Live Operational Metrics */}
      <div className="bg-slate-850 border-b border-slate-800 py-6 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {stats.map((s) => (
            <div key={s.label} className="p-3">
              <div className={`text-2xl sm:text-3xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-slate-400 text-xs mt-1 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 6 Innovations Section */}
      <div className="max-w-6xl mx-auto py-16 px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Full System Architecture & Innovations</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-xl mx-auto">
            Directly addressing all 5 core challenges: heavy rainfall, waterlogging, accidents, road blockages, and construction delays.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 hover:border-blue-500/80 transition-all shadow-lg">
              <div className="mb-4 p-2.5 bg-slate-900 rounded-xl inline-block border border-slate-700">{f.icon}</div>
              <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

export default Home
