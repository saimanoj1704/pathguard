import { supabase } from '../lib/supabaseClient'
import { REAL_INITIAL_DATASET } from './realDataset'

// TrustGrid Confidence Score calculation:
// C = 100 * (0.40*V + 0.25*P + 0.20*F + 0.15*R)
export const calculateTrustScore = (incident, newVoteType = null) => {
  let confirms = incident.confirms_count || 1
  let disagrees = incident.disagrees_count || 0

  if (newVoteType === 'confirm') confirms += 1
  if (newVoteType === 'disagree') disagrees += 1

  const total = confirms + disagrees
  const V = total > 0 ? (confirms / total) : 0.5 // Verification ratio
  const P = 0.95 // Proximity weight

  // Freshness decay over 4 hours
  const ageMs = Date.now() - new Date(incident.created_at || Date.now()).getTime()
  const ageMinutes = Math.max(0, ageMs / (1000 * 60))
  const F = Math.max(0.1, 1 - (ageMinutes / 240)) // Freshness ratio (0..1)
  const R = 0.85 // Reporter reputation

  const score = Math.round(100 * (0.40 * V + 0.25 * P + 0.20 * F + 0.15 * R))
  return {
    score: Math.min(100, Math.max(5, score)),
    confirms,
    disagrees
  }
}

// Reverse Geocoding via Nominatim
export const reverseGeocodeRoad = async (lat, lng) => {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
      headers: { 'Accept-Language': 'en' }
    })
    if (!res.ok) throw new Error('Geocoding request failed')
    const data = await res.json()
    const addr = data.address || {}
    const road = addr.road || addr.suburb || addr.neighbourhood || addr.city_district || addr.city || data.display_name.split(',')[0]
    return road || `Road at ${lat.toFixed(4)}, ${lng.toFixed(4)}`
  } catch (err) {
    return `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`
  }
}

// Fetch all incidents (Supabase Cloud DB or Real Seed Dataset)
export const getIncidents = async () => {
  try {
    const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL && 
      !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('incidents')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        return data
      }
    }
  } catch (e) {
    console.warn('Falling back to local storage sync:', e)
  }

  // Check local storage
  const local = localStorage.getItem('pathguard_incidents')
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (parsed && parsed.length > 0) return parsed
    } catch (_) {}
  }

  // Pre-seed with Real Pune Ground Truth Dataset so map is never empty
  localStorage.setItem('pathguard_incidents', JSON.stringify(REAL_INITIAL_DATASET))
  return REAL_INITIAL_DATASET
}

// Submit a new real incident report
export const submitIncident = async (incidentData) => {
  const newIncident = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `inc_${Date.now()}`,
    reporter_name: incidentData.reporter_name || 'Commuter',
    incident_type: incidentData.incident_type,
    road: incidentData.road,
    description: incidentData.description,
    latitude: parseFloat(incidentData.latitude),
    longitude: parseFloat(incidentData.longitude),
    severity: incidentData.severity || 'medium',
    status: 'pending',
    road_impact: incidentData.severity === 'high' ? 'restricted' : 'caution',
    trust_score: 55,
    confirms_count: 1,
    disagrees_count: 0,
    rainfall_mm: incidentData.rainfall_mm || 0,
    created_at: new Date().toISOString()
  }

  // Attempt Supabase insert
  try {
    const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL && 
      !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('incidents')
        .insert([newIncident])
        .select()

      if (!error && data && data.length > 0) {
        return data[0]
      }
    }
  } catch (e) {
    console.warn('Supabase offline, saving to sync:', e)
  }

  const current = await getIncidents()
  const updated = [newIncident, ...current]
  localStorage.setItem('pathguard_incidents', JSON.stringify(updated))
  window.dispatchEvent(new CustomEvent('pathguard_update', { detail: updated }))

  return newIncident
}

// Vote on an incident with TrustGrid recalculation
export const voteOnIncident = async (incidentId, voteType) => {
  const incidents = await getIncidents()
  const target = incidents.find(i => i.id === incidentId)
  if (!target) return null

  const { score, confirms, disagrees } = calculateTrustScore(target, voteType)

  let newStatus = target.status
  let newImpact = target.road_impact
  if (score >= 70 && confirms >= 3 && target.status === 'pending') {
    newStatus = 'under_review'
    if (target.severity === 'high') newImpact = 'restricted'
  }

  const updatedTarget = {
    ...target,
    trust_score: score,
    confirms_count: confirms,
    disagrees_count: disagrees,
    status: newStatus,
    road_impact: newImpact
  }

  try {
    const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL && 
      !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

    if (isSupabaseConfigured) {
      await supabase
        .from('incidents')
        .update({
          trust_score: score,
          confirms_count: confirms,
          disagrees_count: disagrees,
          status: newStatus,
          road_impact: newImpact
        })
        .eq('id', incidentId)
    }
  } catch (e) {}

  const updatedList = incidents.map(i => i.id === incidentId ? updatedTarget : i)
  localStorage.setItem('pathguard_incidents', JSON.stringify(updatedList))
  window.dispatchEvent(new CustomEvent('pathguard_update', { detail: updatedList }))

  return updatedTarget
}

// Authority Action: Verify / Reject and set Road Impact separately
export const updateAuthorityIncident = async (incidentId, decision, roadImpact = null, reason = '') => {
  const incidents = await getIncidents()
  const target = incidents.find(i => i.id === incidentId)
  if (!target) return null

  const updatedTarget = {
    ...target,
    status: decision,
    road_impact: roadImpact || target.road_impact,
    authority_notes: reason,
    verified_at: new Date().toISOString()
  }

  try {
    const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL && 
      !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

    if (isSupabaseConfigured) {
      await supabase
        .from('incidents')
        .update({
          status: decision,
          road_impact: updatedTarget.road_impact,
          verified_at: updatedTarget.verified_at
        })
        .eq('id', incidentId)
    }
  } catch (e) {}

  const updatedList = incidents.map(i => i.id === incidentId ? updatedTarget : i)
  localStorage.setItem('pathguard_incidents', JSON.stringify(updatedList))
  window.dispatchEvent(new CustomEvent('pathguard_update', { detail: updatedList }))

  return updatedTarget
}

// Reset to Real Dataset
export const resetToRealDataset = () => {
  localStorage.setItem('pathguard_incidents', JSON.stringify(REAL_INITIAL_DATASET))
  window.dispatchEvent(new CustomEvent('pathguard_update', { detail: REAL_INITIAL_DATASET }))
  return REAL_INITIAL_DATASET
}
