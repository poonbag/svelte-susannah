<!--
  PageScan.svelte — a whole page of a file, never cropped, the lines worth reading lit in lemon
  (the boxes in archive.lit, measured on the scan as fractions of the page). Click: the Viewer.
-->
<script>
  // ✏️ STEP 16 · SCAN1 · the page, its paper, and its lit lines
  //    Some pages have a cleaned-up "paper" version (the background evened out); we prefer it.
  //    A lit box is [left, top, right, bottom], each 0–1 of the page, so it fits at any size.
  //    text and who aren't shown here: they go to the Viewer, which prints them under the page.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { page, h = 0.9, crop = null, text = '', who = '' } = $props()
  const { data, asset, openView } = getContext('herMark')
  const scan = $derived(data.archive.pages[page])
  const boxes = $derived(data.archive.lit[page] ?? [])
  const ratio = $derived(scan?.paper ? scan.paper.w / scan.paper.h : scan ? scan.w / scan.h : 0.7)
  // ✏️ end of SCAN1
</script>

<!-- ✏️ STEP 16 · SCANM1 · draw the page -->
<!--    The page at its true shape (aspect-ratio), the lit lines laid over it, its reference in the corner. -->
<!--    ⬇ paste here ⬇ -->
{#if scan}
  <figure class="scan">
    <button
      class="page"
      style:height="calc({h} * var(--th))"
      style:aspect-ratio={ratio}
      onclick={() => openView({ page, crop, text, who })}
      aria-label="{scan.series} p. {scan.n}, {scan.title}: open the page"
      title="Open the page"
    >
      <img src={asset(scan.paper?.src ?? scan.src)} alt={scan.alt} loading="lazy" />
      {#each boxes as [x0, y0, x1, y1]}
        <span class="lit" style:left="{x0 * 100}%" style:top="{y0 * 100}%" style:width="{(x1 - x0) * 100}%" style:height="{(y1 - y0) * 100}%"></span>
      {/each}
      <span class="ref">{scan.series} · p. {scan.n}</span>
    </button>
  </figure>
{/if}
<!-- ✏️ end of SCANM1 -->

<style>
  /* ✏️ STEP 16 · SCANS1 · the page's look */
  /*    The highlighter: lemon boxes, blended under the ink. */
  /*    ⬇ paste here ⬇ */
  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 100%;
  }
  .page {
    position: relative;
    display: block;
    max-width: 100%;
    cursor: zoom-in;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    /* ✚ dark theme (8 Dec) · pictures */
    filter: var(--photo);
    box-shadow: 0 0 0 1px var(--line);
  }
  .page:hover img {
    filter: var(--photo) brightness(1.12);
  }
  /* the highlighter: lemon, under the ink */
  .lit {
    position: absolute;
    background: var(--look);
    mix-blend-mode: multiply;
    opacity: 0.62;
    pointer-events: none;
  }
  .ref {
    position: absolute;
    right: 6px;
    bottom: 6px;
    padding: 0 6px;
    background: color-mix(in srgb, var(--paper) 86%, transparent); /* ✚ dark theme (8 Dec) */
    font-size: var(--t-chip);
    line-height: 1.5;
    color: var(--ink-2);
  }
  /* ✏️ end of SCANS1 */
</style>
