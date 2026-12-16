<!--
  Distance.svelte — "How far are you from her grave?" One button. The browser asks you whether
  to share your location (the Geolocation API); if you say yes, it says how far, as the crow flies.
  Nothing is sent anywhere: the sum is done here, in the page.
-->
<script>
  // ✏️ STEP 28 · DIST1 · ask where the reader is, only when they click
  //    `asking` starts as null (no Promise, nothing shown). Clicking stores a Promise in it, and
  //    {#await asking} shows "finding you…", then the answer, or the error, by itself.
  //    ⬇ paste here ⬇
  import { getPosition, miles, kilometres } from '../../lib/geo.js'
  import { withCommas } from '../../lib/scales.js'

  let { lat, lon, to = 'her grave' } = $props()
  let asking = $state(null)
  const ask = () => (asking = getPosition())
  // ✏️ end of DIST1
</script>

<!-- ✏️ STEP 28 · DISTM1 · the button and the answer -->
<!--    Nothing until you click; then {#await} shows finding you…, the answer, or why not. -->
<!--    ⬇ paste here ⬇ -->
<div class="distance">
  {#if !asking}
    <button onclick={ask}>How far are you from {to}? ↗</button>
    <p class="small">Your browser will ask first. Your location stays on your device.</p>
  {:else}
    {#await asking}
      <p class="small">finding you…</p>
    {:then here}
      <p class="answer">You are <b>{withCommas(Math.round(kilometres(here, { lat, lon })))} km</b> ({withCommas(Math.round(miles(here, { lat, lon })))} miles) from {to}, as the crow flies.</p>
    {:catch error}
      <p class="small">{error.message}</p>
      <button onclick={ask}>Try again</button>
    {/await}
  {/if}
</div>
<!-- ✏️ end of DISTM1 -->

<style>
  /* ✏️ STEP 28 · DISTS1 · its look */
  /*    The button and the answer, the number in her red. */
  /*    ⬇ paste here ⬇ */
  .distance {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  button {
    padding: 6px 12px;
    border: 1.5px solid var(--ink);
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-label);
  }
  button:hover {
    background: var(--ink);
    color: var(--paper);
  }
  .small {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .answer {
    font-size: var(--t-cap);
  }
  b {
    font-family: var(--display);
    font-weight: 800;
    color: var(--her);
  }
  /* ✏️ end of DISTS1 */
</style>
