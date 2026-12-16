// ✚ ADDED (8 Dec · responsive) · fit.js — keep a box's text inside the box, however long the text gets.
//
// use:fit on an element: if what's inside is wider or taller than the element, fit lowers a
// CSS variable, --fit, from 1 down towards `min` until it fits. The component's CSS multiplies
// its font sizes by var(--fit, 1), so the text shrinks a little at a time. If it still doesn't
// fit at `min`, the element's own `overflow: auto` lets it scroll: nothing spills out.
//
// It measures again whenever the element changes size (ResizeObserver), when the fonts arrive,
// and when its options change (pass `key: something` to re-measure when that something changes).

/** The layout for phones and upright tablets, as a media query (the CSS @media rules use the same). */
export const COMPACT = '(max-width: 760px), (max-width: 1100px) and (orientation: portrait)'

/**
 * @param {HTMLElement} node
 * @param {{ min?: number, height?: boolean, scrollWhen?: string, key?: any }} options
 *   min: the smallest --fit allowed (0.6 = text at 60%) · height: false fits the width only
 *   (for a box that is as tall as its text) · scrollWhen: a media query; while it matches,
 *   only the width is fitted and the box may grow tall and scroll (a phone column)
 */
export function fit(node, options = {}) {
  let opts = options
  let frame = 0

  function overflows(checkHeight) {
    return node.scrollWidth > node.clientWidth + 1 || (checkHeight && node.scrollHeight > node.clientHeight + 1)
  }

  function measure() {
    const min = opts.min ?? 0.6
    const checkHeight = opts.height !== false && !(opts.scrollWhen && matchMedia(opts.scrollWhen).matches)
    node.style.setProperty('--fit', '1')
    if (!overflows(checkHeight)) return
    // halve the gap between "fits" and "doesn't" seven times: about 0.3% precision
    let fits = min
    let tooBig = 1
    for (let i = 0; i < 7; i++) {
      const middle = (fits + tooBig) / 2
      node.style.setProperty('--fit', middle.toFixed(3))
      if (overflows(checkHeight)) tooBig = middle
      else fits = middle
    }
    node.style.setProperty('--fit', fits.toFixed(3))
  }

  // wait for the next frame, so several changes at once cost one measurement
  const soon = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(measure)
  }
  const watcher = new ResizeObserver(soon)
  watcher.observe(node)
  document.fonts?.ready.then(soon)
  soon()

  return {
    update(next) {
      opts = next ?? {}
      soon()
    },
    destroy() {
      watcher.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
