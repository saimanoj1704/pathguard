// Open-Meteo Weather Service (100% Free, No API key needed)
// Gives real-time rainfall, weather code, and flood hazard prediction

export const fetchLiveWeather = async (latitude, longitude) => {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m&hourly=precipitation_probability,rain&forecast_days=1`
    const res = await fetch(url)
    if (!res.ok) throw new Error('Weather API failed')
    const data = await res.json()

    const currentRain = data.current?.rain || data.current?.precipitation || 0
    const temp = data.current?.temperature_2m || 28
    const wind = data.current?.wind_speed_10m || 0

    // Innovation #3: Flood risk calculation based on rainfall intensity
    let floodRisk = 'Low'
    let riskColor = 'text-green-400'
    if (currentRain > 15) {
      floodRisk = 'Extreme Danger'
      riskColor = 'text-red-500'
    } else if (currentRain > 5) {
      floodRisk = 'High Risk'
      riskColor = 'text-orange-400'
    } else if (currentRain > 0.5) {
      floodRisk = 'Moderate Watch'
      riskColor = 'text-yellow-400'
    }

    return {
      rain_mm: currentRain,
      temp_c: temp,
      wind_kmh: wind,
      floodRisk,
      riskColor,
      isRaining: currentRain > 0.1
    }
  } catch (err) {
    console.warn('Live weather fallback:', err)
    return {
      rain_mm: 0,
      temp_c: 29,
      wind_kmh: 8,
      floodRisk: 'Low',
      riskColor: 'text-green-400',
      isRaining: false
    }
  }
}
