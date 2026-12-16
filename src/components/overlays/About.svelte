<!--
  About.svelte — About · method · sources: how this was made. A sheet that slides in from the
  right. Its words live in data/process.json and are only downloaded the first time you open it.
-->
<script>
  // ✏️ STEP 19 · ABOUT1 · load the sheet (once) and close it
  //    We keep the Promise in the context (herMark.aboutSheet), so opening it a second time doesn't
  //    download it again: the same Promise just hands back the same answer.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Overlay from './Overlay.svelte'
  import Blocks from '../Blocks.svelte'
  import { loadAbout } from '../../lib/loadStory.js'

  const herMark = getContext('herMark')
  herMark.aboutSheet ??= loadAbout(herMark.base) // ??= : only if it isn’t there yet
  const close = () => (herMark.ui.about = false)
  // ✏️ end of ABOUT1
</script>

<!-- ✏️ STEP 19 · ABOUTM1 · the sheet: wait for the file, then draw its sections with Blocks -->
<!--    The About sheet re-uses Blocks: lists, tables, quotes, bars — the same pieces as the panels. -->
<!--    ⬇ paste here ⬇ -->
<Overlay label="About · method · sources" onclose={close} side>
  {#await herMark.aboutSheet}
    <header><p class="kicker">About · method · sources</p><h2>loading…</h2></header>
  {:then sheet}
    <header>
      <p class="kicker">{sheet.kicker}</p>
      <h2>{sheet.title}</h2>
    </header>
    <div class="scroll">
      {#each sheet.sections as section}
        <section>
          {#if section.head}<h3>{section.head}</h3>{/if}
          <Blocks blocks={section.blocks} />
        </section>
      {/each}
    </div>
  {:catch error}
    <header><h2>The sheet didn’t load</h2><p>{error.message}</p></header>
  {/await}
</Overlay>
<!-- ✏️ end of ABOUTM1 -->

<style>
  /* ✏️ STEP 19 · ABOUTS1 · the sheet's look */
  /*    The sheet's head, its scrolling body, and its section titles. */
  /*    ⬇ paste here ⬇ */
  header {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: max(18px, calc(36 * var(--k))) max(20px, calc(64 * var(--k))) 14px;
    border-bottom: 1.5px solid var(--line);
  }
  h2 {
    font-size: var(--t-head);
    font-weight: 800;
  }
  .scroll {
    --th: 70vh; /* pictures in the sheet size themselves from this, like on a stage */
    flex: 1;
    overflow-y: auto;
    padding: 0 max(20px, calc(64 * var(--k))) max(60px, calc(120 * var(--k)));
    color: var(--ink-2);
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: max(20px, calc(36 * var(--k))) 0 14px;
    border-bottom: 1.5px solid var(--line);
  }
  h3 {
    margin-bottom: 6px;
    font-family: var(--serif);
    font-size: var(--t-label);
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  section :global(.subhead) {
    margin: 14px 0 0;
    font-family: var(--serif);
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  /* ✏️ end of ABOUTS1 */
</style>
