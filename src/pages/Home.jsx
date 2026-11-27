import { Link } from 'react-router-dom'
import { MapPin, AlertTriangle, Users, Shield, ArrowRight, Zap } from 'lucide-react'

// Sample live stats for home page
const stats = [
  { label: 'Active Alerts',       value: '12',  color: 'text-red-400' },
  { label: 'Roads Monitored',     value: '48',  color: 'text-blue-400' },
  { label: 'Reports Today',       value: '134', color: 'text-green-400' },
  { label: 'Routes Suggested',   value: '89',  color: 'text-yellow-400' },
]

const features = [
  {
    icon: <MapPin size={28} className="text-blue-400" />,
    title: 'Live Road Map',
    desc: 'See real-time road conditions — floods, accidents, blockages — on an interactive map.',
  },
  {
    icon: <AlertTriangle size={28} className="text-orange-400" />,
    title: 'Instant Reporting',
    desc: 'Report a road issue in seconds with your GPS location. No sign-up required to view.',
  },
  {
    icon: <Users size={28} className="text-purple-400" />,
    title: 'TrustGrid Verification',
    desc: 'Community confirms reports. Our algorithm filters fake alerts automatically.',
  },
  {
    icon: <Shield size={28} className="text-green-400" />,
    title: 'Authority Dashboard',
    desc: 'Traffic police can verify reports and officially restrict roads in real-time.',
  },
]

function Home() {
  return (
    <div className="min-h-screen bg-slate-900">

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-900/40 border border-blue-700 rounded-full px-4 py-1.5 text-blue-300 text-sm mb-6">
            <Zap size={14} />
            Live — Real-Time Road Intelligence
          </div>
          <h1 className="text-5xl font-extrabold mb-4">
            <span className="text-white">PATH</span>
            <span className="text-blue-400">GUARD</span>
          </h1>
          <p className="text-xl text-slate-300 mb-4">
            Community-Powered Traffic Management
          </p>
          <p className="text-slate-400 mb-8 text-base leading-relaxed">
            Turning every commuter into a road sensor. Real-time flood alerts, accident reports,
            and smart route suggestions — powered by community intelligence.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/map" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold transition-all">
              <MapPin size={18} /> View Live Map <ArrowRight size={16} />
            </Link>
            <Link to="/report" className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl font-semibold transition-all">
              <AlertTriangle size={18} /> Report an Issue
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-slate-800 border-y border-slate-700 py-6 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-slate-400 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto py-16 px-6">
        <h2 className="text-2xl font-bold text-center mb-10 text-white">How PATHGUARD Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 hover:border-blue-600 transition-all">
              <div className="mb-3">{f.icon}</div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Problem Statement Banner */}
      <div className="bg-blue-950 border-t border-blue-900 py-10 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="text-blue-300 text-sm font-medium mb-2">AVISHKAR HACKATHON — Problem Statement #3</p>
          <p className="text-white text-lg font-semibold">
            "Low-Cost, Real-Time Traffic Management During Sudden Road Condition Changes"
          </p>
        </div>
      </div>
    </div>
  )
}

export default Home
