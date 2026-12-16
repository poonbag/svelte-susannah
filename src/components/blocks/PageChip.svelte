<!--
  PageChip.svelte — a page reference drawn as a small chip instead of a catalogue number:
  the glyph of the man the file is named for (a button for James Bates's file, a cartridge for
  Samuel Allen's) and the page number. The full reference is in the tooltip.
  As a block ({ type: 'ref', page, text }) it also writes a line beside the chip and opens the page.
-->
<script>
  // ✏️ STEP 16 · CHIP1 · which file and page
  //    archive.pages['53915702-p05'] → { file: 'bates', n: 5, series: 'W.17245', … }
  //    archive.files.bates → { series, label, glyph: 'button' }
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'

  let { page = null, url = null, text = '' } = $props()
  const { data, openView } = getContext('herMark')
  const scan = $derived(page ? data.archive.pages[page] : null)
  const file = $derived(scan ? data.archive.files[scan.file] : null)
  const full = $derived(file ? `${file.series} p. ${scan.n} · ${file.label}` : 'the page at the National Archives')
  // ✏️ end of CHIP1
</script>

<!-- ✏️ STEP 16 · CHIPM1 · the chip, and (as a block) its line -->
<!--    A {#snippet} draws the chip once; the block version adds its line and opens the page. -->
<!--    ⬇ paste here ⬇ -->
{#snippet chip()}
  {#if file}
    <span class="chip" title={full}><Glyph name={file.glyph} size={20} /><span>{scan.n}</span></span>
  {:else if url}
    <span class="chip ext" title={full}>↗</span>
  {/if}
{/snippet}

{#if text}
  {#if scan}
    <button class="ref" onclick={() => openView({ page })} title="Open the page">{@render chip()}<span class="t">{text}</span></button>
  {:else if url}
    <a class="ref" href={url} target="_blank" rel="noopener">{@render chip()}<span class="t">{text}</span></a>
  {:else}
    <p class="ref"><span class="t">{text}</span></p>
  {/if}
{:else}
  {@render chip()}
{/if}
<!-- ✏️ end of CHIPM1 -->

<style>
  /* ✏️ STEP 16 · CHIPS1 · the chip's look */
  /*    A small bordered box. */
  /*    ⬇ paste here ⬇ */
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 28px;
    padding: 0 7px 0 5px;
    border: 1.5px solid var(--line);
    color: var(--ink-2);
    font-size: var(--t-chip);
    font-style: normal;
    line-height: 1;
    vertical-align: 2px;
    white-space: nowrap;
  }
  .ext {
    padding: 0 7px;
  }
  .ref {
    display: flex;
    align-items: center;
    gap: 8px;
    text-align: left;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .ref:hover .t {
    color: var(--ink);
  }
  /* ✏️ end of CHIPS1 */
</style>
