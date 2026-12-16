<!--
  Essay.svelte — paragraphs of the story, with their verification marks drawn, never dropped.
  Give it one string or an array of strings; it splits each with tokens() from marks.js.
-->
<script>
  // ✏️ STEP 5 · ESSAY1 · turn each paragraph into tokens
  //    Takes one paragraph or a list of them; `size` picks the type size.
  import Mark from './Mark.svelte'
  import { tokens } from '../lib/marks.js'

  // paras: a string or an array of strings · size: 'essay' (the story column), 'cap' (a caption) or 'big'
  // blank: where the numbers still to come ([n]) will come from, for their tooltip
  // onref: what a pointer to a panel ("[C13 exploded view]") does when clicked; a stage passes one in
  let { paras = [], size = 'essay', blank = '', onref = null } = $props()
  const list = $derived((Array.isArray(paras) ? paras : [paras]).filter(Boolean))

  $inspect(list)
</script>

<!-- ✏️ STEP 5 · ESSAY2 · draw each token: text, mark, blank, to-verify, note -->
<!--    {#each} loops over the paragraphs, then over each paragraph's tokens; {#if} picks how to draw each. -->
{#each list as para}
  <p class="essay {size}">
    {#each tokens(para) as k}
      {#if k.t === 'text'}
        {#if k.strong}<strong class:fiction={k.fiction}>{k.s}</strong>{:else if k.lit}<span class="lit">{k.s}</span>{:else if k.em}<em class:fiction={k.fiction}>{k.s}</em>{:else if k.code}<span class="code">{k.s}</span>{:else if k.fiction}<span class="fiction">{k.s}</span>{:else}{k.s}{/if}
      {:else if k.t === 'mark'}
        {#if k.label}<span class="label">{k.label}</span>{/if}<Mark letters={k.letters} note={k.note} label={k.opens ? 'what follows' : ''} />
      {:else if k.t === 'blank'}
        <span class="blank" title={blank ? `a number still to come (${blank})` : 'a number still to come'}>[n]</span>
      {:else if k.t === 'ref' && onref}
        <button class="ref" onclick={() => onref(k.s)}>[{k.s} →]</button>
      {:else if k.t === 'verify'}
        <span class="verify" title="to verify: {k.note}">?</span>
      {:else}
        <span class="note" title="the drafter’s note">[{k.s}]</span>
      {/if}
    {/each}
  </p>
{/each}

<!-- ✏️ end of ESSAY2 -->

<style>
  /* ✏️ STEP 5 · ESSAY3 · the paragraphs' look */
  /*    The marks' colours and the paragraph sizes. */
  .essay {
    margin: 0 0 0.8em;
    font-family: var(--serif);
    color: var(--ink);
    text-wrap: pretty;
  }
  .essay:last-child {
    margin-bottom: 0;
  }
  .essay.essay {
    font-size: var(--t-body);
    line-height: 1.5;
  }
  .essay.cap {
    font-size: var(--t-cap);
    line-height: 1.38;
    color: var(--ink-2);
  }
  .essay.big {
    font-size: var(--t-slot);
    line-height: 1.3;
  }
  /* what is invented is set in italic, so it reads as a different voice */
  .fiction {
    font-style: italic;
  }
  .label {
    font-size: 0.72em;
    font-variant: small-caps;
    color: var(--ink-3);
  }
  .code {
    font-size: 0.86em;
    letter-spacing: 0.02em;
    color: var(--ink-3);
  }
  .blank {
    padding: 0 0.15em;
    border: 1px dashed var(--ink-4);
    font-size: 0.8em;
    color: var(--ink-3);
    cursor: help;
  }
  .verify {
    display: inline-grid;
    place-content: center;
    width: 1.05em;
    height: 1.15em;
    margin: 0 0.15em;
    border: 1px dashed var(--ink-3);
    font-size: 0.75em;
    line-height: 1;
    color: var(--ink-3);
    vertical-align: 0.15em;
    cursor: help;
  }
  .note {
    font-size: 0.82em;
    color: var(--ink-3);
  }
  .ref {
    font-size: 0.82em;
    color: var(--ink-2);
    border-bottom: 1px solid var(--line);
  }
  .ref:hover {
    color: var(--ink);
  }

  /* ✏️ end of ESSAY3 */
</style>
