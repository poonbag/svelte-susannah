// ✚ ADDED (17 Dec) · tips.js — the little notes the browser used to pop up when the pointer rested on
// something (every title="…" in the components, and every <title> inside an SVG) now come up only
// on a right click. Nothing in the components changes: this works on the whole box, from App.svelte:
//
//     <div class="her-mark" use:tips>
//
// How: when the pointer comes over an element, its title moves into data-tip (so the browser has
// nothing to show on hover); a right click on it, or inside it, shows that text in a small box by the
// pointer, instead of the browser's menu. A right click where there is no note still gets the menu.
// The box goes away on the next click, on Esc, on scrolling, or when the page changes.

/** Move the notes of `el` and every element above it (up to the box) into data-tip. */
function strip(el, root) {
  for (let n = el; n && n !== root.parentNode; n = n.parentNode) {
    if (n.nodeType !== 1) continue
    // title="…" on an HTML or SVG element
    if (n.hasAttribute('title')) {
      const text = n.getAttribute('title')
      if (text) n.dataset.tip = text
      n.removeAttribute('title')
    }
    // an SVG <title> inside it: keep the <title> and its text node (Svelte still holds them) and only
    // empty the text, so there is nothing for the browser to show
    for (const t of n.children ?? []) {
      if (t.localName !== 'title' || !(t instanceof SVGElement)) continue
      const text = t.textContent.trim()
      if (!text) continue
      n.dataset.tip = text
      if (!n.hasAttribute('aria-label') && !n.hasAttribute('aria-labelledby')) n.setAttribute('aria-label', text) // still read out
      for (const c of t.childNodes) if (c.nodeType === 3) c.nodeValue = ''
    }
  }
}

/** The nearest note at or above `el`, or null. */
function find(el, root) {
  for (let n = el; n && n !== root.parentNode; n = n.parentNode) {
    if (n.nodeType === 1 && n.dataset?.tip) return n.dataset.tip
  }
  return null
}

/** The Svelte action. */
export function tips(root) {
  const box = document.createElement('div')
  box.className = 'tip'
  box.setAttribute('role', 'tooltip')
  box.hidden = true
  root.append(box)

  const hide = () => (box.hidden = true)
  const show = (text, x, y) => {
    box.textContent = text
    box.hidden = false
    // beside the pointer, but kept inside the window
    const pad = 12
    const { width, height } = box.getBoundingClientRect()
    box.style.left = `${Math.max(pad, Math.min(x + pad, innerWidth - width - pad))}px`
    box.style.top = `${Math.max(pad, Math.min(y + pad, innerHeight - height - pad))}px`
  }

  const over = (e) => strip(e.target, root)
  const menu = (e) => {
    strip(e.target, root)
    const text = find(e.target, root)
    if (!text) return hide() // no note here: the browser's own menu
    e.preventDefault()
    show(text, e.clientX, e.clientY)
  }
  const down = (e) => e.button !== 2 && hide() // a right button press is followed by the menu event
  // Esc closes an open note and does nothing else (it would otherwise also leave the screen)
  const key = (e) => {
    if (e.key !== 'Escape' || box.hidden) return
    hide()
    e.stopPropagation()
  }

  root.addEventListener('pointerover', over, true)
  root.addEventListener('contextmenu', menu)
  document.addEventListener('pointerdown', down, true)
  document.addEventListener('keydown', key, true)
  addEventListener('scroll', hide, true)
  addEventListener('hashchange', hide)
  addEventListener('blur', hide)

  return {
    destroy() {
      root.removeEventListener('pointerover', over, true)
      root.removeEventListener('contextmenu', menu)
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('keydown', key, true)
      removeEventListener('scroll', hide, true)
      removeEventListener('hashchange', hide)
      removeEventListener('blur', hide)
      box.remove()
    },
  }
}
