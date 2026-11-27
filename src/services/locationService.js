// Real-time Geolocation Service with Multi-Tier Fallback (Browser GPS -> IP Geolocation -> Vellore Default)

// Default coordinate fallback: Vellore, Tamil Nadu
export const VELLORE_DEFAULT = {
  lat: 12.9165,
  lng: 79.1325,
  city: 'Vellore',
  region: 'Tamil Nadu'
}

// 1. Get Live Coordinates using browser GPS with IP fallback
export const getLiveUserCoordinates = () => {
  return new Promise((resolve) => {
    // Try High-Accuracy Browser Geolocation first
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            source: 'gps'
          })
        },
        async (err) => {
          console.warn('Browser GPS permission not granted or timeout, falling back to IP location...', err)
          const ipLoc = await getIpFallbackLocation()
          resolve(ipLoc)
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
      )
    } else {
      getIpFallbackLocation().then(resolve)
    }
  })
}

// 2. IP-based location fallback (Free, instantly resolves city & lat/lng)
async function getIpFallbackLocation() {
  try {
    const res = await fetch('https://ipapi.co/json/')
    if (res.ok) {
      const data = await res.json()
      if (data.latitude && data.longitude) {
        return {
          lat: data.latitude,
          lng: data.longitude,
          city: data.city || 'Vellore',
          region: data.region || 'Tamil Nadu',
          source: 'ip'
        }
      }
    }
  } catch (e) {
    console.warn('IP geolocator error, using Vellore coordinates:', e)
  }

  // 3. Target city default
  return {
    ...VELLORE_DEFAULT,
    source: 'vellore_default'
  }
}
