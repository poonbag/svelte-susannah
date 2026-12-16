// ✚ ADDED (8 Dec) · weather.js — what the weather is doing at her grave today.
// One request to Open-Meteo's forecast API (free, no key): the weather right now, and today's
// high, low, sunrise and sunset, in the grave's own time zone. The answer is turned into plain
// words here, so the component only has to show them.

const FORECAST = 'https://api.open-meteo.com/v1/forecast'

/** The WMO weather codes Open-Meteo answers with, in words. */
export const WEATHER_WORDS = {
  0: 'clear sky',
  1: 'mostly clear',
  2: 'partly cloudy',
  3: 'overcast',
  45: 'fog',
  48: 'freezing fog',
  51: 'light drizzle',
  53: 'drizzle',
  55: 'heavy drizzle',
  56: 'freezing drizzle',
  57: 'freezing drizzle',
  61: 'light rain',
  63: 'rain',
  65: 'heavy rain',
  66: 'freezing rain',
  67: 'freezing rain',
  71: 'light snow',
  73: 'snow',
  75: 'heavy snow',
  77: 'snow grains',
  80: 'rain showers',
  81: 'rain showers',
  82: 'heavy rain showers',
  85: 'snow showers',
  86: 'heavy snow showers',
  95: 'a thunderstorm',
  96: 'a thunderstorm with hail',
  99: 'a thunderstorm with hail',
}

/** 21.4 → 21; -0.4 → 0 (never "-0") */
export const round = (n) => (n == null ? null : Math.round(n) || 0)

/** -3 → "−3" with a real minus sign (the hyphen "-" is shorter and looks like a dash) */
export const signed = (n) => (n == null ? '—' : n < 0 ? `−${Math.abs(n)}` : String(n))

/** Celsius to Fahrenheit, rounded. */
export const fahrenheit = (c) => (c == null ? null : round((c * 9) / 5 + 32))

/** "2026-12-08T16:14" → "16:14" (the API already gives the grave's local time) */
export const clockOf = (iso) => (iso ? iso.slice(11, 16) : '—')

/**
 * Today's weather at one place.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<{ now: number, feels: number, words: string, wind: number, snow: number|null, high: number, low: number, sunrise: string, sunset: string, day: boolean, time: string }>}
 */
export async function weatherAt(lat, lon) {
  const query = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,snow_depth,is_day',
    daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset',
    timezone: 'auto', // the grave's own clock (Vermont), wherever the reader is
    forecast_days: '1',
  })
  const response = await fetch(`${FORECAST}?${query}`)
  if (!response.ok) throw new Error(`the weather service answered ${response.status}`)
  const { current, daily } = await response.json()
  return {
    now: round(current.temperature_2m),
    feels: round(current.apparent_temperature),
    words: WEATHER_WORDS[current.weather_code] ?? 'weather',
    wind: round(current.wind_speed_10m),
    snow: current.snow_depth == null ? null : round(current.snow_depth * 100), // metres → cm
    high: round(daily.temperature_2m_max[0]),
    low: round(daily.temperature_2m_min[0]),
    sunrise: clockOf(daily.sunrise[0]),
    sunset: clockOf(daily.sunset[0]),
    day: current.is_day === 1,
    time: clockOf(current.time),
  }
}
