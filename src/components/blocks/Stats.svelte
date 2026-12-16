<!--
  Stats.svelte — a few big numbers, each with what it counts: an age, a total. Under a number
  there can be the same number in the file's own handwriting (a crop), or the signs of who said it.
-->
<script>
  // ✏️ STEP 16 · STATS1 · the numbers
  //    items: a big number, what it counts, and (sometimes) the same number in handwriting.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'

  let { items = [] } = $props()
  const { data, asset, openView } = getContext('herMark')
  // ✏️ end of STATS1
</script>

<!-- ✏️ STEP 16 · STATSM1 · draw the numbers -->
<!--    One column per number. -->
<!--    ⬇ paste here ⬇ -->
<div class="stats">
  {#each items as item}
    {@const ink = item.crop ? data.archive.crops[item.crop] : null}
    <div class="stat" class:her={item.her} title={item.title}>
      <span class="n">{item.n}</span>
      <span class="label">
        {#each item.glyphs ?? [] as g}<Glyph name={g} size={18} />{/each}
        {item.label}
      </span>
      {#if ink}
        <button class="ink" onclick={() => openView({ crop: item.crop, page: ink.page })} title="Open the page">
          <img src={asset(ink.src)} alt={ink.alt} style:aspect-ratio="{ink.w} / {ink.h}" loading="lazy" />
        </button>
      {/if}
    </div>
  {/each}
</div>
<!-- ✏️ end of STATSM1 -->

<style>
  /* ✏️ STEP 16 · STATSS1 · the numbers' look */
  /*    Big Bodoni numbers; hers in red. */
  /*    ⬇ paste here ⬇ */
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 14px 28px;
  }
  .stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .n {
    font-family: var(--display);
    font-size: var(--t-num);
    font-weight: 900;
    line-height: 0.95;
  }
  .her .n {
    color: var(--her);
  }
  .label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .ink img {
    display: block;
    width: 110px;
    /* ✚ dark theme (8 Dec) · pictures */
    height: auto;
    filter: var(--ink-light);
    mix-blend-mode: var(--ink-blend); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  /* ✏️ end of STATSS1 */
</style>
