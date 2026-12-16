<!--
  Clock.svelte — "What time is it?" A 24-hour dial for the day she swore: noon at the top,
  midnight at the bottom, daylight drawn bold and the night dashed. The file gives no hour, so
  the middle is a question mark. Sunrise and sunset come from sky.js.
-->
<script>
  // ✏️ STEP 27 · CLOCK1 · hours to angles, and the day's light
  //    sky.js gives sunrise and sunset; angle() turns an hour into a place on the dial (noon at the top).
  //    ⬇ paste here ⬇
  import { sunTimes, clock } from '../../lib/sky.js'

  let { date, lat, size = 200 } = $props()
  const PAD = 40 // room for the sunrise and sunset labels
  const cx = $derived(PAD + size / 2)
  const cy = $derived(size / 2)
  const r = $derived(size / 2 - 16)
  const sun = $derived(sunTimes(date, lat))
  const up = $derived(sun.sunrise / 60) // in hours
  const down = $derived(sun.sunset / 60)

  const angle = (hour) => ((hour - 12) / 24) * Math.PI * 2 - Math.PI / 2 // noon at the top
  const point = (hour, radius) => [cx + radius * Math.cos(angle(hour)), cy + radius * Math.sin(angle(hour))]
  function arc(from, to, radius) {
    const [x0, y0] = point(from, radius)
    const [x1, y1] = point(to, radius)
    return `M${x0} ${y0} A${radius} ${radius} 0 ${(to - from) / 24 > 0.5 ? 1 : 0} 1 ${x1} ${y1}`
  }
  const hours = Array.from({ length: 24 }, (_, i) => i)
  const sunUp = $derived(point(up, r + 10)) // where the sunrise label goes
  const sunDown = $derived(point(down, r + 10))
  // ✏️ end of CLOCK1
</script>

<!-- ✏️ STEP 27 · CLOCKM1 · draw the dial -->
<!--    The face, the night dashed, the day bold, 24 ticks, four labels, and the question mark. -->
<!--    ⬇ paste here ⬇ -->
<svg width={size + 2 * PAD} height={size} viewBox="0 0 {size + 2 * PAD} {size}" role="img" aria-label="A 24-hour dial: daylight from about {clock(sun.sunrise)} to {clock(sun.sunset)}; the hour of the oath is not in the file">
  <title>Daylight on {date}: about {clock(sun.sunrise)} to {clock(sun.sunset)}, local mean time. The file gives no hour.</title>
  <circle class="face" {cx} {cy} {r} />
  <path class="night" d={arc(down, up + 24, r)} />
  <path class="day" d={arc(up, down, r)} />
  {#each hours as h}
    {@const [x0, y0] = point(h, r - 9)}
    {@const [x1, y1] = point(h, r - (h % 6 ? 15 : 24))}
    <line class="tick" x1={x0} y1={y0} x2={x1} y2={y1} />
  {/each}
  {#each [[12, 'noon'], [18, '18'], [0, 'midnight'], [6, '6']] as [h, label]}
    {@const [x, y] = point(h, r - 44)}
    <text class="hour" {x} y={y + 8}>{label}</text>
  {/each}
  <text class="sun" x={sunUp[0] - 6} y={sunUp[1] + 8} text-anchor="end">{clock(sun.sunrise)}</text>
  <text class="sun" x={sunDown[0] + 6} y={sunDown[1] + 8}>{clock(sun.sunset)}</text>
  <text class="q" x={cx} y={cy + size * 0.1} style:font-size="{Math.round(size * 0.24)}px">?</text>
</svg>
<!-- ✏️ end of CLOCKM1 -->

<style>
  /* ✏️ STEP 27 · CLOCKS1 · the dial's look */
  /*    The day's arc thick, the night's thin and dashed. */
  /*    ⬇ paste here ⬇ */
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .face {
    fill: none;
    stroke: var(--line);
  }
  .night {
    fill: none;
    stroke: var(--ink-4);
    stroke-width: 2.5;
    stroke-dasharray: 3 4;
  }
  .day {
    fill: none;
    stroke: var(--ink);
    stroke-width: 8;
  }
  .tick {
    stroke: var(--ink-3);
    stroke-width: 1.4;
  }
  .hour {
    fill: var(--ink-2);
    font-size: 11px;
    text-anchor: middle;
  }
  .sun {
    fill: var(--ink);
    font-size: 11px;
  }
  .q {
    fill: var(--ink);
    font-family: var(--display);
    font-weight: 800;
    text-anchor: middle;
  }
  /* ✏️ end of CLOCKS1 */
</style>
