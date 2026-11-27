import { useState } from 'react'
import { AlertTriangle, MapPin, Send, CheckCircle } from 'lucide-react'

const incidentTypes = [
  'Waterlogging',
  'Accident',
  'Road Blockage',
  'Construction',
  'Heavy Rainfall',
  'Pothole / Damaged Road',
]

function ReportPage() {
  const [form, setForm] = useState({
    type: '',
    severity: 'medium',
    description: '',
    road: '',
    lat: '',
    lng: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [locating, setLocating] = useState(false)

  const getLocation = () => {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) }))
        setLocating(false)
      },
      () => {
        alert('Could not get location. Please type the road name manually.')
        setLocating(false)
      }
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.type || !form.description || !form.road) {
      alert('Please fill in all required fields!')
      return
    }
    // TODO: Save to Supabase in Phase 3
    console.log('Report submitted:', form)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center bg-slate-900">
        <div className="text-center bg-slate-800 border border-green-700 rounded-2xl p-10 max-w-md">
          <CheckCircle size={56} className="text-green-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Report Submitted!</h2>
          <p className="text-slate-400 mb-6">Your report is now <strong className="text-purple-400">Unverified</strong>. The community will confirm it, and traffic authorities will review it.</p>
          <button onClick={() => setSubmitted(false)} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-xl font-medium transition-all">
            Submit Another Report
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-900 py-10 px-4">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <AlertTriangle size={28} className="text-orange-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">Report a Road Issue</h1>
            <p className="text-slate-400 text-sm">Help your community by reporting road problems</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-5">

          {/* Issue Type */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Issue Type *</label>
            <select
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
            >
              <option value="">Select issue type...</option>
              {incidentTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Severity */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Severity *</label>
            <div className="flex gap-3">
              {['low', 'medium', 'high'].map(sev => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, severity: sev }))}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium border capitalize transition-all
                    ${form.severity === sev
                      ? sev === 'high' ? 'bg-red-600 border-red-500 text-white'
                        : sev === 'medium' ? 'bg-orange-600 border-orange-500 text-white'
                        : 'bg-green-700 border-green-500 text-white'
                      : 'bg-slate-900 border-slate-600 text-slate-300 hover:border-slate-400'
                    }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {/* Road Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Road / Location Name *</label>
            <input
              type="text"
              placeholder="e.g. MG Road near Brigade signal"
              value={form.road}
              onChange={e => setForm(f => ({ ...f, road: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 placeholder-slate-500"
            />
          </div>

          {/* GPS Location */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">GPS Location</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={getLocation}
                disabled={locating}
                className="flex items-center gap-2 bg-blue-900 border border-blue-700 text-blue-300 px-4 py-2.5 rounded-xl text-sm hover:bg-blue-800 transition-all disabled:opacity-50"
              >
                <MapPin size={16} />
                {locating ? 'Getting location...' : 'Auto-detect GPS'}
              </button>
              {form.lat && (
                <span className="text-green-400 text-sm flex items-center gap-1">
                  ✅ {form.lat}, {form.lng}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Description *</label>
            <textarea
              rows={3}
              placeholder="Describe what happened — e.g. '2 feet of water on the road, vehicles stuck'"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 placeholder-slate-500 resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 text-white py-3 rounded-xl font-semibold transition-all"
          >
            <Send size={18} />
            Submit Report
          </button>
        </form>

        <p className="text-center text-slate-500 text-xs mt-4">
          Your report will be reviewed by the community and traffic authorities before affecting road status.
        </p>
      </div>
    </div>
  )
}

export default ReportPage
