<!--
  Cast.svelte — the cast, in order of appearance: a card for each, with their tag, what they
  were to her, a slot for Aubrey's line about them, and the stages they appear in. Point at a
  card and the ring lights their stages. The search box finds anyone by any spelling in the files.
-->
<script>
  // STEP 12 · CAST1 · the cast's data, and which card is pointed at
  //    The context (getContext) hands us the data and the go/open helpers; pointedAt remembers the card under the pointer.
  import { getContext } from 'svelte'
  import Ring from './Ring.svelte'
  import Tag from './Tag.svelte'

  const { data, ui, go, openDossier } = getContext('herMark')
  let pointedAt = $state(null) // the person whose card the pointer is on

  // the ring lights the stages of the person pointed at, or of the person clicked (lit)
  const litPerson = $derived(pointedAt ?? (ui.focus?.kind === 'person' ? ui.focus.id : null))
  const litStages = $derived(litPerson ? (data.cast[litPerson]?.stages ?? []) : null)

  const cards = data.castRow.map((id) => ({ id, ...data.cast[id] }))
  const firstStage = data.stages[0] // the button at the end of the row begins the story here


  // ✏️ STEP 13 · CAST2 · the search box: its value, its error, its results
  //    bind:value (below) keeps `query` and the text box in step both ways.
  //    search() runs on submit: preventDefault stops the browser reloading the page (class 6),
  //    then we validate, then search, and the page shows whichever we got.
  import { validateQuery, findPeople } from '../lib/search.js'

  let query = $state('')
  let error = $state('')
  let results = $state(null) // null: nothing searched yet · []: searched, nobody found

  function search(event) {
    event.preventDefault()
    error = validateQuery(query)
    results = error ? null : findPeople(query, data.cast, data.people)
  }

</script>

<!-- ✏️ STEP 12 · CASTM1 · the head of the cast screen -->
<!--    The title bar: THE CAST, a line under it, and the way back to the ring. -->
<section class="screen cast">
  <header class="head">
    <h2>THE CAST</h2>
    <p class="sub">in order of appearance · a name lights the stages they are in</p>
    <button class="back" onclick={() => go('ring')}>← the ring</button>
  </header>


  <!-- ✏️ STEP 13 · CASTM2 · the search form -->
  <!--    novalidate: we show our own messages instead of the browser's. role="alert" makes -->
  <!--    screen readers announce the error as soon as it appears. -->
  <form class="search" onsubmit={search} novalidate>
    <label for="find">Find anyone, by any spelling the files use</label>
    <div class="field">
      <input id="find" type="search" bind:value={query} placeholder="Susanah, Arunah, Atkin…" autocomplete="off" />
      <button type="submit">find</button>
    </div>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    {#if results}
      {#if results.length}
        <ul class="results">
          {#each results as r}
            <li>
              <Tag id={r.id} />
              <span class="found">“{r.matched}”{#if r.where} · {r.where}{/if}</span>
              {#if data.people[data.cast[r.id].dossier ?? r.id]}<button class="open" onclick={() => openDossier(data.cast[r.id].dossier ?? r.id)}>open ↗</button>{/if}
            </li>
          {/each}
        </ul>
      {:else}
        <p class="none">No one by that spelling in her files.</p>
      {/if}
    {/if}
  </form>


  <!-- ✏️ STEP 12 · CASTM3 · the half-ring and the row of cards -->
  <!--    The ring is drawn huge and pushed half off the left edge, so only her early years show. -->
  <!--    onpointerenter/leave set pointedAt; the ring reads it through litStages. -->
  <!--    class:faint dims every other card while someone is lit. -->
  <div class="ring">
    <Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} lit={litStages} onpick={go} />
  </div>
  <ol class="row">
    {#each cards as c, i}
      <li style:--i={i} class:faint={litPerson && litPerson !== c.id} onpointerenter={() => (pointedAt = c.id)} onpointerleave={() => (pointedAt = null)}>
        <Tag id={c.id} size="m" label={c.full ?? c.name} dates />
        <span class="rule" class:none={!c.feel} style:background={c.feel ? `var(--${c.feel})` : null}></span>
        <p class="rel">{c.relation}</p>
        {#if c.id in data.castLines}
          {#if data.castLines[c.id]}<p class="line">{data.castLines[c.id]}</p>{:else}<p class="aw" title="Aubrey writes this line (castLines in data/story.json)">[AW]</p>{/if}
        {/if}
        <p class="stages">
          {#each c.stages as s}<button onclick={() => go(s)}>{s}</button>{/each}
        </p>
        {#if data.people[c.dossier ?? c.id]}<button class="open" onclick={() => openDossier(c.dossier ?? c.id)}>open ↗</button>{/if}
      </li>
    {/each}
    <li class="go" style:--i={cards.length}>
      <button class="next" onclick={() => go(firstStage.id)}>
        <span class="arrow">→</span>
        <span><small>begin · {firstStage.id} · {firstStage.years}</small>{firstStage.name}</span>
      </button>
    </li>
  </ol>

  <!-- ✚ ADDED (8 Dec, zoom out): a big button, centred under the cards, back out to the whole ring -->
  <div class="zoom">
    <button class="zoom-out" onclick={() => go('ring')}>zoom out</button>
  </div>
</section>


<style>
  /* STEP 12 · CASTS1 · the cast screen's layout */
  /*    Layout: the ring huge and half off-screen, the cards in a row that scrolls sideways. */
  /* --ring is the ring's width; --edge is where its outer band reaches (456 of 1280 units, half-way across) */
  .cast {
    --ring: min(108vh, 90vw);
    --edge: calc(var(--ring) * 0.36 + 2vw);
    display: flex;
    flex-direction: column;
    gap: 2vh;
    padding: 3vh 3vw 0 var(--edge);
    overflow: hidden;
  }
  .head {
    display: flex;
    align-items: baseline;
    gap: 22px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--line);
  }
  .head h2 {
    font-size: var(--t-brand);
    font-weight: 900;
    letter-spacing: 0.06em;
    white-space: nowrap;
  }
  .sub {
    font-style: italic;
    color: var(--ink-3);
  }
  .back {
    margin-left: auto;
    font-family: var(--display);
    font-weight: 800;
    white-space: nowrap;
    border-bottom: 1px solid var(--line);
  }
  .ring {
    position: absolute;
    width: var(--ring);
    aspect-ratio: 1;
    left: calc(var(--ring) / -2);
    top: calc(50% - var(--ring) / 2);
  }
  .row {
    flex: 1;
    min-height: 0;
    list-style: none;
    margin: 0;
    padding: 4vh 0 3vh;
    display: flex;
    align-items: flex-start;
    gap: clamp(16px, 2vw, 32px);
    overflow-x: auto;
  }
  .row > li {
    flex: none;
    width: clamp(176px, 19vw, 280px);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 9px;
    transition: opacity 0.3s;
    animation: spill 0.5s ease-out both;
    animation-delay: calc(var(--i) * 80ms); /* --i is set on each card: 0, 1, 2 … */
  }
  @keyframes spill {
    from {
      opacity: 0;
      transform: translateX(-40px);
    }
  }
  .row > li.faint {
    opacity: 0.18;
  }
  .rule {
    width: 100px;
    height: 6px;
  }
  .rule.none {
    height: 2px;
    background: var(--context);
  }
  .rel,
  .line {
    font-style: italic;
    line-height: 1.16;
    color: var(--ink-2);
  }
  .aw {
    align-self: stretch;
    padding: 10px;
    border: 2px dashed var(--ink-4);
    text-align: center;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: var(--ink-3);
  }
  .stages {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 8px;
  }
  .stages button {
    font-size: var(--t-label);
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--ink-3);
  }
  .stages button:hover {
    color: var(--her);
  }
  .open {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-label);
    border-bottom: 1px solid var(--line);
  }
  .next {
    display: flex;
    align-items: center;
    gap: 14px;
    text-align: left;
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-head-s);
    line-height: 1.05;
  }
  .next .arrow {
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--ink);
    color: var(--paper);
    font-size: 30px;
  }
  .next small {
    display: block;
    font-family: var(--serif);
    font-weight: 600;
    font-size: var(--t-label);
    letter-spacing: 0.08em;
    color: var(--ink-3);
  }
  /* ✚ ADDED (8 Dec, zoom out): the strip spans the whole screen (the negative margins undo the
     screen's padding), so the button sits in the middle of the screen, not of the cards */
  .zoom {
    flex: none;
    display: flex;
    justify-content: center;
    margin: 0 -3vw 0 calc(var(--edge) * -1);
    padding: 1vh 0 4vh;
    position: relative;
    z-index: 2; /* over the half-ring */
  }
  .zoom-out {
    padding: 0.32em 1.4em 0.4em;
    border: 2px solid var(--ink);
    border-radius: 999px;
    font-family: var(--display);
    font-weight: 800;
    font-size: clamp(26px, min(3.4vw, 5.6vh), 52px);
    line-height: 1;
    color: var(--ink);
    background: var(--paper);
    transition: background 0.2s, color 0.2s, box-shadow 0.2s;
  }
  .zoom-out:hover,
  .zoom-out:focus-visible {
    background: var(--ink);
    color: var(--paper);
    box-shadow: 0 6px 28px -8px rgba(27, 36, 41, 0.28); /* a soft shadow on the wall (✚ light theme (16 Dec) · Newtown Tobacconist) */
  }

  /* ✚ responsive (8 Dec) · the other @media rules */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .cast {
      --ring: 92vw;
      padding: 3vh 4vw;
      overflow-y: auto;
    }
    .head {
      flex-wrap: wrap;
    }
    .ring {
      position: relative;
      left: auto;
      top: auto;
      flex: none;
    }
    .row {
      flex-direction: column;
      overflow: visible;
    }
    .row > li {
      width: 100%;
    }
    /* ✚ ADDED (8 Dec, zoom out): on a phone the screen's padding is even, so no correction; and the
       cards take their full height (flex: none), so the button comes after the last card, not over it */
    .zoom {
      margin: 0;
      padding-top: 3vh;
    }
    .row {
      flex: none;
    }
  }

  /* ✏️ STEP 13 · CASTS2 · the search form's look */
  /*    The search form's look: label, box, button, error in red. */
  .search {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 46em;
  }
  label {
    font-size: var(--t-label);
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .field {
    display: flex;
    gap: 8px;
  }
  input {
    flex: 1;
    max-width: 22em;
    padding: 6px 10px;
    border: 1px solid var(--ink-3);
    background: var(--paper-hi);
    font: inherit;
    color: var(--ink);
  }
  .field button {
    padding: 6px 14px;
    background: var(--ink);
    color: var(--paper);
    font-family: var(--display);
    font-weight: 800;
  }
  .error {
    color: var(--her);
    font-size: var(--t-cap);
  }
  .results {
    list-style: none;
    padding: 0;
    margin: 4px 0 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .results li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: var(--t-cap);
  }
  .found {
    color: var(--ink-2);
  }
  .none {
    font-style: italic;
    color: var(--ink-3);
  }

</style>
