<!--
  Quote.svelte — a quotation from the files, with who said it and its page. Under it, where we
  have one, the line itself in its handwriting (a "crop" of the scan). Click: the page opens in the
  Viewer with that line lit. `go` adds a little link to the stage it belongs to ("S8 →").
-->
<script>
  // ✏️ STEP 16 · QUOTE1 · the quotation's crop, page and speaker
  //    A crop (archive.crops) is one line of handwriting cut out of a page, with the page it came from.
  //    If there's no crop but there is a page, we show the page small beside the words instead.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'
  import PageChip from './PageChip.svelte'

  let { text, who = '', by = null, crop = null, page = null, url = null, verify = false, her = false, inline = false, scan = !inline, go: goTo = null, goLabel = null } = $props()
  const { data, asset, openView, go, stageById } = getContext('herMark')

  const cropImg = $derived(crop ? data.archive.crops[crop] : null)
  const pageKey = $derived(page ?? cropImg?.page ?? null)
  const pageScan = $derived(pageKey ? data.archive.pages[pageKey] : null)
  const speaker = $derived(by ? data.cast[by] : null)
  // ✏️ end of QUOTE1
</script>

<!-- ✏️ STEP 16 · QUOTEM1 · draw it: a button if there's a page to open, a link if it's elsewhere -->
<!--    The words, the handwriting under them, then who said it and the page. The whole thing opens the page. -->
<!--    ⬇ paste here ⬇ -->
{#snippet body()}
  <span class="q">“{text}”</span>
  {#if scan && cropImg}<img class="ink" src={asset(cropImg.src)} alt={cropImg.alt} style:aspect-ratio="{cropImg.w} / {cropImg.h}" loading="lazy" />{/if}
  {#if who || speaker || pageScan || url || verify}
    <span class="meta">
      {#if speaker || who}<span class="who">{#if speaker}<Glyph name={speaker.glyph} size={22} />{/if}{#if who}<span>{who}</span>{/if}</span>{/if}
      {#if pageScan}<PageChip page={pageKey} />{:else if url}<PageChip {url} />{/if}
      {#if verify}<span class="vf" title="from the brief, not yet checked against the page">?</span>{/if}
    </span>
  {/if}
{/snippet}

<div class="quote" class:her class:inline>
  {#if pageScan}
    <button class="box" class:paged={scan && !cropImg} onclick={() => openView({ crop, page: pageKey, text, who })} title="Open the page">
      {#if scan && !cropImg}
        <img class="pg" src={asset(pageScan.thumb)} alt={pageScan.alt} style:aspect-ratio="{pageScan.w} / {pageScan.h}" loading="lazy" />
        <span class="txt">{@render body()}</span>
      {:else}
        {@render body()}
      {/if}
    </button>
  {:else if url}
    <a class="box" href={url} target="_blank" rel="noopener">{@render body()}</a>
  {:else}
    <span class="box">{@render body()}</span>
  {/if}
  {#if goTo}<button class="go" onclick={() => go(goTo)}>{goTo} · {stageById(goTo)?.name ?? goLabel} →</button>{/if}
</div>
<!-- ✏️ end of QUOTEM1 -->

<style>
  /* ✏️ STEP 16 · QUOTES1 · the quotation's look */
  /*    Italic words; her words in her red. */
  /*    ⬇ paste here ⬇ */
  .quote {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    width: 100%;
  }
  .box {
    display: block;
    width: 100%;
    text-align: left;
    color: var(--ink);
    text-decoration: none;
  }
  .q {
    display: block;
    font-style: italic;
    font-size: var(--t-body);
    line-height: 1.24;
  }
  .her .q {
    color: var(--her);
  }
  button.box:hover .q,
  a.box:hover .q {
    text-decoration: underline;
    text-decoration-color: var(--line);
    text-underline-offset: 5px;
  }
  /* the line itself, ink on the paper, under its words */
  .ink {
    display: block;
    width: 100%;
    height: auto;
    /* ✚ dark theme (8 Dec) · pictures */
    margin-top: 8px;
    filter: var(--ink-light);
    mix-blend-mode: var(--ink-blend); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  .paged {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .pg {
    flex: none;
    width: 96px;
    height: auto;
    /* ✚ dark theme (8 Dec) · pictures */
    filter: var(--photo);
    outline: 1px solid var(--line);
  }
  .txt {
    flex: 1;
    min-width: 0;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    margin-top: 6px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .who {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .vf {
    display: inline-grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 1.5px dashed var(--ink-4);
    font-style: normal;
  }
  /* inline: the source runs on after the words instead of under them */
  .inline .q,
  .inline .meta {
    display: inline;
  }
  .inline .meta {
    margin-left: 10px;
  }
  .inline .who {
    vertical-align: -4px;
  }
  .go {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-label);
    border-bottom: 1px solid var(--line);
  }
  /* ✏️ end of QUOTES1 */
</style>
