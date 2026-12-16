<!--
  Cards.svelte — a row of cards that scrolls sideways: the ring, seven times, as it was drawn
  and redrawn, each with its date, its file, what changed and why it was dropped.
-->
<script>
  // ✏️ STEP 16 · CARDS1 · the cards
  //    items: one card each — a picture (or none), a date, a file name, what changed, why it was dropped.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { items = [] } = $props()
  const { asset } = getContext('herMark')
  // ✏️ end of CARDS1
</script>

<!-- ✏️ STEP 16 · CARDSM1 · draw them -->
<!--    A card with no picture gets a little drawn ring instead (an SVG of two circles). -->
<!--    ⬇ paste here ⬇ -->
<ol class="cards">
  {#each items as card}
    <li>
      {#if card.img}
        <img src={asset(card.img)} alt="{card.sub}, {card.title}" loading="lazy" />
      {:else}
        <svg class="none" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38" /><circle cx="50" cy="50" r="26" /><path d="M50 12 V4 M50 88 V96" /></svg>
      {/if}
      <p class="d">{card.title}</p>
      <p class="f">{card.sub}</p>
      <p>{card.text}</p>
      {#if card.note}<p class="w"><span>{card.note[0]}</span> {card.note[1]}</p>{/if}
    </li>
  {/each}
</ol>
<!-- ✏️ end of CARDSM1 -->

<style>
  /* ✏️ STEP 16 · CARDSS1 · their look */
  /*    Cards in a row that scrolls sideways. */
  /*    ⬇ paste here ⬇ */
  .cards {
    display: flex;
    gap: 22px;
    margin: 0;
    padding: 0 0 8px;
    list-style: none;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  li {
    flex: none;
    width: max(200px, calc(300 * var(--k)));
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  img,
  .none {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: contain;
    background: var(--paper);
    box-shadow: 0 0 0 1px var(--line);
  }
  .none {
    fill: none;
    stroke: var(--ink-4);
    stroke-width: 1.2;
  }
  p {
    font-size: var(--t-chip);
    line-height: 1.3;
  }
  .d {
    font-weight: 600;
    letter-spacing: 0.06em;
  }
  .f {
    font-style: italic;
    color: var(--ink-3);
  }
  .w span {
    font-size: 0.86em;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  /* ✏️ end of CARDSS1 */
</style>
