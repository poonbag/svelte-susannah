// ring.js — the geometry of the ring: her life on 3/5 of a circle (✚ 16 Dec: was about 4/5),
// 1764 at twenty past two, running clockwise to 1851 at twenty to ten; the gap at the top holds
// the outer arm's end: after her, "where we are now" and "the archive".
// Pure maths only: numbers in, numbers (or SVG path strings) out. Ring.svelte draws them.

// ✏️ STEP 8 · RING · years to angles, angles to SVG paths
//    angleOf turns a year into an angle on the clock face. point turns an angle and a radius
//    into x, y. sector draws one coloured segment (a slice of a doughnut). textArc draws the
//    invisible curved line a stage's name sits on.
export const FIRST_YEAR = 1764
export const LAST_YEAR = 1851
// ✚ CHANGED (16 Dec): her life now takes 3/5 of the circle, 216°, centred on the bottom
export const START_ANGLE = 72 // degrees clockwise from twelve o'clock, where 1764 sits (was 35)
export const END_ANGLE = 288 // where 1851 sits (was 325); the 144° between is the gap at the top
// the two stages in the gap at the top
export const GAP = { SA: [-31, -3], SX: [3, 31] }
// every radius of the ring, in the drawing's own units (the SVG is 1280 × 1280, centred on 0, 0)
export const R = {
  outer: 456, // her life's band, outside edge
  inner: 398, // her life's band, inside edge
  label: 427, // where each stage's name runs
  scale: 370, // the thin line with the decades on it
  eraOuter: 340, // the country's eras, outside edge
  eraInner: 288, // the country's eras, inside edge
  eraLabel: 314, // where the eras' names run
  markText: 262, // her marks' labels, inside the eras
}

// the ring's colours dark enough to need white text on top of them
export const DARK = new Set(['cobalt', 'octagon', 'hedge', 'ink', 'band'])

// ✚ ADDED (16 Dec · addendum): the outer arm. It leaves the ring ¾ of the way into S5 (the spindle),
//   runs round the outside of her later life, past her death, through the gap at the top, and ends
//   with SX and SA. One piece of the arm = one artifact from the Addendum folder.
export const VIEW = 720 // half the drawing's width when the arm is drawn (640 without it); the arm needs the room
/** Half the drawing's width: 720 with the arm, 640 without (so the cast's and the stages' rings don't change). */
export const viewOf = (arm) => (arm ? VIEW : 640)
export const ARM = {
  inner: 470, // the arm's band, just outside her life's band (R.outer is 456)
  outer: 542, // ✚ 17 Dec: twice as thick (was 506), growing outwards
  label: 506, // where each piece's name runs: the middle of the band (was 488)
  year: 558, // the year written just outside a piece that sits on her life's scale (was 522)
  minDeg: 14, // no piece narrower than this (room for its name), even if two papers share a year
  stageDeg: 20, // SX and SA, at the very end
  endMax: 380, // (not used since 17 Dec: the arm now ends where SX and SA end)
  afterMax: 16, // a piece after her death (they sit just before the first paper), at most this wide …
  afterMin: 9, // … and at least this wide
  leadMin: 8, // ✚ 17 Dec: at least this much of the spindle's thin line shows before the band starts
  reach: 622, // how far out the needle of a paper that was cited later goes (was 586)
  pictures: 690, // the ring screen's pictures beside the arm sit this far out (the others stay at 575; was 650)
}

/** A year (1782.4 is fine) → its angle in degrees. */
export const angleOf = (year) => START_ANGLE + ((year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR)) * (END_ANGLE - START_ANGLE)

/**
 * A stage → [start angle, end angle].
 * ✚ CHANGED (16 Dec · addendum): SX and SA ("gap" stages) sit at the end of the arm when there is one;
 * without an arm they go back to the gap at the top, as before.
 * @param {object} stage
 * @param {object|null} arm what armLayout() returned, or null
 */
export const arcOf = (stage, arm = null) => {
  if (!stage.gap) return [angleOf(stage.y0), angleOf(stage.y1)]
  const piece = arm?.pieces.find((p) => p.id === stage.id)
  return piece ? [piece.a0, piece.a1] : GAP[stage.id]
}

/**
 * ✚ ADDED (16 Dec · addendum): lay out the outer arm.
 * ✚ CHANGED (17 Dec): one continuous band. Papers dated in her lifetime sit at their own year, on the
 * ring's scale, each running on to the next paper (or to her death). Papers from after her death come
 * first, just before the earliest one, round the bottom left beside Braintree, Vermont; SX and SA
 * (the stages named in `ends`) follow straight on from the last of her lifetime's papers.
 * The pieces come back in the order they sit round the arm, clockwise, so "next" walks along it.
 * Pure: the addendum's data and the stages in, angles out.
 * @param {{from: number, ends?: string[], sections: {id: string, year: number}[]}} addendum
 * @param {object[]} stages every stage (only the ones named in addendum.ends are used)
 * @returns {{start: number, leadTo: number, end: number, pieces: object[]}}
 */
export function armLayout(addendum, stages) {
  const start = angleOf(addendum.from)
  const sorted = [...addendum.sections].sort((a, b) => a.year - b.year)
  const during = sorted.filter((s) => s.year <= LAST_YEAR)
  const after = sorted.filter((s) => s.year > LAST_YEAR)
  const ends = (addendum.ends ?? []).map((id) => stages.find((s) => s.id === id)).filter(Boolean)
  const lifePieces = []

  // in her lifetime: at the paper's year (never before the spindle, never on top of the last piece)
  let a = start
  during.forEach((s, i) => {
    const next = during.at(i + 1)
    const a0 = Math.max(angleOf(s.year), a)
    const a1 = Math.max(a0 + ARM.minDeg, next ? angleOf(next.year) : END_ANGLE)
    lifePieces.push({ kind: 'paper', id: s.id, a0, a1, section: s, onScale: true })
    a = a1
  })

  // after her death: equal pieces, laid in just before the first of her lifetime's papers, so the
  // band runs on without a gap; the spindle's thin line still shows for at least ARM.leadMin
  const first = lifePieces.length ? lifePieces[0].a0 : END_ANGLE
  const room = first - start - ARM.leadMin
  const each = after.length ? Math.min(ARM.afterMax, Math.max(ARM.afterMin, room / after.length)) : 0
  const afterPieces = after.map((s, i) => ({
    kind: 'paper', id: s.id, a0: first - (after.length - i) * each, a1: first - (after.length - 1 - i) * each, section: s, onScale: false,
  }))

  // the end: SX, SA, straight on from the last paper of her lifetime
  a = Math.max(a, END_ANGLE)
  const endPieces = ends.map((stage) => {
    const piece = { kind: 'stage', id: stage.id, a0: a, a1: a + ARM.stageDeg, stage }
    a += ARM.stageDeg
    return piece
  })

  const pieces = [...afterPieces, ...lifePieces, ...endPieces]
  return { start, leadTo: pieces.length ? pieces[0].a0 : a, end: a, pieces }
}

/** ✚ ADDED (16 Dec · addendum): is this angle (any number of turns round) on the arm? */
export const onArm = (angle, arm) => {
  if (!arm) return false
  return [angle, angle + 360].some((a) => a >= arm.start && a <= arm.end)
}

/** An angle (0 = twelve o'clock, clockwise) and a radius → [x, y]. */
export function point(angle, radius) {
  const rad = ((angle - 90) * Math.PI) / 180
  return [radius * Math.cos(rad), radius * Math.sin(rad)]
}

const f = (n) => n.toFixed(1)

/** One band segment between two radii and two angles, as an SVG path. */
export function sector(r0, r1, a0, a1) {
  const [x0, y0] = point(a0, r1)
  const [x1, y1] = point(a1, r1)
  const [x2, y2] = point(a1, r0)
  const [x3, y3] = point(a0, r0)
  const large = a1 - a0 > 180 ? 1 : 0
  return `M${f(x0)} ${f(y0)} A${r1} ${r1} 0 ${large} 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${r0} ${r0} 0 ${large} 0 ${f(x3)} ${f(y3)} Z`
}

/** True if this angle is on the lower half of the circle (text there must run the other way). */
export const isLow = (angle) => {
  const a = ((angle % 360) + 360) % 360
  return a > 90 && a < 270
}

/** A curved line for text to sit on; on the lower half it runs backwards so the text stays upright. */
export function textArc(r, a0, a1) {
  const low = isLow((a0 + a1) / 2)
  const [x0, y0] = point(low ? a1 : a0, r)
  const [x1, y1] = point(low ? a0 : a1, r)
  return `M${f(x0)} ${f(y0)} A${r} ${r} 0 0 ${low ? 0 : 1} ${f(x1)} ${f(y1)}`
}

/**
 * ✚ ADDED (17 Dec): the arc for a line of text, widened round its middle when the text is longer than
 * its piece, so the words overhang into the neighbours instead of being cut off at the arc's ends.
 */
export function textArcFor(r, a0, a1, text, size) {
  const need = ((String(text).length * LETTER * size) / 2 / r) * (180 / Math.PI) + 3
  const half = Math.min(89, Math.max((a1 - a0) / 2, need))
  const mid = (a0 + a1) / 2
  return textArc(r, mid - half, mid + half)
}

/** How long an arc is, in drawing units (so we know how big its text can be). */
export const arcLength = (r, a0, a1) => ((a1 - a0) * Math.PI * r) / 180

/**
 * The biggest font size a line of text can have and still fit along an arc.
 * ✚ CHANGED (17 Dec): 0.44 is roughly how wide one letter of Instrument Serif is, as a share of its size,
 * with a little to spare (it was 0.56 for the heavy Bodoni)
 */
export const LETTER = 0.44
export const fitFont = (text, length, max) => Math.min(max, (length - 16) / (text.length * LETTER))

