import { Link, useLocation } from 'react-router-dom'
import { MapPin, AlertTriangle, LayoutDashboard, LogIn, Home } from 'lucide-react'

function Navbar() {
  const location = useLocation()

  const links = [
    { to: '/',       label: 'Home',      icon: <Home size={16} /> },
    { to: '/map',    label: 'Live Map',  icon: <MapPin size={16} /> },
    { to: '/report', label: 'Report',    icon: <AlertTriangle size={16} /> },
    { to: '/admin',  label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { to: '/login',  label: 'Login',     icon: <LogIn size={16} /> },
  ]

  return (
    <nav className="bg-slate-800 border-b border-slate-700 px-6 py-3 flex items-center justify-between">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <MapPin className="text-blue-400" size={24} />
        <span className="text-xl font-bold text-white">PATH<span className="text-blue-400">GUARD</span></span>
        <span className="text-xs text-slate-400 ml-2">Real-Time Traffic Monitor</span>
      </div>

      {/* Nav Links */}
      <div className="flex gap-1">
        {links.map(({ to, label, icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${location.pathname === to
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
          >
            {icon}
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}

export default Navbar
