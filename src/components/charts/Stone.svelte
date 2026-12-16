<!--
  Stone.svelte — their stone on Braintree Hill, drawn (not photographed) until a photograph can
  be used: one stone, two arches, two names, two dates. Her age is in her red: the stone says 88,
  four years more than she gave herself.
-->
<script>
  // ✏️ STEP 24 · STONE1 · the two inscriptions
  //    Two inscriptions, one under each arch.
  //    ⬇ paste here ⬇
  let { stones = [], w = 300 } = $props()
  const centres = [136, 264] // the middle of each arch, in the drawing's units
  // ✏️ end of STONE1
</script>

<!-- ✏️ STEP 24 · STONEM1 · draw the stone -->
<!--    The stone drawn in SVG, then the words carved on it. -->
<!--    ⬇ paste here ⬇ -->
<figure class="stone" style:width="{w}px">
  <svg viewBox="0 0 400 300" role="img" aria-label="A drawing, not a photograph: one stone with two arches; {stones.map((s) => `${s.name.join(' ')}, ${s.died}, ${s.aged.toLowerCase()}`).join('; ')}">
    <g class="d">
      <path class="corners" d="M2 22 V2 H22 M378 2 H398 V22 M398 278 V298 H378 M22 298 H2 V278" />
      <path class="fillbg" d="M74 270 V120 A62 62 0 0 1 198 120 H202 A62 62 0 0 1 326 120 V270 Z" />
      <path class="thin" d="M84 270 V122 A52 52 0 0 1 188 122 M212 122 A52 52 0 0 1 316 122 V270" />
      <line class="thin" x1="200" x2="200" y1="124" y2="262" />
      <path class="faint" d="M30 270 H370 M48 278 H120 M150 280 H250 M282 278 H352" />
    </g>
    {#each stones as s, i}
      <g class="words" class:her={s.hers}>
        <text x={centres[i]} y="120">{s.name[0]}</text>
        <text x={centres[i]} y="140">{s.name[1]}</text>
        <text class="date" x={centres[i]} y="180">{s.died}</text>
        <text class="age" x={centres[i]} y="226">{s.aged}</text>
      </g>
    {/each}
  </svg>
</figure>
<!-- ✏️ end of STONEM1 -->

<style>
  /* ✏️ STEP 24 · STONES1 · the stone's look */
  /*    Pen strokes, and her age in red. */
  /*    ⬇ paste here ⬇ */
  .stone {
    margin: 0;
    max-width: 100%;
    color: var(--ink);
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .d {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.15;
    stroke-linecap: round;
  }
  .thin {
    stroke-width: 0.7;
  }
  .faint {
    stroke-width: 0.6;
    opacity: 0.45;
  }
  .corners {
    stroke-width: 0.8;
    opacity: 0.5;
  }
  .fillbg {
    fill: var(--paper-hi);
  }
  .words text {
    font-family: var(--serif);
    font-size: 15px;
    letter-spacing: 0.06em;
    text-anchor: middle;
    fill: var(--ink);
  }
  .words .date {
    font-size: 12.5px;
    font-style: italic;
    fill: var(--ink-2);
  }
  .words .age {
    font-family: var(--display);
    font-weight: 800;
    font-size: 17px;
  }
  .her .age {
    fill: var(--her);
  }
  /* ✏️ end of STONES1 */
</style>
