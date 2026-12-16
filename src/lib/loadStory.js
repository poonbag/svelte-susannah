// loadStory.js — everything the app reads from the data/ folder comes through here.
// These functions use no global state: you hand them the base address, they hand back a
// Promise of the data. That makes them "pure" in the brief's sense, and easy to test.

// ✏️ STEP 3 · LOAD1 · fetch the story's data, all at once
//    assetUrl joins the base address and a file path. fetchJson asks for one file and checks
//    the answer (fetch does NOT fail on a 404 by itself!). loadStory asks for four files at
//    the same time with Promise.all and waits until all four have arrived.
//    ⬇ paste here ⬇

export function assetUrl(base, path) {
    const start = base.endsWith('/') ? base : base + '/'
    return start + path.replace(/^\//, '')
}

export async function fetchJson(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Could not load ${url} (error ${response.status})`)
  const data = await response.json()
  console.log('loaded', url, data)
  return data
}


export async function loadStory(base) {
    const [story, cast, archive, places, addendum] = await Promise.all([
        fetchJson(assetUrl(base, 'data/story.json')),
        fetchJson(assetUrl(base, 'data/cast.json')),
        fetchJson(assetUrl(base, 'data/archive.json')),
        fetchJson(assetUrl(base, 'data/places.json')),
        // ✚ ADDED (16 Dec · addendum): the outer arm's papers. Optional: if the file isn't there,
        //   .catch turns the failure into null and the ring is drawn as before, with no arm.
        fetchJson(assetUrl(base, 'data/addendum.json')).catch(() => null),
    ])

    return { ...story, cast: cast.cast, castRow: cast.row, people: cast.people, archive, places, addendum }

}

// ✏️ end of LOAD1

// ✏️ STEP 15 · LOAD2 · load one stage's panels, only when it is opened
//    Each stage has its own file (data/stages/s0.json …). We only fetch it when you open
//    that stage — "lazy loading" — so the start screen appears fast.
//    ⬇ paste here ⬇
/**
 * Fetch the panels of one stage.
 * @param {string} base
 * @param {string} stageId e.g. 'S0'
 * @returns {Promise<object[]>}
 */
export async function loadStagePanels(base, stageId) {
  const file = await fetchJson(assetUrl(base, `data/stages/${stageId.toLowerCase()}.json`))
  return file.panels
}
// ✏️ end of LOAD2

// ✏️ STEP 19 · LOAD3 · load the About sheet when it opens
//    The same idea for "About · method · sources": its file is only fetched on the first click.
//    ⬇ paste here ⬇
/**
 * Fetch the About · method · sources sheet.
 * @param {string} base
 */
// ✚ ADDED (8 Dec): the family line in the middle of the ring (data/line.json), fetched when the ring opens
export function loadLine(base) {
  return fetchJson(assetUrl(base, 'data/line.json'))
}

export function loadAbout(base) {
  return fetchJson(assetUrl(base, 'data/process.json'))
}
// ✏️ end of LOAD3
