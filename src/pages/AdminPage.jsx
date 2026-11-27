import { useState, useEffect } from 'react'
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, TrendingUp, Filter, AlertOctagon } from 'lucide-react'
import { getIncidents, updateAuthorityIncident } from '../services/incidentService'
import { supabase } from '../lib/supabaseClient'

const statusBadge = {
  pending: 'bg-yellow-900/60 text-yellow-300 border-yellow-700',
  under_review: 'bg-blue-900/60 text-blue-300 border-blue-700',
  verified: 'bg-green-900/60 text-green-300 border-green-700',
  rejected: 'bg-red-900/60 text-red-300 border-red-700',
  resolved: 'bg-emerald-900/60 text-emerald-300 border-emerald-700',
}

function AdminPage() {
  const [incidents, setIncidents] = useState([])
  const [filter, setFilter] = useState('all') // 'all', 'pending', 'verified'
  const [selectedImpacts, setSelectedImpacts] = useState({})

  const loadData = async () => {
    const list = await getIncidents()
    setIncidents(list)
  }

  useEffect(() => {
    loadData()
    const handleUpdate = () => loadData()
    window.addEventListener('pathguard_update', handleUpdate)

    const channel = supabase
      .channel('admin_incidents_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incidents' },
        () => {
          loadData()
        }
      )
      .subscribe()

    return () => {
      window.removeEventListener('pathguard_update', handleUpdate)
      supabase.removeChannel(channel)
    }
  }, [])

  const handleAction = async (id, decision) => {
    const customImpact = selectedImpacts[id] || null
    await updateAuthorityIncident(id, decision, customImpact)
    await loadData()
  }

  const handleImpactChange = (id, impact) => {
    setSelectedImpacts(prev => ({ ...prev, [id]: impact }))
  }

  const filteredIncidents = incidents.filter(i => {
    if (filter === 'pending') return i.status === 'pending' || i.status === 'under_review'
    if (filter === 'verified') return i.status === 'verified'
    return true
  })

  const pendingCount = incidents.filter(i => i.status === 'pending' || i.status === 'under_review').length
  const restrictedCount = incidents.filter(i => i.road_impact === 'restricted' || i.road_impact === 'closed').length
  const verifiedCount = incidents.filter(i => i.status === 'verified').length

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-900 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600/20 border border-blue-500/40 rounded-2xl text-blue-400">
              <Shield size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Traffic Authority Control Center</h1>
              <p className="text-slate-400 text-xs">Official Incident Verification & Road Restriction Grid</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs rounded-xl border transition-all ${filter === 'all' ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
            >
              All ({incidents.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 text-xs rounded-xl border transition-all ${filter === 'pending' ? 'bg-yellow-600 text-white border-yellow-500' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setFilter('verified')}
              className={`px-3 py-1.5 text-xs rounded-xl border transition-all ${filter === 'verified' ? 'bg-green-600 text-white border-green-500' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
            >
              Verified ({verifiedCount})
            </button>
          </div>
        </div>

        {/* Operational Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <div className="text-yellow-400 mb-1"><Clock size={18} /></div>
            <div className="text-2xl font-bold text-white">{pendingCount}</div>
            <div className="text-xs text-slate-400 mt-0.5">Verification Queue</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <div className="text-green-400 mb-1"><CheckCircle size={18} /></div>
            <div className="text-2xl font-bold text-white">{verifiedCount}</div>
            <div className="text-xs text-slate-400 mt-0.5">Active Verified Hazards</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <div className="text-red-400 mb-1"><AlertOctagon size={18} /></div>
            <div className="text-2xl font-bold text-white">{restrictedCount}</div>
            <div className="text-xs text-slate-400 mt-0.5">Roads Restricted / Closed</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <div className="text-blue-400 mb-1"><TrendingUp size={18} /></div>
            <div className="text-2xl font-bold text-white">94%</div>
            <div className="text-xs text-slate-400 mt-0.5">TrustGrid Accuracy Index</div>
          </div>
        </div>

        {/* Authority Advisory Banner */}
        <div className="bg-blue-950/60 border border-blue-800 rounded-2xl p-4 mb-6 text-xs text-blue-200 flex items-start gap-3">
          <Shield size={18} className="text-blue-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-white">Strict Separation of Incident Validity vs Road Status:</strong>
            <p className="mt-0.5 text-blue-300">
              When verifying an incident, traffic officials authenticate whether the situation is real (Verify vs Reject), and independently declare the traffic restriction level (Caution, Restricted, or Closed).
            </p>
          </div>
        </div>

        {/* Incidents Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-850">
            <h2 className="text-sm font-bold text-white">Active Traffic Disruption Stream</h2>
            <span className="text-xs text-slate-400">Live Synchronized</span>
          </div>

          <div className="divide-y divide-slate-700/80">
            {filteredIncidents.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No incidents matching the current filter.
              </div>
            ) : (
              filteredIncidents.map((inc) => (
                <div key={inc.id} className="p-4 hover:bg-slate-750/50 transition-all">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    
                    {/* Left details */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-white text-sm">{inc.incident_type}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadge[inc.status]}`}>
                          {inc.status}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                          {inc.severity?.toUpperCase()} SEVERITY
                        </span>
                        <span className="text-[11px] text-blue-400 font-semibold">
                          TrustGrid: {inc.trust_score || 50}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 font-medium">{inc.road}</div>
                      <div className="text-xs text-slate-400 mt-1">{inc.description}</div>
                      
                      <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500">
                        <span>Reported by: <strong className="text-slate-400">{inc.reporter_name || 'Commuter'}</strong></span>
                        <span>👍 {inc.confirms_count || 1} Confirmations</span>
                        <span>👎 {inc.disagrees_count || 0} Disputes</span>
                        {inc.rainfall_mm > 0 && <span>🌧️ {inc.rainfall_mm} mm/h Rain</span>}
                      </div>
                    </div>

                    {/* Right actions */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                      <select
                        value={selectedImpacts[inc.id] || inc.road_impact || 'caution'}
                        onChange={(e) => handleImpactChange(inc.id, e.target.value)}
                        className="bg-slate-900 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
                      >
                        <option value="caution">Set: 🟠 Caution</option>
                        <option value="restricted">Set: 🔴 Restricted</option>
                        <option value="closed">Set: ⛔ Closed Road</option>
                        <option value="safe">Set: 🟢 Safe / Open</option>
                      </select>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(inc.id, 'verified')}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-500 text-white rounded-xl text-xs font-semibold transition-all"
                        >
                          <CheckCircle size={14} /> Verify
                        </button>
                        <button
                          onClick={() => handleAction(inc.id, 'rejected')}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600/80 hover:bg-red-600 text-white rounded-xl text-xs font-semibold transition-all"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                        <button
                          onClick={() => handleAction(inc.id, 'resolved')}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl text-xs font-semibold transition-all"
                        >
                          Resolve
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default AdminPage
