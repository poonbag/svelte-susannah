<!--
  Scene.svelte — a scene still to be found: an engraved-looking line drawing, drawn in code,
  holding the place of a picture that isn't in the archive yet (no AI pictures!). Two kinds are
  used: a newspaper of May 1782, and the justice's table of 1845. Swap in a real, credited
  picture when you find one.
-->
<script>
  // ✏️ STEP 16 · SCENE1 · which scene, and two helpers for drawing
  //    range(5) → [0, 1, 2, 3, 4]: handy for drawing many lines with {#each}.
  //    ⬇ paste here ⬇
  let { kind = 'newspaper', title = '', sub = '' } = $props()

  const range = (n) => Array.from({ length: n }, (_, i) => i)
  const LINE_LENGTHS = [68, 64, 70, 61, 67, 69, 55, 66, 70, 63, 42, 68, 65, 70, 58] // ragged columns of type
  const tableEdge = (x) => 168 + 64 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 172) ** 2)) // the table top's front edge
  // ✏️ end of SCENE1
</script>

<!-- ✏️ STEP 16 · SCENEM1 · the drawing -->
<!--    An SVG line drawing: the newspaper or the justice's table. -->
<!--    ⬇ paste here ⬇ -->
<figure class="scene {kind}">
  <svg viewBox="0 0 400 280" role="img" aria-label="Line drawing, a placeholder: {kind === 'newspaper' ? `a newspaper page, ${sub}` : title}">
    <g class="d">
      <path class="corners" d="M2 22 V2 H22 M378 2 H398 V22 M398 258 V278 H378 M22 278 H2 V258" />
      {#if kind === 'newspaper'}
        <g transform="rotate(-2.5 200 140)">
          <rect class="fillbg" x="78" y="16" width="244" height="248" />
          <path class="thin" d="M90 34 H310 M90 37 H310" />
          <text x="200" y="56" class="mast">{title}</text>
          <text x="200" y="68" class="dateline">{sub}</text>
          <path class="thin" d="M90 73 H310 M90 75.5 H310" />
          <path class="thin" d="M164 82 V256 M238 82 V256" />
          {#each [[90, 70], [170, 64], [244, 66]] as [x0, w], c}
            {#each range(34) as r}
              {@const y = 84 + r * 5.1}
              {#if !(c === 0 && y < 126)}
                <line class="type" x1={x0} x2={x0 + Math.min(w, LINE_LENGTHS[(r * 7 + c * 3) % LINE_LENGTHS.length])} y1={y} y2={y} />
              {/if}
            {/each}
          {/each}
          <path class="thin" d="M96 112 H156 L150 119 H102 Z" />
          <path class="thin" d="M110 112 V86 M126 112 V82 M142 112 V88" />
          <path class="thin" d="M104 92 Q110 96 116 92 V104 Q110 108 104 104 Z M119 88 Q126 92 133 88 V104 Q126 108 119 104 Z M136 94 Q142 98 148 94 V106 Q142 110 136 106 Z" />
          <path class="faint" d="M92 123 q6 -2 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
        </g>
      {:else if kind === 'table'}
        <path class="fillbg" d="M28 168 V182 A172 64 0 0 0 372 182 V168" />
        {#each range(34) as i}
          {@const x = 36 + i * 10}
          <line class="faint" x1={x} x2={x} y1={tableEdge(x)} y2={tableEdge(x) + 13} />
        {/each}
        <ellipse class="fillbg" cx="200" cy="168" rx="172" ry="64" />
        <ellipse class="thin" cx="200" cy="168" rx="161" ry="56" />
        <g transform="rotate(-9 166 168)">
          <rect class="fillbg" x="124" y="140" width="84" height="58" />
          {#each range(6) as i}<line class="faint" x1="132" x2={i === 5 ? 166 : 200} y1={150 + i * 6.5} y2={150 + i * 6.5} />{/each}
          <path class="x" d="M182 184 l10 9 M192 184 l-10 9" />
        </g>
        <path class="fillbg" d="M254 146 V160 C254 168 286 168 286 160 V146" />
        <ellipse class="fillbg" cx="270" cy="146" rx="16" ry="5.5" />
        <ellipse class="fill" cx="270" cy="146" rx="6" ry="2.2" />
        <path class="fillbg" d="M296 116 C306 96 322 78 338 64 C330 86 318 104 304 120 Z" />
        {#each range(6) as i}<line class="faint" x1={298 + i * 6.4} y1={114 - i * 8.6} x2={305 + i * 5.2} y2={119 - i * 9.4} />{/each}
        <path d="M271 145 C291 118 314 90 338 64" />
        {#each [16, 26, 38] as r, i}<circle class="thin" cx="108" cy="86" {r} style:opacity={0.5 - i * 0.15} />{/each}
        <path class="fillbg" d="M84 150 V154 C84 160 132 160 132 154 V150" />
        <ellipse class="fillbg" cx="108" cy="150" rx="24" ry="7" />
        <path d="M132 152 C142 150 144 160 134 160" />
        <rect class="fillbg" x="100" y="102" width="16" height="48" />
        <path d="M108 102 V96" />
        <path class="fill" d="M108 74 C114 84 115 90 108 96 C101 90 102 84 108 74 Z" />
      {/if}
    </g>
  </svg>
</figure>
<!-- ✏️ end of SCENEM1 -->

<style>
  /* ✏️ STEP 16 · SCENES1 · pen strokes: thick, thin, faint, filled */
  /*    Thick, thin and faint pen strokes, like an engraving. */
  /*    ⬇ paste here ⬇ */
  .scene {
    margin: 0;
    color: var(--ink);
  }
  .newspaper {
    width: min(18em, 26vw);
  }
  .table {
    width: min(14em, 20vw);
  }
  svg {
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .d {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.15;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .thin {
    stroke-width: 0.7;
  }
  .faint {
    stroke-width: 0.6;
    opacity: 0.45;
  }
  .fillbg {
    fill: var(--paper-hi);
  }
  .fill {
    fill: currentColor;
    stroke: none;
  }
  .type {
    stroke-width: 1.6;
    opacity: 0.3;
  }
  .x {
    stroke-width: 1.8;
  }
  .corners {
    stroke-width: 0.8;
    opacity: 0.5;
  }
  text {
    fill: currentColor;
    stroke: none;
    font-family: var(--display);
    font-weight: 800;
    text-anchor: middle;
  }
  .mast {
    font-size: 16px;
    letter-spacing: 0.12em;
  }
  .dateline {
    font-family: var(--serif);
    font-size: 11px;
    font-style: italic;
  }
  /* ✏️ end of SCENES1 */
</style>
