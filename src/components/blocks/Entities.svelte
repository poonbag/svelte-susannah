<!--
  Entities.svelte — every date a computer "tagger" found in her two files (205 of them), grouped
  by page, in a list that scrolls. Plain dates upright, events in italic, named events in small
  capitals. The text is the machine's reading of the scan, misreadings and all.
-->
<script>
  // ✏️ STEP 16 · ENT1 · counts, groups, and the scan's superscripts
  //    The scans' text writes "Octo<sup>r</sup>": parts() splits that into [text, isSuperscript]
  //    pairs so we can draw a real <sup> without trusting raw HTML ({@html} is risky).
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import PageChip from './PageChip.svelte'

  let { counts = [], groups = [] } = $props()
  const { openView } = getContext('herMark')

  const parts = (text) => text.split(/(<sup>.*?<\/sup>)/).filter(Boolean).map((p) => (p.startsWith('<sup>') ? [p.slice(5, -6), true] : [p, false]))
  const KIND = { calendar_date: 'a date', temporal_event: 'a temporal event', named_event: 'a named event' }
  // ✏️ end of ENT1
</script>

<!-- ✏️ STEP 16 · ENTM1 · draw the counts and the scrolling list -->
<!--    tabindex="0" lets a keyboard user focus the list and scroll it with the arrow keys. -->
<!--    ⬇ paste here ⬇ -->
<div class="entities">
  <p class="counts">{#each counts as [n, label]}<span><b>{n}</b> {label}</span>{/each}</p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="list" tabindex="0" role="region" aria-label="Every dated entity in her two files, by file and page">
    {#each groups as group}
      <section>
        {#if group.page}
          <button class="pg" onclick={() => openView({ page: group.page })} title="Open the page"><PageChip page={group.page} /></button>
        {:else}
          <a class="pg" href={group.url} target="_blank" rel="noopener" title="{group.series} p. {group.n} at the National Archives">{group.series} p. {group.n} ↗</a>
        {/if}
        <ul>
          {#each group.items as [kind, text]}
            <li class={kind} title={KIND[kind]}>{#each parts(text) as [piece, sup]}{#if sup}<sup>{piece}</sup>{:else}{piece}{/if}{/each}</li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
  <p class="key"><span>a date</span><span class="temporal_event">a temporal event</span><span class="named_event">a named event</span></p>
</div>
<!-- ✏️ end of ENTM1 -->

<style>
  /* ✏️ STEP 16 · ENTS1 · its look */
  /*    The list scrolls inside the panel; events italic, named events in small capitals. */
  /*    ⬇ paste here ⬇ */
  .entities {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .counts,
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    font-size: var(--t-chip);
    color: var(--ink-2);
  }
  .counts b {
    font-family: var(--display);
    font-weight: 800;
    font-size: 1.25em;
    color: var(--ink);
  }
  .list {
    flex: 1;
    min-height: 0;
    max-height: calc(var(--th) * 0.7);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-right: 6px;
    border-top: 1.5px solid var(--line);
    border-bottom: 1.5px solid var(--line);
    scrollbar-width: thin;
  }
  section {
    display: grid;
    grid-template-columns: 6.4em 1fr;
    gap: 8px;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
  }
  .pg {
    align-self: start;
    font-size: var(--t-chip);
    color: var(--ink-3);
    text-align: left;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    font-size: var(--t-cap);
    line-height: 1.3;
  }
  .temporal_event {
    font-style: italic;
  }
  .named_event {
    font-variant-caps: all-small-caps;
    letter-spacing: 0.04em;
  }
  sup {
    font-size: 0.66em;
    line-height: 0;
  }
  /* ✏️ end of ENTS1 */
</style>
