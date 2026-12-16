<!--
  ✚ ADDED (8 Dec) · Weather.svelte — today, at her grave: the weather right now on Braintree Hill,
  from Open-Meteo (lib/weather.js). Asked once when the ring screen opens; {#await} shows
  "asking…" until it answers, or why it didn't.
-->
<script>
  import { weatherAt, fahrenheit, signed } from '../lib/weather.js'

  let { lat, lon, place = 'her grave' } = $props()
  const today = $derived(weatherAt(lat, lon))
</script>

<aside class="weather" aria-label="Today's weather at {place}">
  <p class="kicker">today at {place}</p>
  {#await today}
    <p class="faded">asking the sky over Braintree Hill…</p>
  {:then w}
    <p class="now"><b>{signed(w.now)}°C</b> <span>{w.words}</span></p>
    <p class="small">{signed(fahrenheit(w.now))} °F · feels like {signed(w.feels)}° · wind {w.wind} km/h</p>
    <p class="small">{#if w.snow}{w.snow} cm of snow · {/if}high {signed(w.high)}° · low {signed(w.low)}°</p>
    <p class="src">sun {w.sunrise}–{w.sunset} · Open-Meteo, {w.time} in Vermont</p>
  {:catch error}
    <p class="faded">The weather didn’t answer ({error.message}).</p>
  {/await}
</aside>

<style>
  .weather {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 7px 11px 9px;
    background: color-mix(in srgb, var(--paper-hi) 88%, transparent);
    border-top: 4px solid var(--record); /* the blue lamp */
    box-shadow: 0 0 0 1px var(--line);
  }
  .kicker {
    margin-bottom: 2px;
  }
  .now {
    display: flex;
    align-items: baseline;
    gap: 10px;
    color: var(--ink);
  }
  .now b {
    font-family: var(--display);
    font-size: var(--t-head);
    font-weight: 800;
    line-height: 1;
  }
  .now span {
    font-style: italic;
    font-size: var(--t-cap);
  }
  .small {
    font-size: var(--t-chip);
    line-height: 1.25;
    color: var(--ink-2);
  }
  .src,
  .faded {
    font-size: var(--t-chip);
    font-style: italic;
    color: var(--ink-3);
  }
</style>
