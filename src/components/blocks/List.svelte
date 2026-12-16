<!--
  List.svelte — every kind of list in the story, from one component. The `style` decides the
  look: rows (a key, a line, a small note), dates (coloured years), stairs (the pension acts,
  each a step up), icons, fees, chain (who knew whom), inline, days, line (a line of descent),
  lines, people. An item can carry a person (tag), a date (event), a link (url) or a mark.
-->
<script>
  // ✏️ STEP 15 · LIST1 · a list's items and its style
  //    Every item is an object; most keys are optional, so the markup checks before drawing each.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Essay from '../Essay.svelte'
  import Tag from '../Tag.svelte'
  import Glyph from '../Glyph.svelte'

  let { items = [], style = 'rows' } = $props()
  const { ui, toggleFocus } = getContext('herMark')
  const litEvent = $derived(ui.focus?.kind === 'event' ? ui.focus.id : null)
  // ✏️ end of LIST1
</script>

<!-- ✏️ STEP 15 · LISTM1 · draw the list -->
<!--    style:padding-left makes the stairs: item i moves i × 26px to the right. -->
<!--    ⬇ paste here ⬇ -->
<ol class="list {style}">
  {#each items as item, i}
    <li
      class:her={item.her}
      class:big={item.big}
      class:end={item.end}
      class:picked={item.event && item.event === litEvent}
      style:padding-left={style === 'stairs' ? `${i * 26}px` : null}
      style:--tone={item.tone ? `var(--${item.tone})` : null}
    >
      {#if item.glyph}<span class="icon"><Glyph name={item.glyph} size={22} /></span>{/if}
      {#if item.days}<span class="icon days">{item.days}</span>{/if}
      {#if item.arrow}<span class="arrow">→ <Essay paras={item.arrow} size="cap" /></span>{/if}
      {#if item.k}
        {#if item.event}
          <button class="k" onclick={() => toggleFocus('event', item.event)}>{item.k}</button>
        {:else}
          <b class="k">{item.k}</b>
        {/if}
      {/if}
      {#if item.tag && style !== 'stairs'}<Tag id={item.tag} label={item.tagLabel} />{/if}
      {#if item.t}
        {#if item.url}
          <a class="t" href={item.url} target="_blank" rel="noopener">{item.t} ↗</a>
        {:else}
          <span class="t"><Essay paras={item.t} size="cap" /></span>
        {/if}
      {/if}
      {#if item.s}<small>{item.s}</small>{/if}
      {#if item.url && !item.t}<a href={item.url} target="_blank" rel="noopener">↗</a>{/if}
      {#if item.tag && style === 'stairs'}
        <span class="who"><Tag id={item.tag} />{#if item.tagNote}<small>{item.tagNote}</small>{/if}</span>
      {/if}
    </li>
  {/each}
</ol>
<!-- ✏️ end of LISTM1 -->

<style>
  /* ✏️ STEP 15 · LISTS1 · the list styles */
  /*    One look per list style: rows, dates, stairs, icons, fees, chain, inline, days, line, lines, people. */
  /*    ⬇ paste here ⬇ */
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: var(--t-cap);
  }
  li {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }
  li :global(.essay) {
    display: inline;
    margin: 0;
  }
  .k {
    flex: none;
    font-weight: 700;
    text-align: left;
  }
  button.k:hover {
    color: var(--her);
  }
  small {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  a {
    color: inherit;
    border-bottom: 1px solid var(--line);
  }
  .icon {
    flex: none;
    align-self: center;
    display: grid;
    place-items: center;
    width: 30px;
  }
  .days {
    font-family: var(--display);
    font-weight: 900;
    font-size: var(--t-head-s);
  }
  .picked .k,
  .picked .t {
    /* ✚ dark theme (8 Dec) · tags and dates highlighted in amber */
    background: var(--look); /* the date you clicked, highlighted */
    color: var(--on-light);
  }

  /* rows: key | text | note, ruled */
  .rows li {
    flex-wrap: wrap;
    padding-bottom: 5px;
    border-bottom: 1px solid var(--line);
  }
  .rows .k {
    min-width: 7em;
  }
  /* dates: the year big, in its colour */
  .dates .k {
    min-width: 3.2em;
    font-family: var(--display);
    font-weight: 900;
    font-size: var(--t-head-s);
    color: var(--tone, var(--ink));
  }
  .dates .big .k {
    font-size: var(--t-num);
  }
  /* stairs: each act a step up and to the right */
  .stairs {
    gap: 0;
  }
  .stairs li {
    align-items: center;
    height: 44px;
    border-left: 1px solid var(--line);
    border-bottom: 1px solid var(--ink);
  }
  .stairs .k {
    padding-left: 6px;
    font-family: var(--display);
    font-weight: 800;
  }
  .stairs .t {
    white-space: nowrap;
    color: var(--ink-2);
  }
  .who {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    padding-right: 6px;
  }
  /* icons: a glyph, then a line */
  .icons li {
    align-items: center;
  }
  /* fees: who was paid */
  .fees .k {
    min-width: 2.6em;
    font-family: var(--display);
    font-weight: 900;
  }
  .fees .her {
    color: var(--her);
  }
  /* chain: a tag, then "knew" → a tag, then "his son" → a tag */
  .chain {
    gap: 8px;
  }
  .chain li {
    align-items: center;
  }
  .chain .k {
    font-weight: 400;
    font-style: italic;
    color: var(--ink-3);
  }
  /* inline: one line, dotted */
  .inline {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: var(--t-chip);
  }
  /* days: the weekday and date, then the line */
  .days li {
    flex-direction: column;
    gap: 2px;
  }
  .days .k {
    font-family: var(--display);
    font-weight: 800;
  }
  /* line: a line of descent, each generation an arrow on */
  .line {
    max-width: 40em;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px 10px;
    font-size: var(--t-chip);
    line-height: 1.35;
    color: var(--ink-2);
  }
  .line li {
    display: inline-flex;
  }
  .arrow {
    white-space: nowrap;
    color: var(--ink);
  }
  .line .end .t {
    font-weight: 600;
    color: var(--ink);
  }
  /* lines: plain lines, a little apart */
  .lines {
    gap: 0.6em;
    max-width: 40em;
  }
  /* people: a glyph, then a bold name and their line */
  .people li {
    align-items: flex-start;
  }
  .people .her :global(strong) {
    color: var(--her);
  }
  /* ✏️ end of LISTS1 */
</style>
