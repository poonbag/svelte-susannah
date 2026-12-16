<!--
  Ink.svelte — a line of handwriting cut from a scan, ink only, on our paper. Click: the page it
  came from opens in the Viewer. `her` puts the caption in her red.
-->
<script>
  // ✏️ STEP 16 · INK1 · the crop and its size
  //    w is in pixels; h is a fraction of the track's height. Give one; the other follows the shape.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { crop, w = null, h = null, her = false, caption = null, page = null, label = null } = $props()
  const { data, asset, openView } = getContext('herMark')
  const ink = $derived(data.archive.crops[crop])
  // ✏️ end of INK1
</script>

<!-- ✏️ STEP 16 · INKM1 · draw the ink -->
<!--    mix-blend-mode: multiply (in the CSS) lets our paper colour show through the scan's white. -->
<!--    ⬇ paste here ⬇ -->
{#if ink}
  <figure class="ink">
    <button
      class="crop"
      style:width={w ? `${w}px` : `calc(${h} * var(--th) * ${ink.w / ink.h})`}
      style:aspect-ratio="{ink.w} / {ink.h}"
      onclick={() => openView({ crop, page: page ?? ink.page })}
      aria-label={label ?? ink.alt}
      title="Open the page"
    >
      <img src={asset(ink.src)} alt="" loading="lazy" />
    </button>
    {#if caption}<figcaption class:her>{caption}</figcaption>{/if}
  </figure>
{/if}
<!-- ✏️ end of INKM1 -->

<style>
  /* ✏️ STEP 16 · INKS1 · the ink's look */
  /*    --ink-light keeps the ink dark and the paper white, and --ink-blend (multiply) lets the white disappear into the wall. */ /* ✚ dark theme (8 Dec) · pictures */
  /*    ⬇ paste here ⬇ */
  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .crop {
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
    object-fit: contain;
    filter: var(--ink-light);
    mix-blend-mode: var(--ink-blend); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  figcaption {
    font-size: var(--t-chip);
    font-style: italic;
    color: var(--ink-3);
  }
  figcaption.her {
    color: var(--her);
  }
  /* ✏️ end of INKS1 */
</style>
