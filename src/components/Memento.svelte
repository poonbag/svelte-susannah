<!--
  Memento.svelte — memento mori: the last panel of every stage, one fixed layout, typewriter-like.
  The day and the place; its weather (still to come: a climate reconstruction that starts in 1806);
  its light (worked out by sky.js); the ground under her and the rock under that, and how high the
  place stands (asked of three APIs by ground.js). The last line is the honesty.
-->
<script>
  // ✏️ STEP 27 · MEM1 · the day, the light, and the ground (a Promise)
  //    ground is a Promise; {#await ground} in the markup fills the lines in when the APIs answer.
  //    ⬇ paste here ⬇
  import Essay from './Essay.svelte'
  import { weekday, longDate } from '../lib/dates.js'
  import { sunTimes, moon, clock } from '../lib/sky.js'
  import { loadGround } from '../lib/ground.js'

  let { stage } = $props()
  const m = $derived(stage.memento)

  const dayLine = (iso) => `${weekday(iso)}, ${longDate(iso)}`
  const day = $derived(m.date ? (m.also ? `${dayLine(m.also)} · ${dayLine(m.date)}` : dayLine(m.date)) : m.text || '—')
  const dayMonth = $derived(m.date ? longDate(m.date).replace(/ \d+$/, '') : '[day]') // "17 March"
  const sun = $derived(m.date && m.lat != null ? sunTimes(m.date, m.lat) : null)
  const moonNow = $derived(m.date ? moon(m.date) : null)
  const ground = $derived(m.lat != null ? loadGround(m.lat, m.lon) : null)

  const hoursMinutes = (minutes) => `${Math.floor(minutes / 60)} h ${String(Math.round(minutes % 60)).padStart(2, '0')} m`
  const percent = (v) => (v == null ? '—' : `${Math.round(v)}%`)
  const age = (ma) => (ma == null ? '—' : `${Math.round(ma)}`)
  // ✏️ end of MEM1
</script>

<!-- ✏️ STEP 27 · MEMM1 · eight lines -->
<!--    <pre> keeps the line breaks exactly as typed. The {#await} block fills the ground in. -->
<!--    ⬇ paste here ⬇ -->
<section class="memento" aria-label="Memento mori">
  <h3>Memento mori</h3>
  <pre class="lines"><span class="first">{day} · {m.place}</span>
<span class:faded={m.pre}>HIGH — °C · LOW — °C (± —)          —th coldest {dayMonth} of 1806–1900</span>
<span class:faded={m.pre}>— mm · — cm on the ground            pressure — hPa</span>
<span>{#if sun}sunrise {clock(sun.sunrise)} · sunset {clock(sun.sunset)} · {hoursMinutes(sun.daylight)} daylight, local mean time · moon {moonNow.lit}% {moonNow.waxing ? 'waxing' : 'waning'}{:else}sunrise — · sunset — · — h daylight{m.date ? '' : ' (the record gives no day)'}{/if}</span>
{#if ground}{#await ground}<span class="faded">asking the ground…</span>
{:then g}<span>under her: {#if g.soil}{g.soil.muname}, {(g.soil.drainagecl ?? '—').toLowerCase()}; a spade meets rock at {g.soil.brockdepmin ?? '—'} cm · sand {percent(g.soil.sandtotal_r)} · silt {percent(g.soil.silttotal_r)} · clay {percent(g.soil.claytotal_r)} · {percent(g.soil.om_r)} organic · pH {g.soil.ph1to1h2o_r ?? '—'}{:else}— (no soil survey answered){/if}</span>
<span>under that: {#if g.rock}{g.rock.name}, {(g.rock.lith ?? g.rock.descrip ?? '').toLowerCase()}, {age(g.rock.b_int_age)}–{age(g.rock.t_int_age)} million years{:else}— (no geologic map answered){/if}</span>
<span>the ground stands {g.height == null ? '—' : Math.round(g.height)} m above the sea</span>{/await}{:else}<span>under her: — · under that: — (no place to ask about)</span>{/if}
<span class="source">source: 20CRv3 (to come) · sun and moon: NOAA’s equations, computed · USDA Soil Data Access · Macrostrat · Open-Meteo</span></pre>
  <div class="notes">
    {#if m.pre}<p class="cap">no weather: the reanalysis begins in 1806.</p>{/if}
    {#if m.ground}
      <!-- a note with [blanks] waits for the soil survey; once the API has answered, it's not needed -->
      {#await ground then g}{#if !g?.soil || !m.ground.includes('[')}<Essay paras={m.ground} size="cap" />{/if}{/await}
    {/if}
    {#if m.note}<Essay paras={m.note} size="cap" />{/if}
    {#if m.aw}<p class="aw" title="Aubrey writes this: {m.aw}"><b>[AW]</b> {m.aw}, Aubrey’s</p>{/if}
  </div>
  <p class="honest">the weather is the region’s, not the hill’s · numbers to come</p>
</section>
<!-- ✏️ end of MEMM1 -->

<style>
  /* ✏️ STEP 27 · MEMS1 · its look */
  /*    Typewriter-ish lines; the weather lines fade before 1806. */
  /*    ⬇ paste here ⬇ */
  .memento {
    flex: none;
    align-self: flex-end;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: min(720px, 72vw);
    padding: 12px 16px 14px;
    background: var(--paper);
    border-top: 2px solid var(--feel);
  }
  h3 {
    font-size: var(--t-head);
    font-weight: 500;
  }
  .lines {
    margin: 0;
    font-family: var(--serif);
    font-size: var(--t-chip);
    line-height: 1.7;
    white-space: pre-wrap;
  }
  .first {
    font-weight: 700;
  }
  .faded {
    color: var(--ring-scribble);
  }
  .source {
    color: var(--ink-3);
  }
  .notes {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .notes :global(.essay) {
    margin: 0;
  }
  .aw {
    align-self: flex-start;
    padding: 4px 10px;
    border: 1.5px dashed var(--ink-3);
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .aw b {
    color: var(--ink);
    letter-spacing: 0.08em;
  }
  .honest {
    font-size: var(--t-chip);
    color: var(--record);
  }
  /* ✚ responsive (8 Dec) · the other @media rules */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .memento {
      width: auto;
      align-self: stretch;
    }
  }
  /* ✏️ end of MEMS1 */
</style>
