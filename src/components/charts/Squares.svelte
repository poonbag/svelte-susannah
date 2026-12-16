<!--
  Squares.svelte — one square per thing, so you can count them with your eyes:
  · rows: a date, then a square per newspaper page fetched for it (each a link), then the paper
  · columns: every file in the archive that names one day, stacked by state; hers alone in red
  · big: a single row of large empty squares (eight fathers, no names kept)
  Point at a square and its description shows underneath.
-->
<script>
  // ✏️ STEP 22 · SQ1 · which layout, and what the pointer is on
  //    rows, columns or one big row; pointedAt is the square under the pointer.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { rows = null, columns = null, big = false, hint = '', aria = '' } = $props()
  const { openView } = getContext('herMark')
  let pointedAt = $state('') // the title of the square under the pointer

  const tallest = $derived(columns ? Math.max(...columns.map((c) => c.items.length)) : 0)
  // ✏️ end of SQ1
</script>

<!-- ✏️ STEP 22 · SQM1 · draw the squares -->
<!--    A square that links somewhere is an <a>; hers opens the page in the Viewer; a blank is just a box. -->
<!--    ⬇ paste here ⬇ -->
{#snippet square(item)}
  {#if item.page}
    <button class="sq her" title={item.title} aria-label={item.title} onclick={() => openView({ page: item.page })} onpointerenter={() => (pointedAt = item.title)} onpointerleave={() => (pointedAt = '')}></button>
  {:else if item.url}
    <a class="sq" class:her={item.hers} href={item.url} target="_blank" rel="noopener" title={item.title} aria-label={item.title} onpointerenter={() => (pointedAt = item.title)} onpointerleave={() => (pointedAt = '')}></a>
  {:else}
    <span class="sq" class:blank={item.blank} role="img" aria-label={item.title} title={item.title} onpointerenter={() => (pointedAt = item.title)} onpointerleave={() => (pointedAt = '')}></span>
  {/if}
{/snippet}

<figure class="squares" class:big aria-label={aria || null}>
  {#if columns}
    <div class="columns" style:--tallest={tallest}>
      {#each columns as column, i}
        <div class="column">
          <div class="stack">{#each column.items as item}{@render square(item)}{/each}</div>
          <span class="label" class:first={i === 0}>{column.label}</span>
        </div>
      {/each}
    </div>
  {:else}
    <ol class="rows">
      {#each rows as row}
        <li class:here={row.here} title={row.title}>
          {#if row.label}<span class="date">{row.label}</span>{/if}
          <span class="line">{#each row.items as item}{@render square(item)}{/each}</span>
          {#if row.text}<span class="paper">{row.text}</span>{/if}
        </li>
      {/each}
    </ol>
  {/if}
  {#if columns || hint}<figcaption>{pointedAt || hint}</figcaption>{/if}
</figure>
<!-- ✏️ end of SQM1 -->

<style>
  /* ✏️ STEP 22 · SQS1 · the squares' look */
  /*    Little squares: links in blue, hers red, blanks dashed. */
  /*    ⬇ paste here ⬇ */
  figure {
    margin: 0;
    --cell: 14px;
  }
  .big {
    --cell: 30px;
  }
  .sq {
    display: block;
    flex: none;
    width: var(--cell);
    height: var(--cell);
    background: var(--ring-scribble);
  }
  .here .sq,
  a.sq,
  button.sq {
    background: var(--record);
  }
  a.sq:hover {
    background: var(--ink);
  }
  .sq.her {
    background: var(--her);
  }
  .sq.blank {
    background: none;
    border: 1.5px dashed var(--ink-3);
  }
  .rows {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 11.5px;
    line-height: 1.25;
    color: var(--ink-3);
  }
  .rows li {
    display: grid;
    grid-template-columns: 6.5em auto 1fr;
    align-items: center;
    gap: 8px;
  }
  .rows li.here {
    color: var(--ink);
  }
  .big .rows li {
    grid-template-columns: auto;
  }
  .line {
    display: flex;
    gap: 3px;
  }
  .big .line {
    flex-wrap: wrap;
    gap: 8px;
  }
  .paper {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-style: italic;
  }
  .columns {
    display: flex;
    align-items: flex-end;
    gap: 8px;
  }
  .column {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .stack {
    display: flex;
    flex-direction: column-reverse;
    gap: 3px;
    --cell: 18px;
  }
  .label {
    font-size: 11px;
    color: var(--ink-3);
  }
  .label.first {
    color: var(--her);
    font-weight: 700;
  }
  figcaption {
    min-height: 2.6em;
    max-width: 30em;
    margin-top: 8px;
    font-size: var(--t-chip);
    line-height: 1.3;
    color: var(--ink-3);
  }
  /* ✏️ end of SQS1 */
</style>
