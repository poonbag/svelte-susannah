<!--
  Statement.svelte — a sentence written round a circle, with a thing at its centre:
  "THIS IS A BUTTON" arching over the top, her words hanging underneath ("my father James Bates
  died in the army"), and in the middle the button itself. The centre can be any block.
  After the circular writing in the film Arrival.
-->
<script>
  // ✏️ STEP 23 · ST1 · the circle's sizes, and how big the words can be
  //    The words run along invisible arcs (<textPath>). We guess how big they can be from how
  //    many letters there are and how long the arc is: about 0.72 × the font size per capital.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Blocks from '../Blocks.svelte'

  let { top = '', bottom = [], bottomHer = false, bottomTone = null, bottomCrop = null, core = null } = $props()
  const { data, openView } = getContext('herMark')
  const id = $props.id() // a unique id for this statement's arcs (two statements on a page mustn't clash)

  const C = 280 // the drawing is 560 × 560, centre (280, 280)
  const R = { core: 132, word: 154, wordB: 186, orbit: 238, outer: 272 }
  const lines = $derived(Array.isArray(bottom) ? bottom : [bottom])
  const arc = (r, degrees) => (r * degrees * Math.PI) / 180
  const fit = (text, length, max) => Math.max(18, Math.min(max, length / (text.length * 0.72)))
  const topSize = $derived(fit(top, arc(R.word, 166), 40))
  const bottomSize = $derived(Math.min(...lines.map((l, i) => fit(l, arc(R.wordB + i * 34, 140), lines.length > 1 ? 30 : 40))))
  const lineRadius = (i) => R.wordB + i * Math.round(bottomSize * 1.3)
  const crop = $derived(bottomCrop ? data.archive.crops[bottomCrop] : null)
  // ✏️ end of ST1
</script>

<!-- ✏️ STEP 23 · STM1 · the words round the circle, the thing in the middle -->
<!--    The top arc runs left→right over the top (sweep 1); the bottom ones run left→right under it (sweep 0). -->
<!--    ⬇ paste here ⬇ -->
<div class="statement">
  <div class="halo" aria-hidden="true"></div>
  <svg viewBox="0 0 {2 * C} {2 * C}">
    <defs>
      <path id="{id}-top" d="M{C - R.word} {C} A{R.word} {R.word} 0 0 1 {C + R.word} {C}" />
      {#each lines as _, i}<path id="{id}-bottom-{i}" d="M{C - lineRadius(i)} {C} A{lineRadius(i)} {lineRadius(i)} 0 0 0 {C + lineRadius(i)} {C}" />{/each}
    </defs>
    <circle class="guide" cx={C} cy={C} r={R.word - 14} />
    <circle class="guide dotted" cx={C} cy={C} r={R.orbit} />
    <circle class="guide" cx={C} cy={C} r={R.outer} />
    {#if top}<text class="words" style:font-size="{topSize}px"><textPath href="#{id}-top" startOffset="50%" text-anchor="middle">{top}</textPath></text>{/if}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <g class="bottom" class:her={bottomHer} class:link={crop} style:--tone={bottomTone ? `var(--${bottomTone})` : null} onclick={() => crop && openView({ crop: bottomCrop, page: crop.page })}>
      {#if crop}<title>Open the page</title>{/if}
      {#each lines as l, i}<text class="words" style:font-size="{bottomSize}px"><textPath href="#{id}-bottom-{i}" startOffset="50%" text-anchor="middle">{l}</textPath></text>{/each}
    </g>
  </svg>
  {#if core}<div class="core"><Blocks blocks={[core]} /></div>{/if}
</div>
<!-- ✏️ end of STM1 -->

<style>
  /* ✏️ STEP 23 · STS1 · the statement's look */
  /*    The circle's size, the soft halo in the stage's colour, and the words in capitals. */
  /*    ⬇ paste here ⬇ */
  .statement {
    position: relative;
    flex: none;
    width: min(560px, calc(0.8 * var(--th)));
    aspect-ratio: 1;
  }
  svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
  /* a soft light behind it, in the stage's feeling */
  .halo {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: radial-gradient(circle, color-mix(in srgb, var(--feel) 15%, transparent) 0%, color-mix(in srgb, var(--feel) 6%, transparent) 40%, transparent 68%);
  }
  .guide {
    fill: none;
    stroke: var(--line);
  }
  .dotted {
    stroke-dasharray: 1 6;
    stroke-width: 1.4;
    stroke-linecap: round;
  }
  .words {
    fill: var(--ink);
    font-family: var(--display);
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .bottom .words {
    fill: var(--tone, var(--ink));
  }
  .bottom.her .words {
    fill: var(--her);
  }
  .link {
    cursor: zoom-in;
  }
  .link:hover .words {
    text-decoration: underline;
  }
  /* the centre: a circle 264/560 of the whole, in the middle */
  .core {
    position: absolute;
    inset: calc((280 - 132) / 560 * 100%);
    display: grid;
    place-items: center;
    border-radius: 50%;
  }
  .core > :global(*) {
    max-width: 100%;
  }
  /* ✏️ end of STS1 */
</style>
