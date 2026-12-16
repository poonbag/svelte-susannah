// ground.js — what is under a place, asked of three public APIs (no keys needed):
//   · the soil — USDA Soil Data Access (the SSURGO soil survey), with a SQL query
//   · the rock under the soil — Macrostrat's geologic map
//   · the height above the sea — Open-Meteo's elevation API
// Each answer is cached by place, so going back to a stage doesn't ask again.

// ✏️ STEP 27 · GROUND1 · ask the three APIs, and keep whatever answers
//    fetch() with method 'POST' sends a body (our SQL) instead of just asking for a URL.
//    Promise.allSettled waits for all three, even if one fails: a failed API leaves its line
//    blank ("—") instead of breaking the whole panel. That's why we don't use Promise.all here.
//    ⬇ paste here ⬇
const SDA = 'https://sdmdataaccess.sc.egov.usda.gov/tabular/post.rest'
const MACROSTRAT = 'https://macrostrat.org/api/v2/geologic_units/map'
const ELEVATION = 'https://api.open-meteo.com/v1/elevation'

async function getJson(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json()
}

/** The main soil at a point: its name, drainage, depth to rock, and its top layer's make-up. */
export async function soilAt(lat, lon) {
  const query = `SELECT TOP 1 mu.muname, c.compname, c.drainagecl, c.taxorder, ma.brockdepmin,
      h.sandtotal_r, h.silttotal_r, h.claytotal_r, h.om_r, h.ph1to1h2o_r
    FROM mapunit mu
    INNER JOIN component c ON c.mukey = mu.mukey AND c.majcompflag = 'Yes'
    LEFT JOIN muaggatt ma ON ma.mukey = mu.mukey
    LEFT JOIN chorizon h ON h.cokey = c.cokey AND h.hzdept_r = 0
    WHERE mu.mukey IN (SELECT * FROM SDA_Get_Mukey_from_intersection_with_WktWgs84('point(${lon} ${lat})'))
    ORDER BY c.comppct_r DESC`
  const answer = await getJson(SDA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, format: 'JSON+COLUMNNAME' }) })
  // the answer is a table: the first row holds the column names, then (sometimes) a row of
  // metadata that starts "ColumnOrdinal=…", then the data
  const [names, ...rows] = answer.Table ?? []
  const row = rows.find((r) => !String(r[0]).startsWith('ColumnOrdinal'))
  if (!names || !row) throw new Error('no soil mapped here')
  return Object.fromEntries(names.map((name, i) => [name, row[i]]))
}

/** The rock under a point: the most detailed geologic unit Macrostrat has. */
export async function rockAt(lat, lon) {
  const answer = await getJson(`${MACROSTRAT}?lat=${lat}&lng=${lon}`)
  const units = answer.success?.data ?? []
  if (!units.length) throw new Error('no rock mapped here')
  return units.find((u) => u.scale === 'large') ?? units[0]
}

/** Metres above the sea. */
export async function heightAt(lat, lon) {
  const answer = await getJson(`${ELEVATION}?latitude=${lat}&longitude=${lon}`)
  return answer.elevation?.[0] ?? null
}

const asked = new Map() // "43.97,-72.69" → the Promise of the answer

/** Ask all three, once per place. Resolves to { soil, rock, height }; a failed one is null. */
export function loadGround(lat, lon) {
  const key = `${lat},${lon}`
  if (!asked.has(key)) {
    const all = Promise.allSettled([soilAt(lat, lon), rockAt(lat, lon), heightAt(lat, lon)]).then(([soil, rock, height]) => ({
      soil: soil.status === 'fulfilled' ? soil.value : null,
      rock: rock.status === 'fulfilled' ? rock.value : null,
      height: height.status === 'fulfilled' ? height.value : null,
    }))
    asked.set(key, all)
  }
  return asked.get(key)
}
// ✏️ end of GROUND1
