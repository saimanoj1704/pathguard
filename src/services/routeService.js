// Real-World Routing Engine using Open Source Routing Machine (OSRM)
// Calculates real turn-by-turn driving paths and performs hazard-aware avoidance

// Helper: Haversine distance in meters
function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

// Fetch real driving route from OSRM
export const fetchRealRoute = async (startCoords, endCoords, incidents = []) => {
  try {
    // OSRM coordinates are in format: {longitude},{latitude}
    const coordsStr = `${startCoords.lng},${startCoords.lat};${endCoords.lng},${endCoords.lat}`
    const url = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson&alternatives=true`
    
    const res = await fetch(url)
    if (!res.ok) throw new Error('OSRM service unavailable')
    const data = await res.json()

    if (!data.routes || data.routes.length === 0) {
      throw new Error('No route found')
    }

    // Evaluate each candidate route against active incidents
    const scoredRoutes = data.routes.map((route, idx) => {
      const geoCoords = route.geometry.coordinates // [lng, lat]
      const distanceKm = (route.distance / 1000).toFixed(2)
      const durationMins = Math.round(route.duration / 60)

      // Check proximity to any reported incidents (waterlogging, blockage, accident)
      let hazardCount = 0
      let maxHazardSeverity = 'safe'
      let impactedIncidents = []

      for (const incident of incidents) {
        if (incident.status === 'resolved' || incident.status === 'rejected') continue

        // Check if route coordinates pass within 250 meters of the incident
        const passesNear = geoCoords.some(([lng, lat]) => {
          return getDistanceMeters(lat, lng, incident.latitude, incident.longitude) < 250
        })

        if (passesNear) {
          hazardCount++
          impactedIncidents.push(incident)
          if (incident.road_impact === 'closed') maxHazardSeverity = 'closed'
          else if (incident.road_impact === 'restricted' && maxHazardSeverity !== 'closed') maxHazardSeverity = 'restricted'
          else if (maxHazardSeverity === 'safe') maxHazardSeverity = 'caution'
        }
      }

      // ChatGPT Cost function: W = Distance + (Time / 2) + Hazard Penalty
      let hazardPenalty = 0
      if (maxHazardSeverity === 'closed') hazardPenalty = 9999
      else if (maxHazardSeverity === 'restricted') hazardPenalty = 30
      else if (maxHazardSeverity === 'caution') hazardPenalty = 10

      const safetyScore = Math.max(10, 100 - (hazardCount * 25) - hazardPenalty)

      return {
        id: idx,
        geometry: route.geometry,
        distanceKm,
        durationMins,
        hazardCount,
        maxHazardSeverity,
        impactedIncidents,
        safetyScore,
        isRecommended: false
      }
    })

    // Sort: highest safety first, then shortest duration
    scoredRoutes.sort((a, b) => b.safetyScore - a.safetyScore || a.durationMins - b.durationMins)
    if (scoredRoutes.length > 0) {
      scoredRoutes[0].isRecommended = true
    }

    return scoredRoutes
  } catch (err) {
    console.error('OSRM Route calculation error:', err)
    return null
  }
}
