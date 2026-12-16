<!--
  PageGrid.svelte — every page of a file we hold, as a grid of thumbnails. Pages in her hand, or
  about her, are edged in red. Pages kept elsewhere are dashed boxes that link out (↗).
-->
<script>
  // ✏️ STEP 16 · GRID1 · the pages
  //    The page keys → the pages themselves, from the archive.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { pages = [], remote = [], hers = [], labels = true } = $props()
  const { data, asset, openView } = getContext('herMark')
  const scans = $derived(pages.map((key) => data.archive.pages[key]).filter(Boolean))
  // ✏️ end of GRID1
</script>

<!-- ✏️ STEP 16 · GRIDM1 · draw the grid -->
<!--    A thumbnail per page we hold (hers edged in red), a dashed ↗ box per page kept elsewhere. -->
<!--    ⬇ paste here ⬇ -->
<div class="grid">
  {#each scans as scan}
    <button class="pg" class:her={hers.includes(scan.key)} onclick={() => openView({ page: scan.key })} title="{scan.series} p. {scan.n}: {scan.title}">
      <img src={asset(scan.thumb)} alt="" loading="lazy" />
      {#if labels}<span>{scan.n}</span>{/if}
    </button>
  {/each}
  {#each remote as r}
    <a class="pg" href={r.url} target="_blank" rel="noopener" title={r.title}>
      <span class="away">↗</span>
      {#if labels}<span>{r.n}</span>{/if}
    </a>
  {/each}
</div>
<!-- ✏️ end of GRIDM1 -->

<style>
  /* ✏️ STEP 16 · GRIDS1 · its look */
  /*    Thumbnails sized from the track's height. */
  /*    ⬇ paste here ⬇ */
  .grid {
    --tw: clamp(26px, calc(0.064 * var(--th)), 46px); /* one thumbnail's width */
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .pg {
    width: var(--tw);
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: var(--t-chip);
    line-height: 1.1;
    color: var(--ink-3);
    text-align: center;
  }
  img,
  .away {
    display: block;
    width: 100%;
    height: calc(var(--tw) * 1.38);
    object-fit: cover;
    /* ✚ dark theme (8 Dec) · pictures */
    filter: var(--photo);
    outline: 1px solid var(--line);
  }
  .her img {
    outline: 3px solid var(--her);
  }
  .her span {
    color: var(--her);
  }
  .away {
    display: grid;
    place-items: center;
    outline: none;
    border: 1.5px dashed var(--ink-4);
  }
  /* ✏️ end of GRIDS1 */
</style>
