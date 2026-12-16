// storage.js — remembering things between visits, with the browser's localStorage (class 12).
// localStorage only holds strings, so objects go through JSON.stringify / JSON.parse.
// The storage is passed IN as an argument, so these functions never reach for a global.

// ✏️ STEP 7 · STORE · remember where the reader was
//    loadJSON reads a saved value (or gives back a fallback); saveJSON writes one.
//    Both are wrapped in try/catch: some browsers block storage inside embeds, and then we
//    simply carry on without it instead of crashing.
/**
 * @param {Storage} storage usually window.localStorage
 * @param {string} key
 * @param {any} fallback what to return when nothing is saved
 */
export function loadJSON(storage, key, fallback) {
  try {
    const raw = storage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

/** @returns {boolean} true if it was saved */
export function saveJSON(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

