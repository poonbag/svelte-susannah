<!--
  Readings.svelte — where the archive disagrees with itself: for each question (her age, her
  name …), every answer the files give, and where each comes from.
-->
<script>
  // ✏️ STEP 16 · READ1 · groups of readings
  //    groups: a question, then every answer the archive gives with its source.
  //    ⬇ paste here ⬇
  import Essay from '../Essay.svelte'

  let { groups = [] } = $props()
  // ✏️ end of READ1
</script>

<!-- ✏️ STEP 16 · READM1 · draw them -->
<!--    One small table per question. -->
<!--    ⬇ paste here ⬇ -->
{#each groups as group}
  <div class="group">
    <p class="title">{group.title}</p>
    {#each group.rows as [reading, source]}
      <p class="row"><span>{reading}</span><span class="src"><Essay paras={source} size="cap" /></span></p>
    {/each}
  </div>
{/each}
<!-- ✏️ end of READM1 -->

<style>
  /* ✏️ STEP 16 · READS1 · their look */
  /*    Two columns: the reading, then where it comes from. */
  /*    ⬇ paste here ⬇ */
  .group {
    margin-bottom: 14px;
  }
  .title {
    margin-bottom: 6px;
    font-size: var(--t-cap);
    font-weight: 600;
  }
  .row {
    display: grid;
    grid-template-columns: minmax(120px, 36%) 1fr;
    gap: 20px;
    font-size: var(--t-label);
    line-height: 1.35;
  }
  .src {
    color: var(--ink-3);
  }
  .src :global(.essay) {
    margin: 0;
  }
  /* ✏️ end of READS1 */
</style>
