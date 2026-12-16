// marks.js — reads the drafts' little codes inside a sentence and splits it into pieces
// ("tokens") a component can draw. Pure: a string goes in, an array comes out.
//   [V] [U] [F]  the verification marks: V a page says it · U a tree or an inference · F invented
//   [V: note]    a mark with a note (shown on hover)      [U/V: …]  two letters
//   [F follows:] fiction until the end of the paragraph   [? note]  a fact still to verify
//   [n]          a number still to come                   [C13 …]   a pointer to another panel
//   *italic*  **bold**  ==lit (lemon highlighter)==  `a file's name`

// ✏️ STEP 5 · MARKS · split a sentence into text and marks
//    tokens() walks through a paragraph and returns a list like
//    [{ t: 'text', s: 'She was twenty-two.' }, { t: 'mark', letters: ['V'], note: '' }, …]
//    The Essay component then draws each piece. Regular expressions (the /…/ patterns) find the codes.
export const MEANING = {
  V: 'verified: a page says it',
  U: 'unverified: a tree or an inference',
  F: 'fiction: invented',
}

// a mark's head: an optional label and a comma ("Reportage, "), then its letters ("V" or "U/V")
const HEAD = /^(?:[A-Za-z][A-Za-z ]*,\s*)?([VUF](?:\/[VUF])*)(?=$|:|,|\s+follows)/

/** The letters a bracket names, in order, without repeats ([] if it is not a mark). */
function lettersOf(inside) {
  const head = inside.match(HEAD)
  if (!head) return []
  const out = []
  for (const l of head[1].split('/')) if (!out.includes(l)) out.push(l)
  // "[V: age from p.3; U: the month]" names a second letter after a semicolon
  for (const m of inside.matchAll(/;\s*([VUF](?:\/[VUF])*):/g)) for (const l of m[1].split('/')) if (!out.includes(l)) out.push(l)
  return out
}

/**
 * Split one paragraph into tokens.
 * @param {string} para
 * @returns {object[]}
 */
export function tokens(para) {
  const out = []
  let fiction = false // true inside a "[F follows:]" span, until the paragraph ends
  // split keeps the codes, because the pattern is in (brackets)
  for (const part of para.split(/(\[[^\]]+\]|\*\*[^*]+\*\*|\*[^*]+\*|==[^=]+==|`[^`]+`)/)) {
    if (!part) continue
    if (part.startsWith('[')) {
      const inside = part.slice(1, -1).trim()
      if (inside === 'n') {
        out.push({ t: 'blank' })
        continue
      }
      if (inside.startsWith('?')) {
        out.push({ t: 'verify', note: inside.replace(/^\?\s*/, '') })
        continue
      }
      const letters = lettersOf(inside)
      if (!letters.length) {
        out.push(/^C\d+/.test(inside) ? { t: 'ref', s: inside } : { t: 'note', s: inside })
        continue
      }
      const label = (inside.match(/^([A-Za-z][A-Za-z ]*),\s*[VUF]/) ?? [])[1] ?? ''
      const after = inside.slice(inside.match(HEAD)[0].length)
      const note = (inside.includes(':') ? inside.slice(inside.indexOf(':') + 1) : after.startsWith(',') ? after.slice(1) : '').replace(/`/g, '').trim()
      const opens = /\bfollows\b/.test(inside) || /:\s*$/.test(inside)
      if (fiction && !letters.includes('F')) fiction = false
      out.push({ t: 'mark', letters, note: opens ? '' : note, label, opens })
      if (opens) fiction = letters.includes('F')
      continue
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) out.push({ t: 'text', s: part.slice(2, -2), strong: true, fiction })
    else if (part.startsWith('==') && part.endsWith('==') && part.length > 4) out.push({ t: 'text', s: part.slice(2, -2), lit: true, fiction })
    else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) out.push({ t: 'text', s: part.slice(1, -1), em: true, fiction })
    else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) out.push({ t: 'text', s: part.slice(1, -1), code: true, fiction })
    else out.push({ t: 'text', s: part, fiction })
  }
  return out
}

/** The tooltip of a mark: its letters' meanings and its note. */
export function markTitle(letters, note = '', label = '') {
  return [label, letters.map((l) => MEANING[l]).join(' · '), note].filter(Boolean).join(' — ')
}

// ✏️ end of MARKS
