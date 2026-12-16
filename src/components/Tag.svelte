<!--
  Tag.svelte — a person, as a small name tag: their glyph in a box, then their name.
  The same tag everywhere, so a reader learns each person's sign. Her tag is red.
  Click a tag to light everything that person touches (and dim the rest); click again to let go.
-->
<script>
  // ✏️ STEP 11 · TAG1 · who, and how big
  //    The tag looks the person up in data.cast. `size` is 's' (in a panel) or 'm' (a heading).
  import { getContext } from 'svelte'
  import Glyph from './Glyph.svelte'

  let { id, size = 's', label = null, dates = false } = $props()
  const { data, ui, toggleFocus } = getContext('herMark')
  const person = $derived(data.cast[id] ?? { name: id, glyph: 'blank' })
  const lit = $derived(ui.focus?.kind === 'person' && ui.focus.id === id)

</script>

<!-- ✏️ STEP 11 · TAG2 · draw the tag -->
<!--    A button: the sign in a little box, then the name. Clicking it lights that person everywhere. -->
<button class="tag {size}" class:her={person.her} class:lit onclick={() => toggleFocus('person', id)} title="{person.name}{person.line ? ': ' + person.line : ''}">
  <span class="g"><Glyph name={person.glyph} size={size === 'm' ? 22 : 18} /></span>
  <span class="n">
    {label ?? person.name}{#if person.verify}<span class="verify" title="to verify">?</span>{/if}
    {#if dates && person.dates}<small>{person.dates}</small>{/if}
  </span>
</button>


<style>
  /* ✏️ STEP 11 · TAG3 · the tag's look */
  /*    The tag's border, her tag in red, and the lemon highlight when lit. */
  .tag {
    display: inline-flex;
    align-items: stretch;
    border: 1px solid var(--ink-3);
    background: var(--paper-hi);
    color: var(--ink);
    font-size: var(--t-label);
    line-height: 1.15;
    vertical-align: middle;
    transition: background 0.2s;
  }
  .tag:hover {
    background: var(--paper-lo);
  }
  .g {
    display: grid;
    place-content: center;
    padding: 0 6px;
    border-right: 1px solid var(--ink-3);
  }
  .n {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 3px 8px;
  }
  .s .n {
    white-space: nowrap; /* a small tag stays on one line */
  }
  .m {
    font-size: var(--t-body);
  }
  .m .n {
    padding: 5px 10px;
  }
  small {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .her {
    color: var(--her);
    border-color: var(--her);
  }
  .her .g {
    border-color: var(--her);
  }
  /* ✚ dark theme (8 Dec) · tags and dates highlighted in amber */
  .lit,
  .lit small {
    background: var(--look);
    color: var(--on-light);
  }
  .verify {
    display: inline-block;
    margin-left: 4px;
    padding: 0 3px;
    border: 1px dashed var(--ink-3);
    font-size: 0.75em;
    color: var(--ink-3);
  }

</style>
