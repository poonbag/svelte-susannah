<!--
  MapChart.svelte — the small maps inside panels, three kinds:
  · (plain): her places in Massachusetts and the arc north to Braintree, Vermont
  · captains: her answer of 1845 — five captains and where she said each lived; one is a guess,
    a dashed ring over the water ("near a place called the Cacheret"), never a point
  · towns: Braintree Hill and the towns of her claim, with the miles between and a scale bar
-->
<script>
  // ✏️ STEP 26 · MAP1 · the projector, the coast, and the distances
  //    projector() fits the map's extent into the box; miles() measures as the crow flies.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'
  import { projector, polyline, miles } from '../../lib/geo.js'

  let { kind = 'plain', extent, w = 340, h = 300, coast = 'coast', points = [], arc = null, legend = [], scaleMiles = 0, aria = '' } = $props()
  const { data } = getContext('herMark')

  const project = $derived(projector(extent, kind === 'towns' ? 110 : w, h, 12)) // towns: a narrow strip, names to the right
  const shore = $derived(coast ? [data.places[coast], coast === 'coast' ? data.places.longIsland : null].filter(Boolean) : [])
  const home = $derived(points.find((p) => p.home))
  // the scale bar: how many pixels make `scaleMiles` miles (a degree of latitude is 69.17 miles)
  const scaleBar = $derived(scaleMiles ? Math.abs(project(44 + scaleMiles / 69.17, -72.7)[1] - project(44, -72.7)[1]) : 0)
  // the arc north: a curve that bows out to the west between its two ends
  const arcPath = $derived.by(() => {
    if (!arc) return ''
    const [[x0, y0], [x1, y1]] = arc.map(([lat, lon]) => project(lat, lon))
    return `M${x0} ${y0} Q${(x0 + x1) / 2 - 60} ${(y0 + y1) / 2} ${x1} ${y1}`
  })
  const uid = $props.id()
  // ✏️ end of MAP1
</script>

<!-- ✏️ STEP 26 · MAPM1 · draw the coast, the arc or rays, and the points -->
<!--    The coastline, then the kind's own drawing: an arc, rays to towns, or the captains. -->
<!--    ⬇ paste here ⬇ -->
<figure class="minimap {kind}">
  <svg width={w} height={h} viewBox="0 0 {w} {h}" role="img" aria-label={aria}>
    <defs><clipPath id="{uid}-clip"><rect width={w} height={h} /></clipPath></defs>
    {#if kind !== 'towns'}<rect class="sheet" width={w} height={h} />{/if}
    <g clip-path="url(#{uid}-clip)">{#each shore as line}<path class="coast" d={polyline(line, project)} />{/each}</g>
    {#if arcPath}<path class="arc" d={arcPath} />{/if}

    {#if kind === 'towns' && home}
      {@const [hx, hy] = project(home.lat, home.lon)}
      {#each points.filter((p) => !p.home) as p}
        {@const [x, y] = project(p.lat, p.lon)}
        <line class="ray" x1={hx} y1={hy} x2={x} y2={y} />
      {/each}
    {/if}

    {#each points as p}
      {@const [x, y] = project(p.lat, p.lon)}
      {@const [dx, dy, anchor] = p.at ?? [9, 4, 'start']}
      <g class="point" class:her={p.hers} transform="translate({x.toFixed(1)}, {y.toFixed(1)})">
        <title>{p.title ?? p.name}</title>
        {#if kind === 'towns'}
          <circle class="backing" r="17" />
          <foreignObject x="-13" y="-13" width="26" height="26"><Glyph name={p.glyph} size={26} /></foreignObject>
          <text class="town" x="24" y="9">{p.name}{#if home && !p.home}<tspan class="mi" dx="10">{Math.round(miles(home, p))} mi</tspan>{/if}</text>
        {:else if kind === 'captains'}
          {#if p.area}<ellipse class="area" rx={w * 0.1} ry={h * 0.07} />{/if}
          {#each p.captains ?? [] as captain, k}
            <circle class="captain" class:guess={p.area} cx={(k - ((p.captains.length - 1) / 2)) * 9} r="4"><title>Capt. {captain}</title></circle>
          {/each}
          {#if p.area}
            <text class="who" y={-h * 0.07 - 6} text-anchor="middle">{p.captains.join(', ')}, {p.name}</text>
          {:else if p.captains?.length > 1}
            <text class="label" x="-18" y="-6" text-anchor="end">{p.name}</text>
            {#each p.captains as captain, k}<text class="who" x="-18" y={8 + k * 14} text-anchor="end">{captain}</text>{/each}
          {:else if p.captains}
            <text class="label" x="9" y="-3">{p.name}</text>
            <text class="who" x="9" y="11">{p.captains[0]}</text>
          {:else}
            <text class="faint" x={dx} y={dy} text-anchor={anchor}>{p.name}</text>
          {/if}
        {:else}
          <circle class="dot" r={p.big ? 5 : 3.5} />
          <text class="label" x={dx} y={dy} text-anchor={anchor}>{p.name}</text>
        {/if}
      </g>
    {/each}

    {#if scaleBar}
      <line class="bar" x1={w - 8 - scaleBar} x2={w - 8} y1={h - 4} y2={h - 4} />
      <text class="mi" x={w - 8} y={h - 12} text-anchor="end">{scaleMiles} miles</text>
    {/if}
  </svg>
  {#if legend.length}
    <p class="key">{#each legend as [k, label]}<span><i class={k}></i>{label}</span>{/each}</p>
  {/if}
</figure>
<!-- ✏️ end of MAPM1 -->

<style>
  /* ✏️ STEP 26 · MAPS1 · the small maps' look */
  /*    The coast in the record's blue; dots, names and the scale bar. */
  /*    ⬇ paste here ⬇ */
  .minimap {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .sheet {
    fill: none;
    stroke: var(--line);
  }
  .coast {
    fill: none;
    stroke: var(--record);
    stroke-width: 1.3;
    stroke-linejoin: round;
  }
  .arc {
    fill: none;
    stroke: var(--her);
    stroke-width: 2;
    stroke-dasharray: 5 4;
  }
  .dot,
  .captain {
    fill: var(--ink);
  }
  .her .dot {
    fill: var(--her);
  }
  .captain.guess {
    fill: var(--paper);
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .area {
    fill: none;
    stroke: var(--ink);
    stroke-dasharray: 3 3;
  }
  text {
    font-size: 11.5px;
    fill: var(--ink);
  }
  .label {
    font-weight: 600;
  }
  .who {
    font-style: italic;
    fill: var(--ink-2);
  }
  .faint {
    font-style: italic;
    fill: var(--ink-3);
  }
  .ray {
    stroke: var(--ink-3);
    stroke-width: 1.5;
    stroke-dasharray: 3 4;
  }
  .backing {
    fill: var(--paper-hi);
  }
  .point.her :global(svg) {
    color: var(--her);
  }
  .town {
    font-size: var(--t-cap);
    font-weight: 600;
  }
  .her .town {
    fill: var(--her);
  }
  .mi {
    font-size: var(--t-chip);
    font-weight: 400;
    font-style: italic;
    fill: var(--ink-2);
  }
  .bar {
    stroke: var(--ink);
    stroke-width: 3;
  }
  .key {
    display: flex;
    gap: 14px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .key span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .key i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--ink);
  }
  .key i.area {
    background: none;
    border: 1.4px dashed var(--ink);
  }
  /* ✏️ end of MAPS1 */
</style>
