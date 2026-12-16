<!--
  Credits.svelte — every found picture in the story, small, with what it shows, who made it and
  its licence (a link to where it came from). Click a picture to see it big.
-->
<script>
  // ✏️ STEP 16 · CRED1 · the plates to credit
  //    Look each picture up by its id in the archive's plates.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { ids = [] } = $props()
  const { data, asset, openView } = getContext('herMark')
  const plates = $derived(ids.filter((id) => data.archive.plates[id]).map((id) => ({ id, ...data.archive.plates[id] })))
  // ✏️ end of CRED1
</script>

<!-- ✏️ STEP 16 · CREDM1 · draw the list -->
<!--    One row per picture: small, its label, its credit and licence. -->
<!--    ⬇ paste here ⬇ -->
<ul class="credits">
  {#each plates as plate}
    <li>
      <button onclick={() => openView({ plate: plate.id })} title="See it big"><img src={asset(plate.src)} alt={plate.alt ?? plate.label} loading="lazy" /></button>
      <span>{plate.label}{#if plate.shows} <i class="s">— shows {plate.shows}</i>{/if}</span>
      <span class="s">{plate.credit} · {#if plate.url}<a href={plate.url} target="_blank" rel="noopener">{plate.license} ↗</a>{:else}{plate.license}{/if}</span>
    </li>
  {/each}
</ul>
<!-- ✏️ end of CREDM1 -->

<style>
  /* ✏️ STEP 16 · CREDS1 · its look */
  /*    A three-column grid per row. */
  /*    ⬇ paste here ⬇ */
  .credits {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: grid;
    grid-template-columns: 92px 1fr minmax(120px, 36%);
    align-items: center;
    gap: 14px;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
    font-size: var(--t-label);
  }
  img {
    display: block;
    width: 92px;
    height: 70px;
    object-fit: cover;
    /* ✚ dark theme (8 Dec) · pictures */
    filter: var(--photo);
  }
  .s {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  a {
    color: inherit;
    border-bottom: 1px solid var(--line);
  }
  /* ✏️ end of CREDS1 */
</style>
