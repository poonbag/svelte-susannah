// sky.js — the sun and the moon on a given day, worked out here in the browser (no API needed).
// The sun: NOAA's "general solar position" equations. Times are LOCAL MEAN TIME — the clock of
// her own longitude — because in 1845 there were no time zones yet.

// ✏️ STEP 27 · SKY1 · sunrise, sunset and the moon, for a date and a place
//    The maths looks scary but it's just a recipe: day of the year → where the sun is → how long
//    it's above the horizon. Math.cos and friends work in radians, so we convert degrees first.
//    ⬇ paste here ⬇
import { toDate } from './dates.js'

const rad = (d) => (d * Math.PI) / 180
const deg = (r) => (r * 180) / Math.PI

/** 371.5 minutes → "06:12" */
export const clock = (minutes) => {
  const m = Math.round(((minutes % 1440) + 1440) % 1440)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/**
 * When the sun rose and set, in minutes after local mean midnight.
 * @returns {{ sunrise: number, sunset: number, daylight: number } | null} null when the sun never sets or rises
 */
export function sunTimes(iso, lat) {
  const day = toDate(iso)
  const start = Date.UTC(day.getUTCFullYear(), 0, 1)
  const dayOfYear = Math.floor((day - start) / 86400000) + 1
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1) // how far round the year, as an angle
  // the equation of time (minutes the sundial is ahead of the clock), and the sun's declination
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  // the hour angle at sunrise: the sun's centre 0.833° below the horizon (the refraction and its radius)
  const cosH = Math.cos(rad(90.833)) / (Math.cos(rad(lat)) * Math.cos(decl)) - Math.tan(rad(lat)) * Math.tan(decl)
  if (cosH < -1 || cosH > 1) return null
  const H = deg(Math.acos(cosH)) // degrees; the sun turns 1° in 4 minutes
  return { sunrise: 720 - 4 * H - eqTime, sunset: 720 + 4 * H - eqTime, daylight: 8 * H }
}

/** How much of the moon was lit (0–100) and whether it was growing. */
export function moon(iso) {
  const SYNODIC = 29.530588853 // days from new moon to new moon
  const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14) // a new moon: 6 January 2000, 18:14 UTC
  const age = ((((toDate(iso) - KNOWN_NEW) / 86400000) % SYNODIC) + SYNODIC) % SYNODIC
  return { lit: Math.round(((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2) * 100), waxing: age < SYNODIC / 2 }
}
// ✏️ end of SKY1
