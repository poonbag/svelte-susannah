<!--
  Bars.svelte — every bar chart in the story, drawn as SVG with a D3 scale:
  · simple bars, one per row (former widows by state, with a % axis)
  · grouped bars: several series per row, each its own colour (per 1,000 files)
  · word weights: VADER's words, the one positive word dashed (diverging: true)
  · faded bars: a bar per sentence, fainter the more files share it (opacity)
  · counted bars with a line of text under each (the About sheet's 1,110 → 1,036 → 89)
-->
<script>
  // ✏️ STEP 20 · BARS1 · the scale: from the biggest value to the plot's width
  //    x is a D3 scale: x(0) is the left of the plot, x(top) the right. We draw every bar with it.
  //    ⬇ paste here ⬇
  import Essay from '../Essay.svelte'
  import { linear, biggest, percent as asPercent } from '../../lib/scales.js'

  let { rows = [], title = '', max = null, percent = false, labelWidth = 110, rightWidth = 100, w = 420, series = null, diverging = false, unit = '' } = $props()

  const counted = $derived(rows.some((r) => r.text)) // the About sheet's style
  const plotWidth = $derived(w - labelWidth - rightWidth - 12)
  const top = $derived(max ?? biggest(rows.flatMap((r) => (series ? series.map(([key]) => r.values[key]) : [Math.abs(r.value)]))))
  const x = $derived(linear([0, top], [0, plotWidth]))

  // heights: grouped rows hold one thin bar per series
  const BAR = 10
  const rowHeight = $derived(series ? series.length * (BAR + 2) + 10 : diverging ? 26 : unit ? 26 : 15)
  const axis = $derived(percent || !!series) // an axis with ticks under the bars
  const height = $derived(rows.length * rowHeight + (axis ? 30 : 4) + (title ? 18 : 0) + (series ? 22 : 0))
  const ticks = $derived(axis ? x.ticks(4) : [])
  const COLOURS = { scribble: 'var(--ring-scribble)', pencil: 'var(--ink-3)', lemon: 'var(--ring-lemon)' }
  // ✏️ end of BARS1
</script>

<!-- ✏️ STEP 20 · BARSM1 · draw the bars -->
<!--    Two shapes of chart: HTML bars with text under them, or one SVG. -->
<!--    ⬇ paste here ⬇ -->
{#if counted}
  <div class="counted">
    {#each rows as r}
      <div>
        <span class="bar" style:width="{(r.value / top) * 100}%" style:background={COLOURS[r.colour] ?? 'var(--ink)'}></span>
        <Essay paras={r.text} size="cap" />
      </div>
    {/each}
  </div>
{:else}
  <svg class="bars" width={w} {height} viewBox="0 0 {w} {height}" role="img" aria-label={title || 'a bar chart'}>
    {#if series}
      <g class="legend">
        {#each series as [key, label, tone], i}
          <rect x={labelWidth + i * 130} y="2" width="10" height="10" style:fill="var(--{tone})" />
          <text x={labelWidth + i * 130 + 14} y="11">{label}</text>
        {/each}
      </g>
    {/if}
    <g transform="translate({labelWidth + 6}, {series ? 22 : 2})">
      {#each ticks as t}
        <line class="grid" x1={x(t)} x2={x(t)} y1="0" y2={rows.length * rowHeight} />
        <text class="tick" x={x(t)} y={rows.length * rowHeight + 14}>{percent ? asPercent(t) : t}</text>
      {/each}
      {#each rows as r, i}
        {@const y = i * rowHeight}
        <g class:her={r.hers} class:positive={diverging && r.value > 0}>
          <title>{r.title ?? `${r.label}: ${r.right ?? r.value}`}</title>
          {#if labelWidth}<text class="label" x="-6" y={y + (series ? rowHeight / 2 : rowHeight / 2 + 4)}>{r.label}</text>{/if}
          {#if series}
            {#each series as [key, , tone], j}
              <rect x="0" y={y + j * (BAR + 2)} width={Math.max(2, x(r.values[key]))} height={BAR} style:fill="var(--{tone})" />
              <text class="value" x={x(r.values[key]) + 4} y={y + j * (BAR + 2) + 9}>{r.values[key].toFixed(1)}</text>
            {/each}
          {:else}
            <rect class="bar" x="0" y={y + (rowHeight - BAR) / 2 - 1} width={Math.max(3, x(Math.abs(r.value)))} height={diverging || unit ? 12 : BAR} style:opacity={r.opacity ?? 1} />
            {#if r.right}<text class="right" x={unit ? plotWidth + rightWidth : x(Math.abs(r.value)) + 6} y={y + rowHeight / 2 + 4} text-anchor={unit ? 'end' : 'start'}>{r.right}</text>{/if}
          {/if}
        </g>
      {/each}
    </g>
    {#if title}<text class="title" x={labelWidth + 6} y={height - 2}>{title}</text>{/if}
  </svg>
{/if}
<!-- ✏️ end of BARSM1 -->

<style>
  /* ✏️ STEP 20 · BARSS1 · the bars' look */
  /*    Ink bars; hers red; VADER's one happy word dashed. */
  /*    ⬇ paste here ⬇ */
  .bars {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
    font-size: 12px;
  }
  .bar {
    fill: var(--ink);
  }
  .her .bar,
  .her .label {
    fill: var(--her);
  }
  /* VADER's only glad word: a dashed outline instead of ink */
  .positive .bar {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  text {
    fill: var(--ink-2);
  }
  .label {
    text-anchor: end;
    font-style: italic;
  }
  .right,
  .value,
  .tick,
  .title {
    fill: var(--ink-3);
    font-size: 11px;
  }
  .tick {
    text-anchor: middle;
  }
  .grid {
    stroke: var(--line);
  }
  .counted {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .counted .bar {
    display: block;
    height: 14px;
  }
  /* ✏️ end of BARSS1 */
</style>
