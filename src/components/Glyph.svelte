<!--
  Glyph.svelte — the little drawn sign each person (and a few things) carries everywhere:
  her X, her father's button, the house's roof, the Spears' seal … Drawn on a 24 × 24 grid
  with one line weight, in the colour of the text around it (currentColor).
-->
<script>
  // ✏️ STEP 11 · GLYPH1 · which glyph, how big
  //    Which sign to draw and how big. Each person has one sign, used everywhere.
  let { name = 'blank', size = 24, title = null } = $props()
  // keep the line about the same thickness at every size
  const strokeWidth = $derived(((size <= 32 ? 1.75 : size <= 96 ? 2.3 : 3.2) * 24) / size)
  // the seal's scalloped edge, worked out once
  const scallop = (() => {
    let d = ''
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2
      const r = i % 2 ? 6.4 : 7.6
      d += `${i ? 'L' : 'M'}${(12 + r * Math.cos(a)).toFixed(2)} ${(10.4 + r * Math.sin(a)).toFixed(2)}`
    }
    return d + 'Z'
  })()
  const SOLDIER = 'M7.6 21 V12.6 C7.6 10.6 9.4 9.4 12 9.4 C14.6 9.4 16.4 10.6 16.4 12.6 V21 Z'

</script>

<!-- ✏️ STEP 11 · GLYPH2 · draw it: one {#if} branch per glyph -->
<!--    Every sign is a few SVG lines in a 24 × 24 box; one {#if} branch draws each. -->
<svg class="glyph" width={size} height={size} viewBox="0 0 24 24" style:--sw={strokeWidth} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'}>
  {#if name === 'x'}
    <path d="M5.4 5.2 C9.2 9.1 13.9 14.1 18.7 18.9" />
    <path d="M18.5 5.6 C14.8 9.5 10 14.6 5.3 18.5" />
  {:else if name === 'xcircle'}
    <circle cx="12" cy="12" r="9.6" />
    <path d="M8.3 8.3 L15.7 15.7 M15.7 8.3 L8.3 15.7" />
  {:else if name === 'button'}
    <circle cx="12" cy="12" r="9.6" />
    <circle cx="12" cy="12" r="7.1" class="thin" />
    <text x="12" y="14.5" class="t small">No</text>
  {:else if name === 'door'}
    <path d="M7.6 20.6 V10.2 A4.4 4.4 0 0 1 16.4 10.2 V20.6" />
    <path d="M4.4 20.6 H19.6" />
    <circle cx="14.3" cy="15.2" r="0.75" class="dot" />
  {:else if name === 'roof'}
    <path d="M2.6 13.4 L12 4.6 L21.4 13.4" />
    <path d="M15.8 8.2 V4.6 H18.4 V10.6" />
    <path d="M5.4 11 V19.6 M18.6 11 V19.6" class="thin" />
  {:else if name === 'cartridge'}
    <path d="M9 9.6 H15 V20.6 H9 Z" />
    <path d="M9 9.6 C9.7 7.7 10.9 6.6 12 3.8 C13.1 6.6 14.3 7.7 15 9.6" />
    <path d="M9 13.2 H15 M10.6 7.4 L13.4 6.6" class="thin" />
  {:else if name === 'tally'}
    <path d="M5.6 4.6 V19.4 M9.9 4.6 V19.4 M14.1 4.6 V19.4 M18.4 4.6 V19.4" />
  {:else if name === 'coin'}
    <circle cx="12" cy="12" r="9.6" />
    <circle cx="12" cy="12" r="6.8" class="thin" />
    <text x="12" y="15.1" class="t">$</text>
  {:else if name === 'seal'}
    <path d={scallop} />
    <circle cx="12" cy="10.4" r="3.4" class="thin" />
    <path d="M9.6 17 L8.2 21.8 L10.4 20.7 L11.4 22 M14.4 17 L15.8 21.8 L13.6 20.7 L12.6 22" />
  {:else if name === 'corner'}
    <path d="M5.8 3 H14.2 L19.2 8 V21 H5.8 Z" />
    <path d="M14.2 3 V8 H19.2" />
  {:else if name === 'letter'}
    <rect x="3" y="6" width="18" height="12.6" />
    <path d="M3 6 L12 13.2 L21 6" />
    <path d="M3 18.6 L9.7 11.5 M21 18.6 L14.3 11.5" class="thin" />
  {:else if name === 'date'}
    <rect x="4" y="5.6" width="16" height="15" />
    <path d="M4 9.6 H20 M8.2 3.4 V7.2 M15.8 3.4 V7.2" />
    <text x="12" y="18.1" class="t small">17</text>
  {:else if name === 'flag'}
    <path d="M6.2 2.8 V21.2" />
    <path d="M6.2 4 H18.4 L15.4 7.6 L18.4 11.2 H6.2" />
  {:else if name === 'half'}
    <circle cx="12" cy="5.6" r="2.6" />
    <path d={SOLDIER} />
    <path d="M12 3 A2.6 2.6 0 0 1 12 8.2 Z M12 9.4 C14.6 9.4 16.4 10.6 16.4 12.6 V21 H12 Z" class="filled" />
  {:else if name === 'act'}
    <path d="M6 3 H18 V21 H6 Z" />
    <text x="12" y="16" class="t">§</text>
  {:else if name === 'stone'}
    <path d="M6.4 21 V9.6 A5.6 5.6 0 0 1 17.6 9.6 V21" />
    <path d="M3.8 21 H20.2" />
    <path d="M9.4 11.4 H14.6 M9.4 14.6 H14.6" class="thin" />
  {:else if name === 'ocr'}
    <path d="M4 8.4 V4 H8.4 M15.6 4 H20 V8.4 M20 15.6 V20 H15.6 M8.4 20 H4 V15.6" />
    <path d="M2.6 12 H21.4" />
  {:else if name === 'pages'}
    <path d="M9.2 3 H20 V15.8" class="thin" />
    <path d="M6.6 5.6 H17.4 V18.4" class="thin" />
    <rect x="4" y="8.2" width="10.8" height="12.8" />
  {:else if name === 'bubble'}
    <path d="M3.6 4.6 H20.4 V15.4 H11 L6.6 19.6 V15.4 H3.6 Z" />
    <text x="12" y="12.9" class="t small">he?</text>
  {:else if name === 'book'}
    <path d="M12 6.6 C9.4 5 6.4 4.6 3.4 5 V18.6 C6.4 18.2 9.4 18.6 12 20.2 C14.6 18.6 17.6 18.2 20.6 18.6 V5 C17.6 4.6 14.6 5 12 6.6 Z" />
    <path d="M12 6.6 V20.2" class="thin" />
  {:else}
    <rect x="4.5" y="4.5" width="15" height="15" class="blank" />
  {/if}
</svg>


<style>
  /* ✏️ STEP 11 · GLYPH3 · the glyph's line */
  /*    Signs are drawn in currentColor, so they take the colour of the text around them. */
  .glyph {
    display: block;
    flex: none;
    overflow: visible;
    fill: none;
    stroke: currentColor;
    stroke-width: var(--sw);
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .thin {
    stroke-width: calc(var(--sw) * 0.6);
  }
  .dot,
  .filled {
    fill: currentColor;
  }
  .blank {
    stroke-dasharray: 2 2;
  }
  .t {
    fill: currentColor;
    stroke: none;
    font-family: var(--display);
    font-weight: 800;
    font-size: 9px;
    text-anchor: middle;
  }
  .t.small {
    font-size: 6.4px;
  }

</style>
