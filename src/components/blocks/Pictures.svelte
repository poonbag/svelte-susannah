<!--
  Pictures.svelte — found pictures (the plates in data/archive.json): grey, their edges falling
  away into the paper. Hover for the credit; click to see one big (the Viewer, step 17).
  Each picture's size is a fraction of the track's height (--th), so it scales with the window.
-->
<script>
  // ✏️ STEP 15 · PICS1 · look each picture up in the archive's plates
  //    A plate is { src, w, h, label, credit, license, alt }. If an item gives no width, we work
  //    it out from the picture's own shape: width = height × (w ÷ h).
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { items = [], caption = null, column = false } = $props()
  const { data, asset, openView } = getContext('herMark')

  const pictures = $derived(
    items
      .filter((item) => data.archive.plates[item.id]) // skip any picture that isn't in the archive
      .map((item) => {
        const plate = data.archive.plates[item.id]
        const width = item.round ? item.h : (item.w ?? (item.h * plate.w) / plate.h)
        return { ...item, plate, width }
      }),
  )
  // ✏️ end of PICS1
</script>

<!-- ✏️ STEP 15 · PICSM1 · draw the pictures -->
<!--    calc(0.3 * var(--th)) = 30% of the track's height. -->
<!--    ⬇ paste here ⬇ -->
<div class="pictures" class:column>
  {#each pictures as p}
    <button
      class="pic"
      class:round={p.round}
      class:doc={p.doc}
      style:width="calc({p.width} * var(--th))"
      style:height="calc({p.h} * var(--th))"
      onclick={() => openView({ plate: p.id })}
      title="{p.plate.label} · {p.plate.credit} · {p.plate.license}"
    >
      <img src={asset(p.plate.src)} alt={p.plate.alt ?? p.plate.label} loading="lazy" />
      {#if !p.round}
        <span class="credit">
          {#if p.n}<b>pl. {p.n}</b>{/if}
          <span>{p.plate.label}</span>
          <span class="dim">{p.plate.credit} · {p.plate.license}</span>
        </span>
        <span class="view">view</span>
      {/if}
    </button>
  {/each}
</div>
{#if caption}<p class="cap">{caption}</p>{/if}
<!-- ✏️ end of PICSM1 -->

<style>
  /* ✏️ STEP 15 · PICSS1 · the pictures' look: grey, feathered, credit on hover */
  /*    Grey and faded at the edges (mask-image); the credit slides in when you hover. */
  /*    ⬇ paste here ⬇ */
  .pictures {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .pictures.column {
    flex-direction: column;
  }
  .pic {
    position: relative;
    display: block;
    flex: none;
    overflow: hidden;
    cursor: zoom-in;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    /* ✚ dark theme (8 Dec) · pictures */
    filter: var(--photo);
    /* the edges fade into the dark */
    mask-image: radial-gradient(ellipse 66% 64% at 50% 50%, #000 52%, transparent 100%);
    transition: filter 0.3s;
  }
  /* ✚ dark theme (8 Dec) · pictures */
  .pic:hover img {
    filter: var(--photo) brightness(1.15);
  }
  .credit {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 24px 10px 8px;
    background: linear-gradient(transparent, color-mix(in srgb, var(--paper) 92%, transparent) 30%); /* ✚ dark theme (8 Dec) */
    font-size: var(--t-chip);
    line-height: 1.2;
    text-align: left;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .credit b {
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .dim {
    color: var(--ink-3);
  }
  .pic:hover .credit,
  .pic:focus-visible .credit {
    opacity: 1;
  }
  .view {
    position: absolute;
    right: 6px;
    top: 6px;
    padding: 0 6px;
    border: 1.5px solid var(--line);
    background: color-mix(in srgb, var(--paper) 72%, transparent); /* ✚ dark theme (8 Dec) */
    font-size: var(--t-chip);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    line-height: 24px;
    transition: opacity 0.2s;
  }
  .pic:hover .view {
    opacity: 0;
  }
  /* round: a medallion with a thin ink ring */
  .round {
    border-radius: 50%;
    box-shadow: 0 0 0 2px var(--ink);
  }
  .round img {
    mask-image: none;
  }
  /* a scan or a clipping: shown whole, never feathered, so no handwriting is lost */
  .doc img {
    object-fit: contain;
    /* ✚ dark theme (8 Dec) · pictures */
    mask-image: none;
    filter: var(--photo);
  }
  /* ✏️ end of PICSS1 */
</style>
