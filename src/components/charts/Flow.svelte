<!--
  Flow.svelte — how a pension claim moved: eight steps of paper, left to right, each with who
  did it, what they wrote, where, and the example from her family's files; under it, the money's
  path back home. CSS grid lines the boxes up; the arrows are drawn with ::after.
-->
<script>
  // ✏️ STEP 24 · FLOW1 · the steps and the money
  //    lanes: the two rows' names; steps: the paper's eight stops; money: its four.
  //    ⬇ paste here ⬇
  let { lanes = ['the paper', 'the money'], steps = [], money = [] } = $props()
  // ✏️ end of FLOW1
</script>

<!-- ✏️ STEP 24 · FLOWM1 · two rows: the paper, then the money -->
<!--    An <ol> per row; CSS grid lines the steps up in columns. -->
<!--    ⬇ paste here ⬇ -->
<figure class="flow">
  <p class="lane">{lanes[0]}</p>
  <ol class="steps">
    {#each steps as s, i}
      <li class="actor"><span class="n">{s.step}</span>{s.actor}</li>
      <li class="doc" class:last={i === steps.length - 1} title={s.what}>{s.document}</li>
      <li class="where">{s.where}</li>
      <li class="example">{s.example}</li>
    {/each}
  </ol>
  <p class="lane">{lanes[1]}</p>
  <ol class="money">
    {#each money as [at, what], i}<li class:last={i === money.length - 1}><b>{at}</b><span>{what}</span></li>{/each}
  </ol>
</figure>
<!-- ✏️ end of FLOWM1 -->

<style>
  /* ✏️ STEP 24 · FLOWS1 · the flow's look */
  /*    Boxes, arrows drawn with ::after, and a phone layout that stacks. */
  /*    ⬇ paste here ⬇ */
  .flow {
    margin: 0;
    width: max(1100px, calc(1600 * var(--k))); /* wide: eight steps side by side */
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .lane {
    font-size: var(--t-chip);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  /* four rows, filled column by column, so the boxes line up across */
  .steps {
    display: grid;
    grid-template-rows: repeat(4, auto);
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    column-gap: 30px;
    row-gap: 6px;
  }
  .actor {
    align-self: end;
    display: flex;
    align-items: baseline;
    gap: 6px;
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-2);
    line-height: 1.2;
  }
  .n {
    font-family: var(--display);
    font-weight: 800;
    font-size: calc(var(--t-cap) * 1.15);
    color: var(--ink);
  }
  .doc {
    position: relative;
    padding: 8px 10px;
    border: 1.5px solid var(--ink);
    background: var(--paper-hi);
    font-size: var(--t-label);
    line-height: 1.2;
  }
  .doc:not(.last)::after {
    content: '→';
    position: absolute;
    right: -26px;
    top: 50%;
    translate: 0 -50%;
  }
  .where {
    font-style: italic;
    font-size: var(--t-chip);
    line-height: 1.25;
    color: var(--ink-2);
  }
  .example {
    padding-top: 4px;
    border-top: 1px solid var(--line);
    font-size: var(--t-chip);
    line-height: 1.3;
    color: var(--ink-3);
  }
  .money {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    column-gap: 30px;
    padding-top: 8px;
    border-top: 1.5px dashed var(--ink);
  }
  .money li {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: var(--t-chip);
    line-height: 1.25;
    color: var(--ink-3);
  }
  .money b {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-cap);
    color: var(--ink);
  }
  .money li:not(.last)::after {
    content: '→';
    position: absolute;
    right: -24px;
    top: 0;
    color: var(--ink);
  }
  /* ✚ responsive (8 Dec) · the other @media rules */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .flow {
      width: auto;
    }
    .steps {
      grid-template-rows: none;
      grid-auto-flow: row;
      grid-template-columns: minmax(0, 1fr);
    }
    .doc::after,
    .money li::after {
      content: none !important;
    }
    .money {
      grid-template-columns: minmax(0, 1fr);
      row-gap: 8px;
    }
  }
  /* ✏️ end of FLOWS1 */
</style>
