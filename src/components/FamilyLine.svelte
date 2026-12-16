<!--
  ✚ ADDED (8 Dec) · FamilyLine.svelte — the middle of the ring: a live satellite map of her grave,
  cut into a circle, and on top of it the line from her (her X, on the grave) to where the trees
  stop: Joe Davis, formerly Lugrain. From him a thread runs out to "After her" on the ring (SX),
  the part of the ring where his story is told.
  It lies over the ring (RingScreen puts it inside .ringbox) and uses the ring's own units:
  the ring is drawn 1280 units wide with (0, 0) in the middle, so a point in units becomes a
  percentage of the box with pct() below.
-->
<script>
  import Mark from './Mark.svelte'
  import { R, GAP, ARM, viewOf, point, sector, arcOf } from '../lib/ring.js'

  // layer: 'map' is drawn under the ring (so the ring's marks show on top of it), 'names' over it,
  // and 'list' is the same names as a plain list, for a phone (hidden on bigger screens)
  // ✚ CHANGED (16 Dec · addendum): `arm` and `stages` let the thread find "After her" (SX) on the outer arm
  let { line, herX, layer = 'names', arm = null, stages = [] } = $props()

  const STEP = 52 // units between one generation and the next, out from the centre
  const V = $derived(viewOf(arm)) // ✚ ADDED (16 Dec · addendum): the ring's half-width, 720 with the arm
  const pct = (units) => `${((units + V) / (V * 2)) * 100}%` // ✚ CHANGED (16 Dec): V, was 640

  // "After her" (SX): on the arm when there is one, else in the gap at the top as before
  const sx = $derived(stages.find((s) => s.id === 'SX'))
  const ends = $derived(arm && sx ? arcOf(sx, arm) : GAP.SX)
  const band = $derived(arm && sx ? [ARM.inner, ARM.outer] : [R.inner, R.outer])
  // ✚ CHANGED (17 Dec): with the arm, the line runs straight from the centre towards "After her"
  //   (north-west, the middle of SX); without it, it leans 10° to the right as before
  const toward = $derived(arm && sx ? (ends[0] + ends[1]) / 2 : 10)

  // ✚ CHANGED (17 Dec): with the arm, the last person (Joe Davis) sits midway between where he was
  //   (280 units out) and the inside edge of "After her", and the others share the line evenly
  const step = $derived(arm && sx && line.people.length > 1 ? (280 + band[0]) / 2 / (line.people.length - 1) : STEP)

  // each person's place: her at the centre (the grave), each generation one step further out
  const people = $derived(
    line.people.map((p, i) => {
      const [x, y] = point(toward, step * i)
      return { ...p, x, y, side: i === 0 ? 'below' : i % 2 ? 'right' : 'left' } // names alternate sides so they never touch
    }),
  )
  const end = $derived(people.at(-1)) // the last person: where the trees stop
  // ✚ ADDED (17 Dec): how far a name sits from the line; a slanting line needs more room, so the
  //   line clears the corners of the names
  const gapX = $derived(arm && sx ? 32 : 18)

  // the thread from the last person to "After her": straight on along the line with the arm,
  // a small curve up into the gap without it
  const target = $derived(point((ends[0] + ends[1]) / 2, band[0]))
  const thread = $derived(
    arm && sx ? `M${end.x} ${end.y} L${target[0]} ${target[1]}` : `M${end.x} ${end.y} Q ${end.x + 6} ${end.y - 85} ${target[0]} ${target[1]}`,
  )
  const afterOutline = $derived(sector(band[0] - 3, band[1] + 3, ends[0], ends[1]))
</script>

{#if layer === 'list'}
<ol class="list-layer" aria-label={line.head}>
  {#each people as p}
    <li class="tag" class:her={p.her} class:end={p.end}>
      <b>{p.name}{#if p.mark}<Mark letters={[p.mark]} note={p.note} />{/if}</b>
      <small>{p.years}</small>
    </li>
  {/each}
</ol>
{:else if layer === 'map'}
<div class="familyline">
  <!-- the map: a live Google satellite view, centred on the grave (drag it, zoom it) -->
  <div class="map" style:--d={pct(R.eraInner * 2 - V)}>
    <iframe src={line.map} title="Satellite view of {line.grave.name}, {line.grave.dms}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    <div class="vignette"></div>
  </div>
  <p class="credit" style:top={pct(R.eraInner - 46)}>{line.mapCredit}</p>
</div>
{:else}
<div class="familyline names-layer" style:z-index="2" aria-label={line.head}>
  <!-- the line and the thread, drawn in the ring's units -->
  <svg class="lines" viewBox="{-V} {-V} {V * 2} {V * 2}" aria-hidden="true">
    <path class="after" d={afterOutline} />
    <path class="thread" d={thread} />
    <line class="stem" x1="0" y1="0" x2={end.x} y2={end.y} />
    {#each people as p}
      {#if p.y !== 0}<circle class="node" class:end={p.end} cx={p.x} cy={p.y} r={p.end ? 8 : 6} />{/if}
    {/each}
  </svg>

  <!-- her X, on the grave -->
  <div class="x" style:--x="url({herX})" role="img" aria-label="Her X, on her grave"></div>

  <!-- the names: small tags, alternating left and right of the line -->
  <ol class="names">
    {#each people as p}
      <li class="tag {p.side}" class:her={p.her} class:end={p.end} style:left={pct(p.x + (p.side === 'right' ? gapX : p.side === 'left' ? -gapX : 0))} style:top={pct(p.side === 'below' ? 46 : p.y)}>
        <b>{p.name}{#if p.mark}<Mark letters={[p.mark]} note={p.note} />{/if}</b>
        <small>{p.years}</small>
      </li>
    {/each}
  </ol>

</div>
{/if}

<style>
  .familyline {
    position: absolute;
    inset: 0;
    pointer-events: none; /* clicks go through to the ring and the map, except where said below */
  }
  /* the map: a square iframe, cut to a circle the size of the inside of the eras band */
  .map {
    position: absolute;
    left: 50%;
    top: 50%;
    width: var(--d);
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    overflow: hidden;
    pointer-events: auto; /* the map can be dragged and zoomed */
    box-shadow: 0 0 0 1px var(--line);
  }
  .map iframe {
    width: 100%;
    height: 100%;
    border: 0;
    filter: saturate(0.55) brightness(0.72) sepia(0.18); /* the satellite's greens, at night */
  }
  /* darkens the map towards its edge, so the ring's marks and the names stay readable on it */
  .vignette {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: radial-gradient(circle, transparent 38%, color-mix(in srgb, var(--paper) 55%, transparent) 72%, var(--paper) 100%);
    pointer-events: none;
  }
  .lines {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    filter: drop-shadow(0 0 3px var(--paper)); /* ✚ light theme (16 Dec) · Newtown Tobacconist: an edge of wall round the lines */
  }
  .stem,
  .thread {
    fill: none;
    stroke: var(--ink);
    stroke-width: 2.5;
  }
  .thread {
    stroke-dasharray: 2 7;
    stroke-linecap: round;
  }
  .node {
    fill: var(--paper);
    stroke: var(--ink);
    stroke-width: 2.5;
  }
  .node.end {
    fill: var(--look);
  }
  /* "After her" on the ring, outlined: his end of the line runs to it */
  .after {
    fill: none;
    stroke: var(--look);
    stroke-width: 3;
    filter: drop-shadow(0 0 6px var(--look));
  }
  /* her X: her picture used as a stencil over her red, glowing */
  .x {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 8%;
    aspect-ratio: 452 / 296;
    transform: translate(-50%, -50%);
    background: var(--her);
    -webkit-mask: var(--x) center / contain no-repeat;
    mask: var(--x) center / contain no-repeat;
    filter: drop-shadow(0 0 6px rgba(205, 126, 126, 0.85));
  }
  .names {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .tag {
    position: absolute;
    max-width: 11.5%;
    display: flex;
    flex-direction: column;
    padding: 2px 6px 3px;
    background: color-mix(in srgb, var(--paper) 84%, transparent);
    box-shadow: 0 0 0 1px var(--line);
    font-size: var(--t-chip);
    line-height: 1.15;
    color: var(--ink);
    pointer-events: auto; /* the marks' notes show on hover */
  }
  .tag.right {
    transform: translate(0, -50%);
  }
  .tag.left {
    transform: translate(-100%, -50%);
    text-align: right;
  }
  .tag.below {
    transform: translate(-50%, 0);
    max-width: 16%;
    text-align: center;
  }
  .tag b {
    font-weight: 600;
  }
  .tag small {
    font-size: 0.86em;
    font-style: italic;
    color: var(--ink-3);
  }
  .tag.her b {
    color: var(--her);
  }
  .tag.end {
    box-shadow: 0 0 0 1px var(--look);
  }
  .tag.end small {
    color: var(--look-ink); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  /* on a phone the ring is too small for the names: RingScreen shows them as a list under the
     ring instead (layer="list"); the line and her X stay on the ring */
  .list-layer {
    display: none;
  }
  @media (max-width: 760px) {
    .names-layer .names {
      display: none;
    }
    .list-layer {
      display: flex;
      flex-direction: column-reverse; /* Susannah at the bottom, like the line on the ring */
      gap: 6px;
      margin: 0 0 12px;
      padding: 0 0 0 14px;
      list-style: none;
      border-left: 2px solid var(--ink-3);
    }
    .list-layer .tag {
      position: static;
      max-width: none;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0 8px;
    }
  }
  .credit {
    position: absolute;
    left: 50%;
    transform: translate(-50%, 0);
    margin: 0;
    font-size: var(--t-chip);
    color: var(--ink-3);
    white-space: nowrap;
  }
</style>
