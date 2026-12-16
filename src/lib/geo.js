// geo.js — maps without a map library. A "projector" turns a latitude and longitude into x and y
// on a flat sheet. Close to the equator a degree of longitude is as wide as a degree of latitude;
// in New England it's narrower, by cos(latitude), so we squeeze the sheet sideways by that much.

// ✏️ STEP 26 · GEO1 · project, draw a line, measure a distance
//    Pure functions again: numbers in, numbers out. The map components do the drawing.
//    ⬇ paste here ⬇

/** How much narrower a degree of longitude is, at the middle of an extent. */
const squeeze = ({ lat0, lat1 }) => Math.cos((((lat0 + lat1) / 2) * Math.PI) / 180)

/**
 * Make a function (lat, lon) → [x, y] that fits the extent into a w × h box (with `pad` spare).
 * @param {{lat0: number, lat1: number, lon0: number, lon1: number}} extent south, north, west, east
 */
export function projector(extent, w, h, pad = 0) {
  const { lat0, lat1, lon0, lon1 } = extent
  const k = squeeze(extent)
  const scale = Math.min((w - 2 * pad) / ((lon1 - lon0) * k), (h - 2 * pad) / (lat1 - lat0))
  const offsetX = pad + (w - 2 * pad - (lon1 - lon0) * k * scale) / 2
  const offsetY = pad + (h - 2 * pad - (lat1 - lat0) * scale) / 2
  return (lat, lon) => [offsetX + (lon - lon0) * k * scale, offsetY + (lat1 - lat) * scale]
}

/** How wide a sheet of height h has to be for an extent to keep its true shape. */
export const widthFor = (extent, h) => Math.round(((extent.lon1 - extent.lon0) * squeeze(extent) * h) / (extent.lat1 - extent.lat0))

/** A list of [lat, lon] → an SVG path "M x y L x y …" through them. */
export const polyline = (points, project) => points.map(([lat, lon], i) => `${i ? 'L' : 'M'}${project(lat, lon).map((v) => v.toFixed(1)).join(' ')}`).join(' ')

/** Is a point inside an extent? */
export const inside = (extent, lat, lon) => lat != null && lat >= extent.lat0 && lat <= extent.lat1 && lon >= extent.lon0 && lon <= extent.lon1

/** Miles between two places as the crow flies (the "haversine" formula, on a round Earth). */
export function miles(a, b) {
  const EARTH = 3958.8 // the Earth's radius in miles
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH * Math.asin(Math.sqrt(h))
}

/** The same in kilometres. */
export const kilometres = (a, b) => miles(a, b) * 1.609344
// ✏️ end of GEO1

// ✏️ STEP 28 · GEO2 · where is the reader? (the Geolocation API, as a Promise)
//    navigator.geolocation.getCurrentPosition uses callbacks; we wrap it in a Promise so the
//    component can use {#await}. The browser asks the reader's permission first.
//    ⬇ paste here ⬇
/** @returns {Promise<{lat: number, lon: number}>} */
export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('This browser can’t share a location.'))
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lon: position.coords.longitude }),
      (error) => reject(new Error(error.code === 1 ? 'You said no — that’s fine.' : 'Your location couldn’t be found.')),
      { timeout: 10000, maximumAge: 600000 },
    )
  })
}
// ✏️ end of GEO2
