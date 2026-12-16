// router.js — which screen are we on, and what comes next? Pure functions only: they never
// touch the page themselves; Story.svelte calls them and does the moving.

// ✏️ STEP 6 · ROUTER · screens, hashes and the order of things
//    A screen is 'start', 'ring', 'cast' or a stage id like 'S0'. The address bar's #hash
//    (#s0, #cast …) remembers it, so a reload or a shared link opens the same screen.
const FIXED = ['start', 'ring', 'cast']

// ✚ ADDED (16 Dec · addendum): a paper on the outer arm has an id like 'A1', 'A2' …
/** Is this screen one paper from the Addendum (A1, A2 …)? */
export const isPaper = (screen) => /^A\d+$/.test(screen)

/** Is this screen a stage of her life (S0 … SX)? */
export const isStage = (screen) => !FIXED.includes(screen) && !isPaper(screen) // ✚ CHANGED (16 Dec): not a paper

/**
 * The order the arrow keys walk through: start, the ring, the cast, then every stage.
 * @param {string[]} stageIds ['S0', 'S1', …]
 */
export const screenOrder = (stageIds) => [...FIXED, ...stageIds]

/**
 * '#s0' → 'S0', '#cast' → 'cast'; no #hash at all → 'ring'; anything unknown → 'start'.
 * @param {string} hash location.hash
 * @param {string[]} stageIds
 */
export function screenFromHash(hash, stageIds) {
  const key = hash.replace(/^#/, '').toLowerCase()
  if (!key) return 'ring' // ✚ CHANGED (17 Dec): an address with no #hash opens on the ring (it was the start)
  if (FIXED.includes(key)) return key
  const id = key.toUpperCase()
  return stageIds.includes(id) ? id : 'start'
}

/** 'S0' → '#s0' */
export const hashFromScreen = (screen) => '#' + screen.toLowerCase()

/** The screen after this one (or the same one at the end). */
export function nextScreen(screen, order) {
  const i = order.indexOf(screen)
  return order[Math.min(i + 1, order.length - 1)]
}

/** The screen before this one (or the start). */
export function prevScreen(screen, order) {
  const i = order.indexOf(screen)
  return order[Math.max(i - 1, 0)]
}




