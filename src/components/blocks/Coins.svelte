<!--
  Coins.svelte — Mary's money as coins: fourteen coins of $40. Thirteen are arrears, half-years
  back-dated to 4 March 1831; the last, outlined, is the allowance to 4 March 1838.
-->
<script>
  // ✏️ STEP 16 · COINS1 · the coins
  //    Array.from({ length: n }, (_, i) => i) makes [0, 1, … n-1]: one entry per coin.
  //    ⬇ paste here ⬇
  import PageChip from './PageChip.svelte'

  let { total, parts = [], n = 14, value = 40, title = '', lastTitle = '', dates = [], fig = '', page = null } = $props()
  const coins = $derived(Array.from({ length: n }, (_, i) => i))
  // ✏️ end of COINS1
</script>

<!-- ✏️ STEP 16 · COINSM1 · draw the sum, the coins, the dates -->
<!--    The total, then one coin per $40 (the last one outlined), then the dates under them. -->
<!--    ⬇ paste here ⬇ -->
<div class="coins">
  <p class="sum">
    <b class="total">{total}</b>
    <span>{#each parts as [amount, what], i}{#if i} + {/if}<b>{amount}</b> <i>{what}</i>{/each}</span>
  </p>
  <div class="row" role="img" aria-label="{n} coins of ${value}: {n - 1} of arrears and one, outlined, the allowance">
    {#each coins as i}
      {@const last = i === n - 1}
      <span class="coin" class:last title={last ? lastTitle : title.replace('{i}', i + 1)}>{#if last}{value}{/if}</span>
    {/each}
  </div>
  <div class="dates">
    {#each dates as [date, what]}<span><b>{date}</b><i>{what}</i></span>{/each}
  </div>
  <p class="fig"><span class="k">fig.</span> <i>{fig}</i>{#if page}<PageChip {page} />{/if}</p>
</div>
<!-- ✏️ end of COINSM1 -->

<style>
  /* ✏️ STEP 16 · COINSS1 · the coins' look */
  /*    A coin is a circle with an inner ring of paper. */
  /*    ⬇ paste here ⬇ */
  .coins {
    width: min(560px, 100%);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .sum {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 14px;
    font-size: var(--t-cap);
    color: var(--ink-2);
  }
  .sum b {
    font-family: var(--display);
    font-weight: 800;
    color: var(--ink);
  }
  .total {
    font-size: var(--t-num);
    line-height: 1;
  }
  .row {
    display: flex;
    gap: 3px;
  }
  /* a coin: struck in ink, a ring of paper inside its rim */
  .coin {
    flex: 1;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--ink);
    box-shadow:
      inset 0 0 0 2px var(--ink),
      inset 0 0 0 3.2px var(--paper-hi);
    font-size: 11px;
    cursor: help;
  }
  .coin.last {
    background: none;
    box-shadow: inset 0 0 0 1.6px var(--ink);
  }
  .dates {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
  .dates span {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dates span:nth-child(2) {
    align-items: center;
    text-align: center;
  }
  .dates span:last-child {
    align-items: flex-end;
    text-align: right;
  }
  .dates b {
    font-style: italic;
    font-weight: 500;
    font-size: var(--t-cap);
  }
  .dates i {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .fig {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    font-size: var(--t-chip);
    color: var(--ink-2);
  }
  .k {
    font-size: 0.8em;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  /* ✏️ end of COINSS1 */
</style>
