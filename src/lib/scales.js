// scales.js — the little bit of D3 we use. A "scale" is a function that turns a number from
// your data (a year, a count) into a number on the screen (pixels). D3 does the maths.
// Install it once with:  npm install d3

// ✏️ STEP 20 · SCALES1 · scales and number formats
//    scaleLinear().domain([0, 17]).range([0, 300]) makes a function: 0 → 0px, 17 → 300px, 8.5 → 150px.
//    .ticks(4) asks D3 for about four tidy values to label an axis with (0, 5, 10, 15).
//    ⬇ paste here ⬇
import { scaleLinear, max, format } from 'd3'

/**
 * A straight-line scale: data values in `domain` → screen positions in `range`.
 * @param {[number, number]} domain e.g. [1775, 1783]
 * @param {[number, number]} range e.g. [8, 548] (pixels)
 */
export function linear(domain, range) {
  return scaleLinear().domain(domain).range(range)
}

/** The biggest value in a list (D3's max skips missing values). */
export const biggest = (values) => max(values) ?? 0

/** 0.133 → "13%" */
export const percent = format('.0%')

/** 8734 → "8,734" */
export const withCommas = format(',')
// ✏️ end of SCALES1
