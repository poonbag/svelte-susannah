<!--
  Ring.svelte — her life as a ring. Outside: one coloured segment per stage, 1764 at one
  o'clock round to 1851 at eleven, each named on its band; the gap at the top holds the archive
  and after-her. Inside: the country's eras, the decades, her marks and the pension acts.
  The same component draws the big ring on the ring screen and the small one in a stage's head.
-->
<script>
  // STEP 9 · RINGC1 · the ring's settings, and its pieces worked out with ring.js
  //    $derived values recalculate by themselves when what they read changes.
  //    We prepare every segment, label and tick as plain data first; the markup below just draws it.

  import { R, DARK, angleOf, arcOf, point, sector, textArc, arcLength, fitFont, LETTER, textArcFor, isLow, START_ANGLE, END_ANGLE, viewOf, ARM, LAST_YEAR } from '../lib/ring.js'

  let {
    stages, // every stage, from story.json
    eras = [], // the country's eras (inside)
    marks = [], // her life's marks: born, father dies …
    acts = [], // the pension acts
    current = null, // the stage to show at full strength (others fade), or null
    lit = null, // a list of stage ids to keep lit (the cast uses this), or null for all
    labels = true, // write the stages' names on the band?
    centre = null, // a picture for the middle (her X)
    onpick = () => {}, // called with a stage id when a segment is clicked
    hovered = $bindable(null), // the stage under the pointer; the parent can read it
    turn = 0, // degrees to turn the whole ring clockwise (a stage turns its segment to face its text)
    arm = null, // ✚ ADDED (16 Dec · addendum): the outer arm, from armLayout() (null = no arm, SX and SA back in the gap)
    armLabels = {}, // ✚ ADDED (16 Dec · addendum): short names for SX and SA on the arm
  } = $props()

  const BUMP = 12 // ✚ 17 Dec, again: every piece of writing on the rings 12 bigger still (overhang is fine)
  // ✚ ADDED (17 Dec, 3:55): …but writing that overhangs its slot gives back TRIM of it; what fits stays
  const TRIM = 9 // ✚ 17 Dec, 3:58: was 6
  const fits = (text, r, a0, a1, size) => String(text).length * LETTER * size <= arcLength(r, a0, a1) - 16
  const settle = (text, r, a0, a1, size) => (fits(text, r, a0, a1, size) ? size : size - TRIM)

  // one entry per stage: its angles, its path, and where and how big its name goes
  // ✚ CHANGED (16 Dec · addendum): with an arm, SX and SA are drawn on it, not in the gap
  const segments = $derived(
    stages.filter((s) => !(arm && s.gap)).map((s) => {
      const [a0, a1] = arcOf(s)
      return { ...s, a0, a1, d: sector(R.inner, R.outer, a0, a1), dark: DARK.has(s.colour), layout: nameLayout(s, a0, a1) }
    }),
  )

  // Fit a stage's name on its band: one line if it fits big enough, else two lines,
  // else (S0 is only two years wide) round the outside of the ring.
  // ✚ CHANGED (17 Dec): every size 10 bigger (X 34 → 44, one line up to 40, outside 30, two lines up to 34)
  // ✚ CHANGED (17 Dec, again): then BUMP (12) more on top of whatever fits, and a name may overhang its
  //   piece (or its band) rather than be cut off
  function nameLayout(s, a0, a1) {
    if (s.id === 'S8') {
      const x = settle('X', R.label, a0, a1, 44 + BUMP)
      return { lines: [{ text: 'X', d: textArcFor(R.label, a0, a1, 'X', x) }], size: x } // her X
    }
    const one = s.ringLabel.join(' ')
    const size1 = fitFont(one, arcLength(R.label, a0, a1), 40)
    // ✚ CHANGED (17 Dec): two lines whenever they come out bigger than one
    const two = s.ringLabel.length > 1 ? Math.min(fitFont(s.ringLabel[0], arcLength(R.label + 12, a0, a1), 34), fitFont(s.ringLabel[1], arcLength(R.label - 12, a0, a1), 34), (R.outer - R.inner - 6) / 1.8) : 0
    if ((size1 >= 17 && size1 >= two) || s.ringLabel.length === 1) {
      if (size1 >= 13) {
        const size = settle(one, R.label, a0, a1, size1 + BUMP)
        return { lines: [{ text: one, d: textArcFor(R.label, a0, a1, one, size) }], size }
      }
      const mid = (a0 + a1) / 2
      const half = ((one.length * LETTER * (30 + BUMP)) / 2 / (R.outer + 28)) * (180 / Math.PI) + 2
      return { lines: [{ text: one, d: textArc(R.outer + 28, mid - half, mid + half) }], size: 30 + BUMP, outside: true }
    }
    // two lines, the first further out on the upper half, nearer the centre on the lower half
    const [first, second] = s.ringLabel
    // (two lines never grow past what their band holds: about 29)
    const bumped = Math.min(fitFont(first, arcLength(R.label + 12, a0, a1), 34), fitFont(second, arcLength(R.label - 12, a0, a1), 34), (R.outer - R.inner - 6) / 1.8) + BUMP
    // two lines overhang when either is longer than its arc, or when together they're deeper than the band
    const twoFit = fits(first, R.label + 12, a0, a1, bumped) && fits(second, R.label - 12, a0, a1, bumped) && bumped * 1.8 <= R.outer - R.inner - 6
    const size2 = twoFit ? bumped : bumped - TRIM
    const gap = size2 * 0.55
    const low = isLow((a0 + a1) / 2)
    const rFirst = low ? R.label - gap : R.label + gap
    const rSecond = low ? R.label + gap : R.label - gap
    return { lines: [{ text: first, d: textArcFor(rFirst, a0, a1, first, size2) }, { text: second, d: textArcFor(rSecond, a0, a1, second, size2) }], size: size2 }
  }

  // the eras: each cut where her stages change, and painted in the colour of her stage then
  const lifeStages = $derived(stages.filter((s) => !s.gap))
  const stageAt = (year) => lifeStages.find((s) => year >= s.y0 && year < s.y1) ?? lifeStages[lifeStages.length - 1]
  const eraPieces = $derived(
    eras.flatMap((e) => {
      const cuts = [e.from, ...lifeStages.map((s) => s.y0).filter((y) => y > e.from && y < e.to), e.to]
      return cuts.slice(0, -1).map((y, i) => ({ colour: stageAt(y).colour, d: sector(R.eraInner, R.eraOuter, angleOf(y), angleOf(cuts[i + 1])) }))
    }),
  )
  const eraLabels = $derived(
    eras.map((e) => {
      const a0 = angleOf(e.from)
      const a1 = angleOf(e.to)
      const size = settle(e.name, R.eraLabel, a0, a1, Math.min(29, fitFont(e.name, arcLength(R.eraLabel, a0, a1), 29)) + BUMP) /* ✚ 17 Dec: was 19, then BUMP more, less TRIM if it overhangs */
      return { ...e, d: textArcFor(R.eraLabel, a0, a1, e.name, size), size, dark: DARK.has(stageAt((e.from + e.to) / 2).colour) }
    }),
  )

  const decades = [1770, 1780, 1790, 1800, 1810, 1820, 1830, 1840, 1850].map((y) => ({ y, a: angleOf(y) }))
  // the decades' line: from 1764 clockwise the long way round to 1851 (large-arc flag 1, sweep 1)
  const [sx0, sy0] = point(START_ANGLE, R.scale)
  const [sx1, sy1] = point(END_ANGLE, R.scale)
  const scaleArc = `M${sx0} ${sy0} A${R.scale} ${R.scale} 0 1 1 ${sx1} ${sy1}`

  // a label that runs along a radius, turned so it is never upside down
  const radial = (a) => (a > 180 ? { rotate: a + 90, anchor: 'start' } : { rotate: a - 90, anchor: 'end' })

  // ✚ ADDED (17 Dec): her marks' labels, 10 bigger (25). A long one is kept short of the middle, where her
  //   grave's name sits, so it grows less (never below the old 15); two close in time are spread apart
  const MARK = 25
  const marksLaid = $derived.by(() => {
    const out = marks
      .map((m) => {
        const label = m.short ?? m.text
        const a = angleOf(m.y)
        // a mark's slot runs from its place inward to the middle, where her grave's name sits
        const size = label.length * LETTER * (MARK + BUMP) <= R.markText - 120 ? MARK + BUMP : MARK + BUMP - TRIM
        return { ...m, label, a, ta: a, size }
      })
      .sort((p, q) => p.a - q.a)
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 1; i < out.length; i++) {
        const need = ((((out[i].size + out[i - 1].size) / 2) * 1.25) / R.markText) * (180 / Math.PI)
        const gap = out[i].ta - out[i - 1].ta
        if (gap < need) {
          out[i - 1].ta -= (need - gap) / 2
          out[i].ta += (need - gap) / 2
        }
      }
    }
    return out
  })

  const V = $derived(viewOf(arm)) // ✚ ADDED (16 Dec · addendum): 720 with the arm, 640 without

  const isDim = (id) => (current ? id !== current : lit ? !lit.includes(id) : false)

  // ✚ ADDED (16 Dec · addendum): the outer arm's pieces, ready to draw
  //    A paper in her lifetime takes the colour of her stage that year (the painted, Revolutionary
  //    palette); a paper after her death takes "wash", the colour of S0, before her. SX and SA keep theirs.
  // ✚ ADDED (17 Dec, 3:55): an arm paper's name, less TRIM if it overhangs its piece
  const armLabel = (text, p, bumped) => {
    const size = settle(text, ARM.label, p.a0, p.a1, bumped)
    return { text, d: textArcFor(ARM.label, p.a0, p.a1, text, size), size }
  }
  const armPieces = $derived(
    arm
      ? arm.pieces.map((p) => {
          const colour = p.kind === 'stage' ? p.stage.colour : (p.section.colour ?? (p.onScale && p.section.year <= LAST_YEAR ? stageAt(p.section.year).colour : 'wash'))
          const name = p.kind === 'stage' ? (armLabels[p.id] ?? p.stage.ringLabel[0]) : (p.section.short ?? p.section.title)
          const room = arcLength(ARM.label, p.a0, p.a1)
          const size = fitFont(name, room, 26) // ✚ 17 Dec: was 16
          // too narrow for its name? then just its number; the full name shows on hover
          const text = size >= 10 ? name : (p.section?.n ?? p.id)
          return {
            ...p,
            colour,
            dark: DARK.has(colour),
            d: sector(ARM.inner, ARM.outer, p.a0, p.a1),
            label: armLabel(text, p, (size >= 10 ? size : Math.min(24, fitFont(String(text), room, 24))) + BUMP),
            year: p.onScale ? { text: String(p.section.year), d: textArc(ARM.year + 8, p.a0 - 9, p.a0 + 9) } : null,
            title: p.kind === 'stage' ? `${p.stage.id} · ${p.stage.name}` : `${p.section.date ?? p.section.year} · ${p.section.title}`,
          }
        })
      : [],
  )
  // the spindle: a short stem out of S5, then a thread along the arm to its first paper
  const spindle = $derived.by(() => {
    if (!arm) return null
    const [x0, y0] = point(arm.start, R.outer + 2)
    const [x1, y1] = point(arm.start, ARM.inner)
    const [x2, y2] = point(arm.start, ARM.label)
    const [x3, y3] = point(arm.leadTo, ARM.label)
    const lead = arm.leadTo - arm.start > 0.5 ? `M${x2} ${y2} A${ARM.label} ${ARM.label} 0 ${arm.leadTo - arm.start > 180 ? 1 : 0} 1 ${x3} ${y3}` : null
    return { x0, y0, x1, y1, lead }
  })


</script>

<!-- STEP 9 · RINGC2 · draw the ring -->
<!--    One SVG, 1280 units wide with (0, 0) in the middle. Each segment is a <path> you can click. -->
<!--    <textPath> bends a stage's name along the invisible arc we made for it. -->
<!-- ✚ CHANGED (16 Dec · addendum): with the arm the drawing is 1440 units wide (V = 720), to make room for it -->
<svg class="ring" viewBox="{-V} {-V} {V * 2} {V * 2}" role="group" aria-label="Her life as a ring: click a stage to open it">
  <g transform="rotate({turn})">
  <defs>
    {#each segments as s}
      {#each s.layout.lines as line, i}<path id="ring-{s.id}-{i}" d={line.d} />{/each}
    {/each}
    {#each eraLabels as e, i}<path id="era-{i}" d={e.d} />{/each}
    {#each armPieces as p}<path id="arm-{p.id}" d={p.label.d} />{#if p.year}<path id="arm-year-{p.id}" d={p.year.d} />{/if}{/each}
  </defs>

  <!-- the country, inside -->
  <g class="eras">
    {#each eraPieces as p}<path d={p.d} fill="var(--ring-{p.colour})" opacity="0.55" />{/each}
    {#each eraLabels as e, i}
      <text class="era" class:dark={e.dark} font-size={e.size}><textPath href="#era-{i}" startOffset="50%">{e.name}</textPath></text>
    {/each}
  </g>

  <!-- the decades, on one thin line -->
  <path class="scale" d={scaleArc} />
  {#each decades as t}
    {@const [x0, y0] = point(t.a, R.scale - 6)}
    {@const [x1, y1] = point(t.a, R.scale + 6)}
    {@const [tx, ty] = point(t.a, R.scale - 20)}
    <line class="tick" x1={x0} y1={y0} x2={x1} y2={y1} />
    <text class="decade" x={tx} y={ty} transform="rotate({t.a > 90 && t.a < 270 ? t.a + 180 : t.a} {tx} {ty})">{t.y}</text>
  {/each}

  <!-- the pension acts: small ticks just outside the scale -->
  {#each acts as act}
    {@const a = angleOf(act.y)}
    {@const [x0, y0] = point(a, R.scale + 6)}
    {@const [x1, y1] = point(a, R.inner - 4)}
    <line class="act" x1={x0} y1={y0} x2={x1} y2={y1}><title>{act.text}</title></line>
  {/each}

  <!-- her marks: born, father dies … her X -->
  {#each marksLaid as m}
    {@const [x0, y0] = point(m.a, R.eraInner)}
    {@const [x1, y1] = point(m.a, R.eraInner - 14)}
    {@const [tx, ty] = point(m.ta, R.markText)}
    {@const r = radial(m.ta)}
    <line class="markline" class:her={m.her} x1={x0} y1={y0} x2={x1} y2={y1} />
    <text class="marktext" class:her={m.her} x={tx} y={ty} text-anchor={r.anchor} dominant-baseline="middle" transform="rotate({r.rotate} {tx} {ty})" style:font-size="{m.size}px"><title>{m.text}</title>{m.label}</text>
  {/each}

  <!-- her life, outside: one segment a stage -->
  {#each segments as s}
    <g
      class="segment"
      class:dim={isDim(s.id)}
      class:current={current === s.id}
      role="button"
      tabindex="0"
      aria-label="{s.id} · {s.name} · {s.years}"
      onclick={() => onpick(s.id)}
      onkeydown={(e) => e.key === 'Enter' && onpick(s.id)}
      onpointerenter={() => (hovered = s.id)}
      onpointerleave={() => (hovered = null)}
    >
      <path d={s.d} fill="var(--ring-{s.colour})" />
      {#if labels}
        {#each s.layout.lines as line, i}
          <!-- ✚ dark theme (8 Dec) · the ring -->
          <text class="name" class:dark={s.dark && !s.layout.outside} class:outside={s.layout.outside} font-size={line.text === 'X' ? 44 : s.layout.size}><textPath href="#ring-{s.id}-{i}" startOffset="50%">{line.text}</textPath></text>
        {/each}
      {/if}
      <title>{s.id} · {s.name} · {s.years}</title>
    </g>
  {/each}

  <!-- ✚ ADDED (8 Dec): the outline of the stage you point at (and of the current stage), drawn
       after every segment, so the segments beside it can't paint over its edges -->
  {#each segments.filter((s) => s.id === hovered || s.id === current) as s (s.id)}
    <path class="outline" class:current={s.id === current} d={s.d} />
  {/each}

  <!-- ✚ ADDED (16 Dec · addendum): the outer arm. The spindle leaves S5; each piece is one paper. -->
  {#if arm}
    <g class="arm">
      <circle class="knot" cx={spindle.x0} cy={spindle.y0} r="5" />
      <line class="spindle" x1={spindle.x0} y1={spindle.y0} x2={spindle.x1} y2={spindle.y1} />
      {#if spindle.lead}<path class="spindle" d={spindle.lead} />{/if}
      {#each armPieces as p (p.id)}
        <g
          class="segment piece"
          class:dim={isDim(p.id)}
          class:current={current === p.id}
          role="button"
          tabindex="0"
          aria-label={p.title}
          onclick={() => onpick(p.id)}
          onkeydown={(e) => e.key === 'Enter' && onpick(p.id)}
          onpointerenter={() => (hovered = p.id)}
          onpointerleave={() => (hovered = null)}
        >
          <path d={p.d} fill="var(--ring-{p.colour})" />
          {#if labels}
            <text class="name" class:dark={p.dark} font-size={p.label.size}><textPath href="#arm-{p.id}" startOffset="50%">{p.label.text}</textPath></text>
          {/if}
          <title>{p.title}</title>
        </g>
        {#if p.year && labels}
          <text class="armyear"><textPath href="#arm-year-{p.id}" startOffset="50%">{p.year.text}</textPath></text>
        {/if}
        {#if p.section?.reach}
          <!-- a paper that was cited later: a needle points out of the arm -->
          {@const mid = (p.a0 + p.a1) / 2}
          {@const [nx0, ny0] = point(mid, ARM.outer)}
          {@const [nx1, ny1] = point(mid, ARM.reach)}
          <line class="needle" x1={nx0} y1={ny0} x2={nx1} y2={ny1}><title>{p.section.reach.text}</title></line>
          <circle class="needletip" cx={nx1} cy={ny1} r="5"><title>{p.section.reach.text}</title></circle>
        {/if}
      {/each}
      {#each armPieces.filter((p) => p.id === hovered || p.id === current) as p (p.id)}
        <path class="outline" class:current={p.id === current} d={p.d} />
      {/each}
    </g>
  {/if}

  <!-- the middle: her X on a lemon square -->
  {#if centre}
    <rect class="centre" x="-62" y="-62" width="124" height="124" />
    <image href={centre} x="-54" y="-36" width="108" height="72" />
  {/if}
  </g>
</svg>


<style>
  /* ✏️ STEP 9 · RINGC3 · the ring's look */
  /*    Segments, names, eras and marks: fonts, strokes, and the faded look of the other stages. */
  .ring {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    font-family: var(--display);
  }
  .segment {
    cursor: pointer;
    transition: opacity 0.3s;
    outline: none;
  }
  .segment path {
    stroke: var(--paper);
    stroke-width: 3;
    transition: transform 0.25s;
  }
  .segment:hover path,
  .segment:focus-visible path {
    stroke: var(--ink);
  }
  /* ✚ dark theme (8 Dec) · the ring */
  .segment.dim {
    opacity: 0.28;
  }
  .segment.dim .name {
    fill: var(--ink); /* a faded band goes dark, so its name turns light */
  }
  .segment.current path {
    stroke: var(--ink);
    stroke-width: 4;
  }
  /* ✚ ADDED (8 Dec): the outline on top (see the markup); it lets the pointer through */
  .outline {
    fill: none;
    stroke: var(--ink);
    stroke-width: 3;
    pointer-events: none;
  }
  .outline.current {
    stroke-width: 4;
  }
  /* ✚ dark theme (8 Dec) · the ring */
  .name {
    font-weight: 800;
    fill: var(--on-light);
    text-anchor: middle;
    dominant-baseline: middle;
    letter-spacing: 0.02em;
    pointer-events: none;
  }
  /* ✚ dark theme (8 Dec) · the ring */
  .name.dark {
    fill: var(--on-dark);
  }
  .name.outside {
    fill: var(--ink); /* written on the background, outside the ring */
  }
  .era {
    font-family: var(--serif);
    /* ✚ dark theme (8 Dec) · the ring */
    font-style: italic;
    fill: var(--ink);
    text-anchor: middle;
    dominant-baseline: middle;
    /* the eras are see-through over the wall, so their names are dark, with an edge of wall to stand out (✚ light theme (16 Dec) · Newtown Tobacconist) */
    paint-order: stroke;
    stroke: color-mix(in srgb, var(--paper) 80%, transparent);
    stroke-width: 3px;
    stroke-linejoin: round;
  }
  .scale {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .tick {
    stroke: var(--ink);
    stroke-width: 1.6;
  }
  .decade {
    font-size: 37px; /* ✚ 17 Dec: was 15, then 25 */
    font-weight: 700;
    fill: var(--ink);
    text-anchor: middle;
    dominant-baseline: middle;
  }
  .act {
    stroke: var(--ink-3);
    stroke-width: 1.2;
    stroke-dasharray: 3 3;
  }
  .markline {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .marktext {
    font-family: var(--serif);
    font-size: 37px; /* ✚ 17 Dec: was 15, then 25 */
    fill: var(--ink-2);
  }
  .markline.her {
    stroke: var(--look);
    stroke-width: 7;
  }
  .marktext.her {
    fill: var(--ink);
    font-weight: 700;
  }
  .centre {
    fill: var(--look);
  }
  /* ✚ ADDED (16 Dec · addendum): the arm */
  .spindle {
    fill: none;
    stroke: var(--ink);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .knot {
    fill: var(--ink);
  }
  .armyear {
    font-family: var(--serif);
    font-size: 35px; /* ✚ 17 Dec: was 13, then 23 */
    fill: var(--ink-2);
    text-anchor: middle;
    dominant-baseline: middle;
  }
  .needle {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .needletip {
    fill: var(--look);
    stroke: var(--ink);
    stroke-width: 1.5;
  }

</style>
