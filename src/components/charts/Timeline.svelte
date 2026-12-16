<!--
  Timeline.svelte — every chart in the story that runs along the years, from one component:
  · rows: bars from one date to another (his war segment by segment; home, war, gone)
  · points: dots on the line (her children), or dots stacked into a histogram (stack: true)
  · markers: an upright line at a date ("1813: she left")
  · events: labelled ticks along a row (what happened inside her seventy years)
  · ages: her age under the axis · span: a bracket from one date to another
  The layout runs top to bottom; `y` keeps track of how far down we've drawn.
-->
<script>
  // ✏️ STEP 21 · TL1 · the scale, and where each part goes
  //    Dates can come as "1782-05-15" or 1782.37; toYear() turns both into a number for the scale.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'
  import { linear } from '../../lib/scales.js'
  import { toYear } from '../../lib/dates.js'

  let { from, to, ticks = [], w = 560, axis = true, rows = [], points = [], markers = [], events = [], ages = null, span = null, legend = [], below = '', end = '', stack = false, aria = '' } = $props()
  const { toggleFocus } = getContext('herMark')

  const LEFT = 8
  const RIGHT = $derived(end ? 120 : 14)
  const x = $derived(linear([from, to], [LEFT, w - RIGHT]))

  // rows: those with a `lane` share a line (home | war | gone); the rest get one line each
  const lanes = $derived(rows.map((r, i) => r.lane ?? i))
  const laneCount = $derived(rows.length ? Math.max(...lanes) + 1 : 0)
  const hasLaneLabels = $derived(rows.some((r) => r.lane !== undefined))
  const tall = $derived(rows.some((r) => r.glyph)) // rows with a sign: name above the bar, dates below
  const ROW = $derived(tall ? 48 : 22)

  // stacked points: count how many fall in each year, and give each its height in the stack
  const DOT = 9
  const stacked = $derived.by(() => {
    const seen = {}
    return points.map((p) => {
      const year = Math.floor(toYear(p.at))
      seen[year] = (seen[year] ?? 0) + 1
      return { ...p, year, level: seen[year] - 1 }
    })
  })
  const stackHeight = $derived(stack && points.length ? (Math.max(...stacked.map((p) => p.level)) + 1) * DOT + 6 : 0)

  // the vertical positions, top to bottom
  const top = $derived(8 + (hasLaneLabels ? 16 : 0) + (span ? 22 : 0) + (markers.length ? 16 : 0))
  const rowsBottom = $derived(top + laneCount * ROW)
  const pointsTop = $derived(rowsBottom + (points.length && !stack ? 22 : 0))
  const baseline = $derived(stack ? rowsBottom + stackHeight : pointsTop + (points.length ? 22 : 0)) // the axis
  const eventsBottom = $derived(baseline + (events.length ? 3 * 16 + 8 : 0))
  const agesY = $derived(eventsBottom + (axis && ticks.length ? 30 : 10))
  const ageItems = $derived(ages ? (ages.fromPoints ? points.filter((p) => p.sub).map((p) => ({ at: p.at, label: p.sub })) : ages.items) : [])
  const height = $derived(agesY + (ages ? (ages.label ? 44 : 30) : 0) + (legend.length ? 22 : 0))
  // ✏️ end of TL1
</script>

<!-- ✏️ STEP 21 · TLM1 · draw it, part by part -->
<!--    Grid and axis, then each part: span, markers, rows, points, events, ages, legend. -->
<!--    ⬇ paste here ⬇ -->
<figure class="timeline">
  <svg width={w} {height} viewBox="0 0 {w} {height}" role="img" aria-label={aria}>
    <!-- the grid and the axis -->
    {#each ticks as t}<line class="grid" x1={x(t)} x2={x(t)} y1={top - 4} y2={baseline} />{/each}
    {#if axis !== false}<line class="axis" x1={LEFT} x2={w - RIGHT} y1={baseline} y2={baseline} />{/if}
    {#if axis !== false}{#each ticks as t}<text class="year" x={x(t)} y={eventsBottom + 16}>{t}</text>{/each}{/if}

    <!-- a bracket over the top -->
    {#if span}
      <path class="span" d="M{x(span.from)} 20 V12 H{x(span.to)} V20" />
      <text class="small" x={x(span.from)} y="8">{span.startLabel}</text>
      <text class="small" x={x(span.to)} y="8" text-anchor="end">{span.endLabel}</text>
    {/if}

    <!-- markers: an upright line and its label -->
    {#each markers as m}
      <g class:her={m.her}>
        <line class="marker" x1={x(m.at)} x2={x(m.at)} y1={top - 10} y2={baseline} />
        <text class="small" x={x(m.at) + 4} y={top - 4}>{m.label}</text>
      </g>
    {/each}

    <!-- rows: bars from one date to another -->
    {#each rows as r, i}
      {@const a = x(toYear(r.from))}
      {@const b = x(toYear(r.to))}
      {@const y = top + lanes[i] * ROW + (tall ? 22 : 0)}
      <g class="row tone-{r.tone ?? 'ink'}">
        {#if r.title}<title>{r.title}</title>{/if}
        {#if r.kind === 'line'}
          <line class="gone" x1={a} x2={b} y1={y + 6} y2={y + 6} />
        {:else}
          <rect x={a} y={y} width={Math.max(4, b - a)} height={tall ? 8 : 12} />
        {/if}
        {#if tall}
          <foreignObject x={LEFT} y={y - 22} width="20" height="20"><Glyph name={r.glyph} size={16} /></foreignObject>
          <text x={LEFT + 22} y={y - 8}>{r.label}</text>
        {:else if hasLaneLabels}
          <text x={a + 3} y={y - 5}>{r.label}</text>
        {:else if r.label}
          {@const fits = b + 8 + r.label.length * 6.4 < w}
          <text x={fits ? b + 6 : a - 6} y={y + 10} text-anchor={fits ? 'start' : 'end'}>{r.label}</text>
        {/if}
        {#if r.startLabel}<text class="small" x={a} y={y + 22}>{r.startLabel}</text>{/if}
        {#if r.endLabel}<text class="small" x={b} y={y + 22} text-anchor="end">{r.endLabel}</text>{/if}
      </g>
    {/each}

    <!-- points: on a line with names above, or stacked into a histogram -->
    {#if stack}
      {#each stacked as p}
        {@const cx = x(p.year + 0.5)}
        {@const cy = baseline - 6 - p.level * DOT}
        <g class="dot tone-{p.tone ?? 'ink'}" class:her={p.hers}>
          <title>{p.title}</title>
          {#if p.shape === 'square'}<rect x={cx - 3.5} y={cy - 3.5} width="7" height="7" />{:else}<circle {cx} {cy} r="3.6" />{/if}
        </g>
      {/each}
    {:else}
      {#each points as p, i}
        {@const cx = x(toYear(p.at))}
        <g class="dot" class:hollow={p.dated === false}>
          <title>{p.title}</title>
          <line class="stem" x1={cx} x2={cx} y1={pointsTop + 4} y2={baseline} />
          <circle {cx} cy={pointsTop + 4} r="5" />
          <text class="name" x={cx} y={pointsTop - 6 - (i % 2) * 12}>{p.label}</text>
        </g>
      {/each}
    {/if}

    <!-- events: ticks under the row, labels on three staggered lines so they don’t collide -->
    {#each events as e, i}
      {@const ex = x(toYear(e.at))}
      <g class="event" role="button" tabindex="-1" onclick={() => e.event && toggleFocus('event', e.event)} onkeydown={() => {}}>
        <line x1={ex} x2={ex} y1={baseline - 14} y2={baseline + 6 + (i % 3) * 16} />
        <text class="small" x={ex + 3} y={baseline + 16 + (i % 3) * 16}>{e.label}</text>
      </g>
    {/each}

    {#if end}<text class="end" x={w - RIGHT + 8} y={top + 10}>{end}</text>{/if}

    <!-- her age, under the axis, in her red -->
    {#if ages}
      {#each ageItems as a}
        {@const ax = x(toYear(a.at))}
        <line class="age-tick" x1={ax} x2={ax} y1={agesY - 6} y2={agesY + 2} />
        <text class="age" x={ax} y={agesY + 16}>{a.label}</text>
      {/each}
      {#if ages.label}<text class="small her-label" x={LEFT} y={agesY + 32}>{ages.label}</text>{/if}
    {/if}

    {#if legend.length}
      <g class="legend" transform="translate({LEFT}, {height - 6})">
        {#each legend as [kind, label], i}
          <g transform="translate({i * 104}, 0)" class="tone-{kind}" class:her={kind === 'her'}>
            {#if kind === 'square'}<rect x="0" y="-8" width="7" height="7" />{:else if kind === 'hollow'}<circle class="hollow-c" cx="4" cy="-4" r="3.6" />{:else}<circle cx="4" cy="-4" r="3.6" />{/if}
            <text class="small" x="12" y="0">{label}</text>
          </g>
        {/each}
      </g>
    {/if}
  </svg>
  {#if below}<figcaption>{below}</figcaption>{/if}
</figure>
<!-- ✏️ end of TLM1 -->

<style>
  /* ✏️ STEP 21 · TLS1 · the timeline's look */
  /*    Each tone (loss, home, love…) gives its colour to the bars and dots. */
  /*    ⬇ paste here ⬇ */
  figure {
    margin: 0;
    max-width: 100%;
    overflow-x: auto;
  }
  svg {
    display: block;
    overflow: visible;
    font-size: 12px;
  }
  text {
    fill: var(--ink-2);
  }
  .small {
    font-size: 11px;
    fill: var(--ink-3);
  }
  .grid {
    stroke: var(--record);
    stroke-width: 0.5;
    opacity: 0.45;
  }
  .axis {
    stroke: var(--ink);
  }
  .year {
    font-size: 11px;
    text-anchor: middle;
    fill: var(--ink-3);
  }
  .span {
    fill: none;
    stroke: var(--ink);
  }
  .marker {
    stroke: var(--ink);
    stroke-dasharray: 3 2;
  }
  .her .marker {
    stroke: var(--her);
  }
  .her text,
  .her-label {
    fill: var(--her);
  }
  /* the tones: each row and dot takes its feeling's colour */
  .tone-ink rect,
  .tone-ink circle { fill: var(--ink); }
  .tone-loss rect { fill: var(--loss); }
  .tone-home rect { fill: var(--home); }
  .tone-love rect { fill: var(--love); }
  .tone-her rect { fill: var(--her); }
  .tone-record rect { fill: var(--record); }
  .tone-context rect,
  .tone-context circle { fill: var(--context); }
  .dot.her rect,
  .dot.her circle,
  .legend .her circle { fill: var(--her); }
  .gone {
    stroke: var(--ink);
    stroke-dasharray: 2 3;
  }
  .dot circle {
    fill: var(--ink);
  }
  .dot.hollow circle,
  .hollow-c {
    fill: var(--paper-hi);
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .stem {
    stroke: var(--line);
  }
  .name {
    font-size: 11px;
    text-anchor: middle;
    font-style: italic;
  }
  .event {
    cursor: pointer;
  }
  .event line {
    stroke: var(--ink);
  }
  .event:hover text {
    fill: var(--ink);
  }
  .end {
    font-style: italic;
  }
  .age-tick {
    stroke: var(--her);
  }
  .age {
    fill: var(--her);
    text-anchor: middle;
    font-family: var(--display);
    font-weight: 800;
  }
  figcaption {
    margin-top: 4px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  /* ✏️ end of TLS1 */
</style>
