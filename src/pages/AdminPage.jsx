import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, TrendingUp } from 'lucide-react'

// Demo data for authority dashboard
const pendingReports = [
  { id: 1, type: 'Waterlogging',  road: 'MG Road, Pune',      severity: 'High',   confirms: 8,  disagrees: 1, time: '10 mins ago', status: 'pending'    },
  { id: 2, type: 'Accident',      road: 'FC Road, Pune',       severity: 'Medium', confirms: 5,  disagrees: 2, time: '25 mins ago', status: 'under_review'},
  { id: 3, type: 'Road Blockage', road: 'Karve Road, Pune',    severity: 'High',   confirms: 12, disagrees: 0, time: '5 mins ago',  status: 'pending'    },
  { id: 4, type: 'Construction',  road: 'JM Road, Pune',       severity: 'Low',    confirms: 3,  disagrees: 1, time: '1 hr ago',    status: 'verified'   },
  { id: 5, type: 'Pothole',       road: 'Sinhagad Rd, Pune',   severity: 'Low',    confirms: 1,  disagrees: 0, time: '2 mins ago',  status: 'pending'    },
]

const statusBadge = {
  pending:      'bg-yellow-900 text-yellow-300 border-yellow-700',
  under_review: 'bg-blue-900 text-blue-300 border-blue-700',
  verified:     'bg-green-900 text-green-300 border-green-700',
  rejected:     'bg-red-900 text-red-300 border-red-700',
}

const summaryCards = [
  { label: 'Pending Review', value: 3, icon: <Clock size={20} />,        color: 'text-yellow-400', bg: 'bg-yellow-900/20 border-yellow-800' },
  { label: 'Verified Today', value: 7, icon: <CheckCircle size={20} />,  color: 'text-green-400',  bg: 'bg-green-900/20 border-green-800'   },
  { label: 'Roads Restricted', value: 2, icon: <AlertTriangle size={20}/>,color: 'text-orange-400', bg: 'bg-orange-900/20 border-orange-800' },
  { label: 'Resolved Today', value: 4, icon: <TrendingUp size={20} />,   color: 'text-blue-400',   bg: 'bg-blue-900/20 border-blue-800'     },
]

function AdminPage() {
  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-900 p-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Shield size={28} className="text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">Traffic Authority Dashboard</h1>
            <p className="text-slate-400 text-sm">Verify incidents and manage road restrictions</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {summaryCards.map((card) => (
            <div key={card.label} className={`${card.bg} border rounded-xl p-4`}>
              <div className={`${card.color} mb-1`}>{card.icon}</div>
              <div className="text-2xl font-bold text-white">{card.value}</div>
              <div className="text-slate-400 text-xs mt-0.5">{card.label}</div>
            </div>
          ))}
        </div>

        {/* Important note */}
        <div className="bg-blue-950 border border-blue-800 rounded-xl p-4 mb-6 text-sm text-blue-300">
          <strong className="text-blue-200">⚠️ Two-Step Decision Process:</strong> First verify if the report is genuine (Verify/Reject). Then separately set the road restriction status (Caution / Restricted / Closed). These are two independent decisions.
        </div>

        {/* Pending Reports Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
            <h2 className="font-semibold text-white">Incident Queue</h2>
            <span className="text-xs text-slate-400 bg-slate-700 px-2 py-1 rounded-full">{pendingReports.length} reports</span>
          </div>

          <div className="divide-y divide-slate-700">
            {pendingReports.map((report) => (
              <div key={report.id} className="p-4 hover:bg-slate-750 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-white">{report.type}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${statusBadge[report.status]}`}>
                        {report.status.replace('_', ' ')}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        report.severity === 'High' ? 'bg-red-900/40 text-red-400' :
                        report.severity === 'Medium' ? 'bg-orange-900/40 text-orange-400' :
                        'bg-green-900/40 text-green-400'
                      }`}>{report.severity}</span>
                    </div>
                    <p className="text-slate-400 text-sm">{report.road}</p>
                    <div className="flex gap-4 mt-1 text-xs text-slate-500">
                      <span>⏱ {report.time}</span>
                      <span>✅ {report.confirms} confirmed</span>
                      <span>👎 {report.disagrees} disagreed</span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <button className="flex items-center gap-1 bg-green-900 hover:bg-green-800 border border-green-700 text-green-300 text-xs px-3 py-1.5 rounded-lg transition-all">
                        <CheckCircle size={12} /> Verify
                      </button>
                      <button className="flex items-center gap-1 bg-red-900 hover:bg-red-800 border border-red-700 text-red-300 text-xs px-3 py-1.5 rounded-lg transition-all">
                        <XCircle size={12} /> Reject
                      </button>
                    </div>
                    <select className="bg-slate-900 border border-slate-600 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none">
                      <option value="">Set Road Status...</option>
                      <option value="caution">🟠 Caution</option>
                      <option value="restricted">🔴 Restricted</option>
                      <option value="closed">⛔ Closed</option>
                      <option value="resolved">🟢 Resolved</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          🔒 This dashboard is only accessible to Traffic Authority accounts
        </p>
      </div>
    </div>
  )
}

export default AdminPage
