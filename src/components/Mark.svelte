<!--
  Mark.svelte — one verification mark, a tiny raised letter after its sentence:
  V (cobalt) a page says it · U (grey) a tree or an inference · F (magenta) invented.
  Hover it and its note appears (the title attribute is the browser's own tooltip).
-->
<script>
  // ✏️ STEP 5 · MARK1 · a mark's letters and its tooltip
  //    The letters (V, U, F) and the note shown when you hover.
  import { markTitle } from '../lib/marks.js'

  let { letters = ['V'], note = '', label = '' } = $props()
  const title = $derived(markTitle(letters, note, label))

  // ✏️ end of MARK1
</script>

<!-- ✏️ STEP 5 · MARK2 · draw the letters -->
<!--    One small raised letter per mark, with a slash between two. -->
<sup class="mark" {title}>{#each letters as letter, i}{#if i}<span class="slash">/</span>{/if}<span class={letter.toLowerCase()}>{letter}</span>{/each}</sup>

<!-- ✏️ end of MARK2 -->

<style>
  /* ✏️ STEP 5 · MARK3 · the mark's look */
  /*    V in the record's blue, U in grey, F in magenta. */
  .mark {
    display: inline-block;
    margin: 0 0.1em 0 0.16em;
    font-family: var(--serif);
    font-style: normal;
    font-weight: 700;
    font-size: 0.6em;
    line-height: 1;
    vertical-align: 0.6em;
    cursor: help;
    white-space: nowrap;
  }
  .v {
    color: var(--mark-v);
  }
  .u {
    color: var(--mark-u);
  }
  .f {
    color: var(--mark-f);
  }
  .slash {
    color: var(--ink-4);
    font-weight: 400;
  }

  /* ✏️ end of MARK3 */
</style>
