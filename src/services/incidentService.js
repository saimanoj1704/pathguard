import { supabase } from '../lib/supabaseClient'

// Get all active incidents from Supabase
export const getIncidents = async () => {
  const { data, error } = await supabase
    .from('incidents')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) { console.error('Error fetching incidents:', error); return [] }
  return data
}

// Submit a new incident report
export const submitIncident = async (incident) => {
  const { data, error } = await supabase
    .from('incidents')
    .insert([{ ...incident, status: 'pending' }])
    .select()

  if (error) { console.error('Error submitting incident:', error); return null }
  return data[0]
}

// Vote on an incident (confirm or disagree)
export const voteOnIncident = async (incidentId, userId, vote) => {
  const { error } = await supabase
    .from('incident_votes')
    .upsert({ incident_id: incidentId, user_id: userId, vote })

  if (error) console.error('Error voting:', error)
}

// Calculate TrustGrid confidence score
// C = 100 * (0.40*V + 0.25*P + 0.20*F + 0.15*R)
export const calculateTrustScore = ({ confirms, disagrees, minutesAgo, reporterReputation = 0.5 }) => {
  const total = confirms + disagrees
  const V = total > 0 ? confirms / total : 0              // Verification ratio
  const P = 1.0                                             // Proximity (assume confirmed nearby)
  const F = Math.max(0, 1 - minutesAgo / 120)             // Freshness (decays over 2 hours)
  const R = reporterReputation                             // Reporter reputation (0-1)

  return Math.round(100 * (0.40 * V + 0.25 * P + 0.20 * F + 0.15 * R))
}
