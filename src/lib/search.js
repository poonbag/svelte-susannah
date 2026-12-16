// search.js — find a person by any of the ways the archive spells them ("Susanah", "Arunah",
// "Samuel Atkin"…). Two pure functions: one checks what was typed, one searches.

// ✏️ STEP 13 · SEARCH · check the search box, then search every spelling
//    validateQuery returns an error message ('' means "fine"). findPeople lowers the case,
//    strips accents and punctuation from both sides, then looks for the typed letters inside
//    every name and every spelling the dossiers keep.
/**
 * @param {string} query what was typed
 * @returns {string} an error message, or '' if the query is fine
 */
export function validateQuery(query) {
  const text = query.trim()
  if (!text) return 'Type a name first.'
  if (text.length < 2) return 'At least two letters, please.'
  if (!/^[A-Za-z .’'-]+$/.test(text)) return 'Letters only — try “Susanah” or “Spear”.'
  return ''
}

/** 'Susanah  Battles!' → 'susanah battles' */
export function normalise(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // accents off
    .replace(/[^a-z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Everyone whose name, or any spelling of it in the files, contains the query.
 * @param {string} query
 * @param {object} cast    data.cast (everyone in the story)
 * @param {object} people  data.people (the dossiers, with their spellings)
 * @returns {{ id: string, name: string, matched: string, where: string }[]}
 */
export function findPeople(query, cast, people) {
  const q = normalise(query)
  const results = []
  for (const [id, person] of Object.entries(cast)) {
    const dossier = people[person.dossier ?? id]
    const spellings = [
      { text: person.name, where: 'their name here' },
      { text: person.full ?? '', where: 'their full name' },
      ...(dossier?.spellings ?? []),
    ]
    const hit = spellings.find((s) => s.text && normalise(s.text).includes(q))
    if (hit) results.push({ id, name: person.name, matched: hit.text, where: hit.where ?? '' })
  }
  return results
}

