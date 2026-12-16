<!--
  Matrix.svelte — who lived under which roof, period by period. Each household is a band across
  the chart; each person is a ribbon that runs through the household they were in at each time.
  The two broken families flow into one house. D3 draws the ribbons' S-bends (curveBumpX).
-->
<script>
  // ✏️ STEP 22 · MX1 · bands, columns, and a ribbon per person
  //    d3's line() turns a list of [x, y] points into an SVG path; .curve(curveBumpX) makes each
  //    step a smooth S instead of a sharp corner.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import { line, curveBumpX } from 'd3'

  let { cols = [], values = [], tones = {}, rows = [], aria = '', w = 520, h = 250 } = $props()
  const { data, toggleFocus } = getContext('herMark')

  const LEFT = 96
  const RIGHT = 70
  const TOP = 14
  const BOTTOM = 30
  const colX = (i) => LEFT + (i / (cols.length - 1)) * (w - LEFT - RIGHT)
  const band = $derived((h - TOP - BOTTOM) / values.length)
  const bandY = (i) => TOP + i * band + band / 2

  // where a person sits in period i: in their house's band, side by side with housemates
  function spot(row, i) {
    const house = row.cells[i].value
    const mates = rows.filter((r) => r.cells[i].value === house)
    const k = mates.indexOf(row)
    return [colX(i), bandY(values.indexOf(house)) + (k - (mates.length - 1) / 2) * 9]
  }
  const ribbon = line().curve(curveBumpX)
  const people = $derived(
    rows.map((row) => {
      const points = row.cells.map((_, i) => spot(row, i))
      return { ...row, d: ribbon(points), end: points.at(-1), colour: `var(--${data.cast[row.id]?.feel ?? 'context'})` }
    }),
  )
  // ✏️ end of MX1
</script>

<!-- ✏️ STEP 22 · MXM1 · draw the bands, the periods and the ribbons -->
<!--    Dashed lines for the houses, upright lines for the periods, a coloured ribbon per person. -->
<!--    ⬇ paste here ⬇ -->
<svg class="matrix" width={w} height={h} viewBox="0 0 {w} {h}" role="img" aria-label={aria}>
  {#each values as house, i}
    <line class="band" x1={LEFT - 8} x2={w - RIGHT + 8} y1={bandY(i)} y2={bandY(i)} />
    <text class="house" x={LEFT - 14} y={bandY(i) + 4} style:fill={tones[house] && tones[house] !== 'none' ? `var(--${tones[house]})` : null}>{house}</text>
  {/each}
  {#each cols as period, i}
    <line class="col" x1={colX(i)} x2={colX(i)} y1={TOP} y2={h - BOTTOM + 4} />
    <text class="period" x={colX(i)} y={h - BOTTOM + 20}>{period}</text>
  {/each}
  {#each people as p}
    <g class="person" class:her={p.hers} style:--c={p.colour} role="button" tabindex="-1" onclick={() => toggleFocus('person', p.id)} onkeydown={() => {}}>
      <title>{p.cells.map((c) => c.title).join('\n')}</title>
      <path d={p.d} />
      <text x={p.end[0] + 10} y={p.end[1] + 4}>{p.label}</text>
    </g>
  {/each}
</svg>
<!-- ✏️ end of MXM1 -->

<style>
  /* ✏️ STEP 22 · MXS1 · the ribbons' look */
  /*    Ribbons in each person's colour; hers thicker. */
  /*    ⬇ paste here ⬇ */
  .matrix {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
    font-size: 12px;
  }
  .band {
    stroke: var(--record);
    stroke-width: 0.5;
    stroke-dasharray: 2 3;
  }
  .col {
    stroke: var(--record);
    stroke-width: 0.6;
    opacity: 0.5;
  }
  .house {
    fill: var(--ink);
    text-anchor: end;
  }
  .period {
    fill: var(--record);
    text-anchor: middle;
  }
  .person {
    cursor: pointer;
  }
  .person path {
    fill: none;
    stroke: var(--c);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .person.her path {
    stroke-width: 6;
  }
  .person:hover path {
    stroke-width: 7;
  }
  .person text {
    fill: var(--ink);
  }
  .person.her text {
    font-weight: 700;
  }
  /* ✏️ end of MXS1 */
</style>
