<!--
  Panel.svelte — one panel of a stage: a sheet of paper lifted off the page, a rule in the
  stage's feeling along its top, a short bold head, then its blocks. `drop` hangs it lower down
  the track, so the panels cascade instead of lining up like a spreadsheet.
-->
<script>
  // ✏️ STEP 15 · PANEL1 · a panel's data
  //    panel is one object from data/stages/sN.json: { head, blocks, drop, width, kind, margin, people … }
  //    ⬇ paste here ⬇
  import Blocks from './Blocks.svelte'
  import Essay from './Essay.svelte'

  let { panel } = $props()
  // ✏️ end of PANEL1

  // ✏️ STEP 15 · PANEL2 · lit or dim: nothing yet  (a placeholder: you delete it again in step 28)
  //    For now no panel is lit or dimmed. Step 28 replaces this line.
  //    ⬇ paste here ⬇
  // ✏️ end of PANEL2
  // ✏️ STEP 28 · PANEL3 · lit or dim: does this panel touch the person you clicked?
  //    lightOf() (lib/focus.js) checks the panel's people, events and places against ui.focus.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import { lightOf } from '../lib/focus.js'

  const { data, ui } = getContext('herMark')
  const light = $derived(lightOf(ui.focus, panel, data.cast))
  // ✏️ end of PANEL3
</script>

<!-- ✏️ STEP 15 · PANELM1 · draw the panel -->
<!--    id="panel-house" lets the story's [C13 exploded view →] pointer find this panel. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✚ responsive (8 Dec) · Panel -->
<!-- .hang is the panel's place in the track, as tall as the track: see the CSS -->
<div class="hang" style:--drop={panel.drop ?? 0}>
<section
  class="panel {panel.kind ?? ''} {panel.width ?? ''} {light}"
  id={panel.id ? `panel-${panel.id}` : null}
  aria-label={panel.head}
>
  {#if panel.head}<h3>{panel.head}</h3>{/if}
  <div class="body"><Blocks blocks={panel.blocks} /></div>
  <!-- ✚ responsive (8 Dec) · Panel -->
  {#if panel.margin}<aside class="margin"><Essay paras={panel.margin} size="cap" /></aside>{/if}
</section>
</div>
<!-- ✏️ end of PANELM1 -->

<style>
  /* ✏️ STEP 15 · PANELS1 · the panel's look */
  /*    A panel is a sheet of paper: lighter background, a rule in the stage's colour, a soft shadow. */
  /*    ⬇ paste here ⬇ */
  /* ✚ responsive (8 Dec) · Panel */
  /* The panel hangs --drop of the way down the track. The empty space above it is .hang's
     ::before: if the panel's words need more room, that space gives it up first, so the panel
     rises. Only a panel taller than the whole track scrolls (.body, overflow: auto). */
  .hang {
    flex: none;
    display: flex;
    flex-direction: column;
    height: var(--th);
  }
  .hang::before {
    content: '';
    flex: 0 1 calc(var(--drop) * var(--th));
  }
  .panel {
    position: relative;
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 0;
    max-height: 100%;
    padding: 14px 20px 18px;
    background: var(--paper-hi);
    border-top: 5px solid var(--feel);
    box-shadow:
      0 0 0 1px var(--line),
      0 10px 24px -18px rgba(27, 36, 41, 0.35); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
    transition: opacity 0.35s;
  }
  /* three widths a panel can ask for (most just fit their content) */
  .narrow { width: max(260px, calc(400 * var(--k))); }
  .medium { width: max(320px, calc(560 * var(--k))); }
  .wide { width: max(420px, calc(820 * var(--k))); }
  h3 {
    flex: none;
    font-family: var(--display);
    font-size: var(--t-head);
    /* ✚ responsive (8 Dec) · Panel */
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.01em;
    text-wrap: balance;
    max-width: 16em; /* a long head wraps instead of stretching the panel */
  }
  .her h3 {
    color: var(--her);
  }
  :global(.romance) h3 {
    font-style: italic;
  }
  .body {
    position: relative;
    flex: 1;
    /* ✚ responsive (8 Dec) · Panel */
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow: auto; /* only if the panel can't grow any more */
    scrollbar-width: thin;
  }
  /* a paragraph in a panel stays a comfortable line length, however wide the panel gets */
  .body :global(.essay) {
    max-width: 34em;
  }
  .margin {
    flex: none;
    max-width: 34em;
    padding-left: 12px;
    border-left: 2px solid var(--line);
  }
  /* a panel with no paper: a picture standing on the ground */
  .bare {
    background: none;
    box-shadow: none;
    padding-left: 0;
    padding-right: 0;
  }
  /* lit-up and dimmed come from step 28: a highlighter stroke under the head, or faded right back */
  .dimmed {
    opacity: 0.18;
  }
  .lit-up h3 {
    text-decoration: underline;
    /* ✚ dark theme (8 Dec) · tags and dates highlighted in amber */
    text-decoration-color: var(--look-soft);
    text-decoration-thickness: 0.36em;
    text-underline-offset: -0.24em;
    text-decoration-skip-ink: none;
  }
  /* ✚ responsive (8 Dec) · Panel */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .hang {
      align-self: stretch;
      height: auto;
    }
    .hang::before {
      display: none;
    }
    .panel {
      width: auto;
      max-height: none;
      overflow-x: auto;
    }
  }
  /* ✏️ end of PANELS1 */
</style>
