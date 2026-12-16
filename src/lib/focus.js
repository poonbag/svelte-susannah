// focus.js — click a person's tag and everything they touch lights up; the rest dims.
// Each panel lists the people, dates and places it touches (in the stage's JSON).

// ✏️ STEP 28 · FOCUS1 · does a panel touch what was clicked?
//    A group tag (the Hingham five, the Spears) counts for each of its members, and back.
//    ⬇ paste here ⬇

/** Is a the same person as b, or is one a group the other belongs to? */
export function sameOrGroup(a, b, cast) {
  if (a === b) return true
  return Boolean(cast[a]?.group?.includes(b) || cast[b]?.group?.includes(a))
}

/** Does an item ({ people, events, places }) touch the focus ({ kind, id })? */
export function touches(focus, item, cast) {
  if (!focus) return false
  if (focus.kind === 'person') return (item.people ?? []).some((p) => sameOrGroup(p, focus.id, cast))
  if (focus.kind === 'event') return (item.events ?? []).includes(focus.id)
  if (focus.kind === 'place') return (item.places ?? []).includes(focus.id)
  return false
}

/** The class a panel gets: 'lit-up', 'dimmed', or '' (nothing clicked; a date clicked dims nothing). */
export function lightOf(focus, item, cast) {
  if (!focus) return ''
  if (touches(focus, item, cast)) return 'lit-up'
  return focus.kind === 'person' ? 'dimmed' : ''
}
// ✏️ end of FOCUS1
