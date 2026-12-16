<!--
  Witness.svelte — one of the old men of Hingham who swore, in 1837, that they knew James Bates.
  A small card: his tag, what he remembers, his age in big type, his words (the line that matters
  lit in lemon), his handwriting if we have it, and the page.
-->
<script>
  // ✏️ STEP 16 · WIT1 · one witness
  //    One old soldier of 1837: his tag, his age, his words, his page.
  //    ⬇ paste here ⬇
  import Tag from '../Tag.svelte'
  import Essay from '../Essay.svelte'
  import Ink from './Ink.svelte'
  import PageChip from './PageChip.svelte'

  let { id, age, what = '', text, crop = null, page = null, url = null, ref = '', small = false, drop = 0 } = $props()
  // ✏️ end of WIT1
</script>

<!-- ✏️ STEP 16 · WITM1 · draw the card -->
<!--    ==camp colour man== in the text is drawn lit by Essay (marks.js knows the == == sign). -->
<!--    ⬇ paste here ⬇ -->
<article class="witness" class:small style:--drop={drop}>
  <p class="who"><Tag {id} />{#if what}<span class="what">{what}</span>{/if}</p>
  <p class="age">{age}</p>
  <Essay paras={text} size="cap" />
  {#if crop}<Ink {crop} w={small ? 200 : 300} />{/if}
  <p class="src">{#if page}<PageChip {page} />{:else if url}<PageChip {url} />{/if}<span>{ref}</span></p>
</article>
<!-- ✏️ end of WITM1 -->

<style>
  /* ✏️ STEP 16 · WITS1 · the card's look */
  /*    A small sheet of paper of its own, hanging lower if `drop` says so. */
  /*    ⬇ paste here ⬇ */
  .witness {
    flex: none;
    width: max(240px, calc(400 * var(--k)));
    max-height: calc(var(--th) - 60px);
    overflow-y: auto;
    margin-top: calc(var(--drop) * var(--th));
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 18px 16px;
    background: var(--paper-hi);
    border-top: 5px solid var(--feel);
    box-shadow:
      0 0 0 1px var(--line),
      0 10px 24px -18px rgba(27, 36, 41, 0.35); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
    scrollbar-width: thin;
  }
  .small {
    width: max(160px, calc(250 * var(--k)));
  }
  .who {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .what {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .age {
    font-family: var(--display);
    font-size: var(--t-num);
    font-weight: 800;
    line-height: 0.95;
  }
  .small .age {
    font-size: calc(var(--t-num) * 0.7);
  }
  .src {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  /* ✏️ end of WITS1 */
</style>
