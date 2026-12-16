<!--
  RingChart.svelte — a circle of dots, one per file: every file that names the same day.
  Hers is red and sits at twelve o'clock. The count is written in the middle. Point at a dot
  for the file's name; click it to open the page (hers in the Viewer, the rest at the Archives).
-->
<script>
  // ✏️ STEP 23 · RC1 · place each dot round the circle
  //    Dot i of n sits at angle i/n × 360°. cos and sin turn an angle into x and y.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { items = [], center = '', sub = '', size = 180 } = $props()
  const { openView } = getContext('herMark')

  const DOT = 6
  const middle = $derived(size / 2)
  const radius = $derived(size / 2 - DOT - 2)
  const ordered = $derived([...items.filter((t) => t.hers), ...items.filter((t) => !t.hers)]) // hers first = at the top
  const place = (i) => {
    const angle = ((i / ordered.length) * 360 - 90) * (Math.PI / 180) // -90°: start at twelve o'clock
    return [middle + radius * Math.cos(angle), middle + radius * Math.sin(angle)]
  }
  // ✏️ end of RC1
</script>

<!-- ✏️ STEP 23 · RCM1 · draw the circle -->
<!--    A dot per file round a circle; a link for files at the Archives; the count in the middle. -->
<!--    ⬇ paste here ⬇ -->
<div class="ring" style:width="{size}px" style:height="{size}px">
  <svg width={size} height={size} viewBox="0 0 {size} {size}" role="group" aria-label="{items.length} files{center ? ': ' + center : ''}">
    {#each ordered as item, i}
      {@const [x, y] = place(i)}
      {#if item.url}
        <a href={item.url} target="_blank" rel="noopener" aria-label={item.name}><title>{item.name}</title><circle cx={x} cy={y} r={DOT} /></a>
      {:else}
        <g role="button" tabindex="-1" aria-label={item.name} onclick={() => item.page && openView({ page: item.page })} onkeydown={() => {}}>
          <title>{item.name}</title><circle class:her={item.hers} cx={x} cy={y} r={DOT} />
        </g>
      {/if}
    {/each}
  </svg>
  {#if center}<p class="centre"><b style:font-size="{Math.round(size * 0.3)}px">{center}</b>{#if sub}<span>{sub}</span>{/if}</p>{/if}
</div>
<!-- ✏️ end of RCM1 -->

<style>
  /* ✏️ STEP 23 · RCS1 · the circle's look */
  /*    Dots in the record's blue, hers red; they grow when you point at them. */
  /*    ⬇ paste here ⬇ */
  .ring {
    position: relative;
    flex: none;
  }
  svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
  circle {
    fill: var(--record);
    cursor: pointer;
    transition: r 0.15s;
  }
  circle:hover {
    r: 8px;
  }
  circle.her {
    fill: var(--her);
  }
  .centre {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  b {
    font-family: var(--display);
    font-weight: 900;
    line-height: 0.9;
  }
  span {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  /* ✏️ end of RCS1 */
</style>
