<!--
  StageMap.svelte — the map at the end of every stage: coastline only, no basemap. Each person in
  the stage is a small circle at the place the table puts them (places.json → where), in their
  colour; hers red; a guess is hollow; the dead are dashed. Most of her life fits in one
  fingertip of this sheet, so the South Shore of Boston is drawn again, magnified, in a circle.
  Options per stage (story.json → stage.map): lit (places at full strength), path (someone's route),
  line (two places and the miles between), extent / inset / trail / end (the last map, west to Iowa).
-->
<script>
  // ✏️ STEP 26 · SMAP1 · the sheet, the inset, and where each dot goes
  //    Two projectors: `sheet` for the whole map, `magnify` for the South Shore inside the circle.
  //    A place inside the South Shore's box is drawn in the circle instead of on the sheet.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import { projector, widthFor, polyline, inside, miles } from '../../lib/geo.js'

  let { stage, lit = null, path = null, line = null, extent = null, inset = true, trail = null, end = '' } = $props()
  const { data, ui, toggleFocus } = getContext('herMark')
  const { names: NAMES, coast, longIsland, southShore } = data.places

  const E = $derived(extent ?? { lat0: 41.2, lat1: 44.7, lon0: -74.2, lon1: -70.6 })
  const H = 500 // the drawing's height in its own units; CSS sizes it on screen
  const W = $derived(widthFor(E, H))
  const sheet = $derived(projector(E, W, H))

  // the inset: the South Shore of Boston, magnified in a circle in the sheet's empty north-west
  const SHORE = { lat0: 42.08, lat1: 42.48, lon0: -71.29, lon1: -70.8 }
  const insetRadius = $derived(Math.round(W * 0.22))
  const rows = $derived(data.places.where.filter((r) => r.stage === stage.id))
  const isNear = (r) => inset && inside(SHORE, r.lat, r.lon)
  // where the stage has people in the north-west (Vermont), the circle moves to the south-west
  const southWest = $derived(
    inset && rows.some((r) => inside(E, r.lat, r.lon) && !isNear(r) && Math.hypot(sheet(r.lat, r.lon)[0] - (insetRadius + 8), sheet(r.lat, r.lon)[1] - (insetRadius + 30)) < insetRadius + 20),
  )
  const insetCentre = $derived(southWest ? [insetRadius + 8, H - insetRadius - 30] : [insetRadius + 8, insetRadius + 30])
  const magnify = $derived(projector(SHORE, insetRadius * 2 - 16, insetRadius * 2 - 16))
  const inCircle = (lat, lon) => {
    const [x, y] = magnify(lat, lon)
    return [insetCentre[0] - insetRadius + 8 + x, insetCentre[1] - insetRadius + 8 + y]
  }
  const at = (r) => (isNear(r) ? inCircle(r.lat, r.lon) : sheet(r.lat, r.lon))
  const spot = $derived(sheet(42.25, -70.98)) // where the inset is, on the sheet

  const onMap = $derived(rows.filter((r) => inside(E, r.lat, r.lon)))
  const offMap = $derived(rows.filter((r) => !inside(E, r.lat, r.lon)))

  // one mark per person per point; people at the same point sit side by side
  const places = $derived.by(() => {
    const byPoint = new Map()
    for (const r of onMap) {
      const key = `${r.lat},${r.lon}`
      if (!byPoint.has(key)) byPoint.set(key, { key, names: [], r, dots: [] })
      const p = byPoint.get(key)
      if (!p.names.includes(r.place)) p.names.push(r.place)
      for (const id of r.who.length ? r.who : [null]) {
        if (!p.dots.some((d) => d.id === id && d.r.alive === r.alive)) p.dots.push({ id, r, hollow: r.certainty === 'placeholder', dead: r.alive === 'dead' })
      }
    }
    return [...byPoint.values()].map((p) => {
      const place = [...p.names].sort((a, b) => a.length - b.length)[0] // the shortest name first
      const [label, dx, dy, anchor] = NAMES[place] ?? [place, 9, 4, 'start']
      const others = p.names.filter((n) => n !== place).map((n) => (NAMES[n]?.[0] ?? n).replace(label, '').trim().replace(/\n/g, ' ') || n)
      return { ...p, place, lines: [...label.split('\n'), ...others], dx, dy, anchor, lit: !lit || p.names.some((n) => lit.includes(n)) }
    })
  })
  const colourOf = (id) => (id ? `var(--${data.cast[id]?.feel ?? 'context'})` : 'var(--record)')
  const focused = $derived(ui.focus?.kind === 'person' ? ui.focus.id : null)
  const tip = (d) => `${d.id ? `${data.cast[d.id]?.name ?? d.r.person} · ` : ''}${d.r.role} · ${d.r.place}${d.r.from ? ` · ${d.r.from}${d.r.to && d.r.to !== d.r.from ? '–' + d.r.to : ''}` : ''} · ${d.r.certainty}${d.r.evidence ? ' · ' + d.r.evidence : ''}${d.r.source ? ' · ' + d.r.source : ''}`

  // a person's route through the stage, in the table's order
  const route = $derived.by(() => {
    if (!path) return null
    const points = [...(path.from ?? []), ...onMap.filter((r) => r.who.includes(path.who))].map((r) => ({ near: isNear(r), p: at(r) }))
    const near = points.filter((p) => p.near).map((p, i) => `${i ? 'L' : 'M'}${p.p[0].toFixed(1)} ${p.p[1].toFixed(1)}`).join(' ')
    const far = points.filter((p) => !p.near)
    const [bx, by] = sheet(42.25, -71.0)
    const away = far.length ? [`M${bx.toFixed(1)} ${by.toFixed(1)}`, ...far.map((p) => `L${p.p[0].toFixed(1)} ${p.p[1].toFixed(1)}`)].join(' ') : ''
    return { near, away }
  })
  // two places joined, with the miles between them
  const joined = $derived.by(() => {
    if (!line) return null
    const allRows = data.places.where
    const a = rows.find((r) => r.place === line[0] && r.lat != null) ?? allRows.find((r) => r.place === line[0] && r.lat != null)
    const b = rows.find((r) => r.place === line[1] && r.lat != null)
    if (!a || !b) return null
    const project = isNear(a) === isNear(b) ? at : (r) => sheet(r.lat, r.lon)
    return { a: project(a), b: project(b), miles: miles(a, b) }
  })
  const trailPoints = $derived(trail ? trail.map((t) => ({ ...t, p: sheet(t.lat, t.lon) })) : null)
  const format = (v) => Math.abs(v).toFixed(1).replace(/\.0$/, '')
  const uid = $props.id()
  // ✏️ end of SMAP1
</script>

<!-- ✏️ STEP 26 · SMAPM1 · draw the sheet, the inset, the lines, the dots, the caption -->
<!--    Sheet, coast, the magnified circle, lines and routes, then the dots and the caption. -->
<!--    ⬇ paste here ⬇ -->
<figure class="map">
  <svg viewBox="0 0 {W} {H}" style:aspect-ratio="{W} / {H}" role="group" aria-label="Map of {stage.name}: where everyone was">
    <defs>
      <clipPath id="{uid}-sheet"><rect width={W} height={H} /></clipPath>
      <clipPath id="{uid}-inset"><circle cx={insetCentre[0]} cy={insetCentre[1]} r={insetRadius} /></clipPath>
    </defs>
    <rect class="sheet" width={W} height={H} />
    <g clip-path="url(#{uid}-sheet)">
      <path class="coast" d={polyline(coast, sheet)} />
      <path class="coast" d={polyline(longIsland, sheet)} />
    </g>

    {#if inset}
      {@const dx = spot[0] - insetCentre[0]}
      {@const dy = spot[1] - insetCentre[1]}
      {@const lead = southWest ? [insetCentre[0] + (insetRadius * dx) / Math.hypot(dx, dy), insetCentre[1] + (insetRadius * dy) / Math.hypot(dx, dy)] : [insetCentre[0] + insetRadius * 0.72, insetCentre[1] + insetRadius * 0.7]}
      <circle class="spot" cx={spot[0]} cy={spot[1]} r="9" />
      <line class="lead" x1={spot[0] - 9} y1={spot[1] - 3} x2={lead[0]} y2={lead[1]} />
      <circle class="inset" cx={insetCentre[0]} cy={insetCentre[1]} r={insetRadius} />
      <g clip-path="url(#{uid}-inset)"><path class="coast" d={polyline(southShore, inCircle)} /></g>
      <text class="small" x={insetCentre[0]} y={southWest ? insetCentre[1] - insetRadius - 8 : insetCentre[1] + insetRadius + 16} text-anchor="middle">the South Shore, magnified</text>
      {#if !places.some((p) => isNear(p.r))}<text class="small" x={insetCentre[0]} y={insetCentre[1] + 4} text-anchor="middle">no one here</text>{/if}
    {/if}

    {#if joined}
      <line class="miles" x1={joined.a[0]} y1={joined.a[1]} x2={joined.b[0]} y2={joined.b[1]} />
      <text class="small bold" x={(joined.a[0] + joined.b[0]) / 2 + 6} y={(joined.a[1] + joined.b[1]) / 2 - 6}>{joined.miles.toFixed(0)} mi</text>
    {/if}
    {#if route}
      <path class="route" d={route.near} />
      <path class="route" d={route.away} />
    {/if}
    {#if trailPoints}
      <path class="route" d={trailPoints.map((t, i) => `${i ? 'L' : 'M'}${t.p[0].toFixed(1)} ${t.p[1].toFixed(1)}`).join(' ')} />
      {#each trailPoints as t, i}
        {@const [dx, dy, anchor] = t.at ?? [9, 4, 'start']}
        <circle class="stop" cx={t.p[0]} cy={t.p[1]} r="3.2" />
        <text class="name" x={t.p[0] + dx} y={t.p[1] + dy} text-anchor={anchor}>{t.name}</text>
        {#if end && i === trailPoints.length - 1}<text class="end" x={t.p[0] - 12} y={t.p[1] + 5} text-anchor="end">{end}</text>{/if}
      {/each}
    {/if}

    {#each places as p (p.key)}
      {@const [x, y] = at(p.r)}
      {@const n = p.dots.length}
      {@const tx = p.dx + (p.anchor === 'start' ? ((n - 1) / 2) * 8 : p.anchor === 'end' ? -((n - 1) / 2) * 8 : 0)}
      <g class="place" class:faint={!p.lit} transform="translate({x.toFixed(1)}, {y.toFixed(1)})">
        {#each p.dots as d, i}
          <circle
            class="dot"
            class:her={d.id === 'susannah'}
            class:hollow={d.hollow}
            class:dead={d.dead}
            class:picked={focused && d.id && (d.id === focused || data.cast[focused]?.group?.includes(d.id))}
            cx={(i - (n - 1) / 2) * 8}
            r={d.id === 'susannah' ? 4.6 : 3.6}
            style:--c={colourOf(d.id)}
            role="button"
            tabindex="-1"
            aria-label={tip(d)}
            onclick={() => d.id && toggleFocus('person', d.id)}
            onkeydown={(e) => e.key === 'Enter' && d.id && toggleFocus('person', d.id)}><title>{tip(d)}</title></circle
          >
        {/each}
        <text class="name" x={tx} y={p.dy} text-anchor={p.anchor}>{p.lines[0]}{#each p.lines.slice(1) as more}<tspan x={tx} dy="12">{more}</tspan>{/each}</text>
      </g>
    {/each}
  </svg>
  <figcaption>
    <span class="extent">coastline only · {format(E.lat0)}–{format(E.lat1)} N, {format(E.lon0)}–{format(E.lon1)} W · where_everyone_was.csv, {stage.id}</span>
    {#if offMap.length}
      <span>off the map: {[...new Set(offMap.map((r) => (r.lat == null ? `${r.who.length ? (data.cast[r.who[0]]?.short ?? r.person) : r.role}, no place in any source` : `${r.place} (${r.role})`)))].join(' · ')}</span>
    {/if}
  </figcaption>
</figure>
<!-- ✏️ end of SMAPM1 -->

<style>
  /* ✏️ STEP 26 · SMAPS1 · the map's look */
  /*    The coast in blue; dots in each person's colour; a guess hollow, the dead dashed. */
  /*    ⬇ paste here ⬇ */
  .map {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  svg {
    display: block;
    height: clamp(260px, calc(0.62 * var(--th)), 560px);
    width: auto;
    max-width: 100%;
    overflow: visible;
  }
  .sheet {
    fill: none;
    stroke: var(--line);
  }
  .coast {
    fill: none;
    stroke: var(--record);
    stroke-width: 1.2;
    stroke-linejoin: round;
  }
  .inset {
    fill: var(--paper);
    stroke: var(--record);
  }
  .spot {
    fill: none;
    stroke: var(--record);
    stroke-dasharray: 2 2;
  }
  .lead {
    stroke: var(--record);
    stroke-width: 0.8;
    stroke-dasharray: 2 3;
  }
  .small {
    font-size: 11px;
    fill: var(--record);
  }
  .bold {
    font-weight: 700;
    fill: var(--ink);
  }
  .miles {
    stroke: var(--ink);
    stroke-width: 1.5;
    stroke-dasharray: 5 3;
  }
  .route {
    fill: none;
    stroke: var(--loss);
    stroke-width: 2;
    stroke-dasharray: 5 4;
    stroke-linejoin: round;
  }
  .stop {
    fill: var(--paper);
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .end {
    font-family: var(--display);
    font-weight: 800;
    font-size: 20px;
    fill: var(--ink);
  }
  .place {
    transition: opacity 0.3s;
  }
  .place.faint {
    opacity: 0.38;
  }
  .dot {
    fill: var(--c);
    stroke: var(--ink);
    stroke-width: 0.8;
    cursor: pointer;
  }
  .dot.her {
    fill: var(--her);
    stroke-width: 1.4;
  }
  .dot.hollow {
    fill: var(--paper);
    stroke: var(--c);
    stroke-width: 1.8;
  }
  .dot.dead {
    fill: none;
    stroke: var(--c);
    stroke-width: 1.8;
    stroke-dasharray: 2 1.6;
  }
  .dot.picked {
    stroke: var(--ink);
    stroke-width: 3;
  }
  .name {
    font-size: 11.5px;
    fill: var(--ink);
    paint-order: stroke; /* a paper-coloured halo behind each letter, so names read over lines */
    stroke: var(--paper);
    stroke-width: 3px;
    stroke-linejoin: round;
    pointer-events: none;
  }
  figcaption {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-width: 40em;
    font-size: var(--t-chip);
    line-height: 1.35;
    color: var(--ink-3);
  }
  .extent {
    color: var(--record);
  }
  /* ✏️ end of SMAPS1 */
</style>
