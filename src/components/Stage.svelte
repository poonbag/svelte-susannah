<!--
  Stage.svelte — one stage of her life. The ring turns until the stage's segment faces you on
  the left; a hairline (the tether) runs from it to the stage's one big line. Then, left to right:
  the story column, the stage's panels, its map and memento mori, and the button on. The track
  scrolls sideways (the mouse wheel turns it). The key runs along the foot.
-->
<script>
  // ✏️ STEP 14 · STAGE1 · the stage, and the ring turned to face it
  //    The parent (Story) hands us `stage` and `next`. Everything else comes from the context.
  //    turn: the ring is drawn with 1764 at one o'clock; we spin it so this stage's middle sits at
  //    three o'clock, right where the text starts.
  import { getContext, tick } from 'svelte'
  import Ring from './Ring.svelte'
  import Tag from './Tag.svelte'
  import Essay from './Essay.svelte'
  import Mark from './Mark.svelte'
  // ✚ responsive (8 Dec) · Stage
  import { arcOf, DARK, ARM, VIEW } from '../lib/ring.js'
  import { fit } from '../lib/fit.js'

  let { stage, next = null } = $props()
  const herMark = getContext('herMark')
  const { data, go, openAbout } = herMark
  const arm = $derived(herMark.arm) // ✚ ADDED (16 Dec · addendum): SX and SA now sit on the outer arm

  const onTheArm = $derived(Boolean(arm && arm.pieces.some((p) => p.id === stage.id)))
  const turn = $derived(90 - (arcOf(stage, arm)[0] + arcOf(stage, arm)[1]) / 2)
  const feelName = $derived(data.feels[stage.feel] ?? stage.feel)
  const darkChip = $derived(DARK.has(stage.colour)) // white text on the stage's swatch?
  const isCaps = (text) => text === text.toUpperCase() // DADDY gets wider letter-spacing than Her X


  // ✏️ STEP 14 · STAGE2 · the 'or' button: a fiction's second passage
  //    Only S5 has a second passage (stage.alt). One word, "or", swaps which one you read.
  //    ⬇ paste here ⬇
  let showAlt = $state(false)
  const fiction = $derived(showAlt && stage.alt ? stage.alt : stage.fiction)
  // ✏️ end of STAGE2

  // ✏️ STEP 14 · STAGE3 · measure the screen: ring size, story columns, the tether
  //    bind:clientWidth/clientHeight (in the markup) keep width and height up to date.
  //    (The first column also re-measures the tether when its slide-in animation ends.)
  //    bind:this gives us the real DOM element, so we can ask it where it is (getBoundingClientRect)
  //    and how wide its content really is (scrollWidth).
  let screenEl = $state() // the whole stage screen
  let track = $state() // the sideways-scrolling row
  let storyEl = $state() // the story column
  let slotEl = $state() // the stage's one big line
  let width = $state(0)
  let height = $state(0)
  let trackHeight = $state(0) // the track's height: panels and pictures size themselves from it
  let columns = $state(1) // a long story runs on into a second (third …) column
  let tether = $state(null) // { x1, y1, x2, y2 } or null when the line is hidden

  // ✚ responsive (8 Dec) · Stage
  // compact: a phone, or a tablet held upright (narrow and taller than wide): no ring, one column
  const compact = $derived(width > 0 && (width <= 760 || (width <= 1100 && height >= width)))
  const ringSize = $derived(Math.min(height * 1.7, width * 1.05)) // the ring, zoomed in
  // where its outer band reaches, from the left (✚ 16 Dec: on SX and SA, the arm's outer edge)
  const ringEdge = $derived(ringSize * (onTheArm ? ARM.outer / (VIEW * 2) : 0.356))
  // ✚ responsive (8 Dec) · Stage
  const colWidth = $derived(Math.round(compact ? Math.min(width - 40, 720) : width * 0.38))
  // --th in the CSS: the room inside the track (its padding is 15px top and bottom)
  const roomHeight = $derived(compact ? Math.round(height * 0.7) : trackHeight - 30) // ✚ responsive (8 Dec) · Stage
  const GAP = 40 // between story columns

  // Let the story flow, see how wide it really is, then make room for that many columns.
  function fitColumns() {
    // ✚ responsive (8 Dec) · Stage
    if (!storyEl || compact) return
    columns = Math.max(1, Math.round((storyEl.scrollWidth + GAP) / (colWidth + GAP)))
  }
  // The tether: from the ring's edge (half-way down) to the start of the big line.
  function measureTether() {
    // ✚ responsive (8 Dec) · Stage
    if (!slotEl || !screenEl || compact) return (tether = null)
    const box = screenEl.getBoundingClientRect()
    const slot = slotEl.getBoundingClientRect()
    const x2 = slot.left - box.left - 10
    if (x2 < ringEdge + 4) return (tether = null) // scrolled away under the ring: hide it
    tether = { x1: ringEdge, y1: height / 2, x2, y2: slot.top - box.top + 22 }
  }
  // Re-measure whenever the window size or the passage changes, and once the fonts have arrived
  // (a different font is a different width).
  $effect(() => {
    width, height, showAlt // reading them here makes the effect re-run when they change
    columns = 1
    tick().then(() => {
      fitColumns()
      measureTether()
    })
    document.fonts?.ready.then(() => {
      fitColumns()
      measureTether()
    })
  })


  // ✏️ STEP 14 · STAGE4 · the mouse wheel scrolls the track sideways
  //    We add the listener by hand because it must be `passive: false` to be allowed to call
  //    preventDefault() (stop the page scrolling down). The function we return removes it again.
  $effect(() => {
    // ✚ responsive (8 Dec) · Stage
    if (!track || compact) return
    function onWheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      // a panel with its own scrollbar (a long list) keeps the wheel while it can still move
      for (let el = event.target; el && el !== track; el = el.parentElement) {
        const scrollsItself = el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)
        if (scrollsItself && (event.deltaY < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return
      }
      track.scrollLeft += event.deltaY
      event.preventDefault()
    }
    track.addEventListener('wheel', onWheel, { passive: false })
    return () => track.removeEventListener('wheel', onWheel)
  })


  // ✏️ STEP 14 · STAGE5 · a pointer in the story ([C13 exploded view →]) scrolls to its panel
  //    A pointer like [C13 exploded view →] in the story scrolls the track to the panel it names.
  function toPanel(ref) {
    const target = /^C13/.test(ref) && track?.querySelector('#panel-house')
    if (target) track.scrollTo({ left: target.offsetLeft - 24, behavior: 'smooth' })
  }


  // ✏️ STEP 15 · STAGE6 · fetch this stage's panels (a Promise; the markup waits for it)
  //    loadStagePanels starts downloading data/stages/sN.json the moment the stage opens.
  //    We don't await it here: {#await} in the markup shows "loading…" until it arrives.
  //    ⬇ paste here ⬇
  import Panel from './Panel.svelte'
  import { loadStagePanels } from '../lib/loadStory.js'

  const { base } = getContext('herMark')
  const panels = $derived(loadStagePanels(base, stage.id))
  // ✏️ end of STAGE6

  // ✏️ STEP 27 · STAGE7 · the memento mori panel
  //    Import the memento mori panel.
  //    ⬇ paste here ⬇
  // ✚ REMOVED (8 Dec): the memento mori is gone from the stages (Memento.svelte is still there if you want it back)
  // import Memento from './Memento.svelte'
  // ✏️ end of STAGE7

  // ✏️ STEP 28 · STAGE8 · copy a link to this stage (the Clipboard API)
  //    location.href already ends in #s3 (Story keeps the hash up to date), so that's the link.
  //    navigator.clipboard.writeText returns a Promise; await waits for the copy to finish.
  //    ⬇ paste here ⬇
  let copied = $state(false)
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      copied = true
      setTimeout(() => (copied = false), 2000)
    } catch {
      copied = 'failed' // some browsers block the clipboard; the link is still in the address bar
    }
  }
  // ✏️ end of STAGE8
</script>

<!-- ✏️ STEP 14 · STAGEM1 · the stage screen, its ring and its head -->
<!--    style:--x etc. hand numbers worked out in JavaScript to the CSS below. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✚ responsive (8 Dec) · Stage -->
<section
  class="screen stage"
  class:romance={stage.mood === 'romance'}
  bind:this={screenEl}
  bind:clientWidth={width}
  bind:clientHeight={height}
  style:--feel="var(--{stage.feel})"
  style:--ring-size="{ringSize}px"
  style:--x="{compact ? 20 : Math.round(ringEdge + 26)}px"
  style:--col="{colWidth}px"
  style:--th="{roomHeight}px"
  style:--n={columns}
  style:--gap="{GAP}px"
  aria-label="{stage.id} · {stage.name}"
>
  <!-- ✚ responsive (8 Dec) · Stage -->
  {#if !compact}
    <div class="ring">
      <!-- ✚ CHANGED (16 Dec · addendum): SX and SA show the outer arm (they live on it); her life's stages don't -->
      <Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} current={stage.id} {turn} onpick={go} arm={onTheArm ? arm : null} armLabels={data.addendum?.endLabels} />
    </div>
  {/if}

  <header class="bar">
    <p class="code"><span class="swatch" class:dark={darkChip} style:background="var(--ring-{stage.colour})">{stage.id}</span>{stage.years}</p>
    <!-- ✚ responsive (8 Dec) · Stage -->
    <h2 title={stage.name}>{stage.name}</h2>
    <div class="tags">
      {#each stage.people as id}<Tag {id} />{/each}
    </div>
    <button class="back" onclick={() => go('ring')} title="Back to the ring (Esc)">← the ring</button>
  </header>
<!-- ✏️ end of STAGEM1 -->

  <!-- ✏️ STEP 14 · STAGEM2 · the track begins: the story column -->
  <!--    The track: a row you scroll sideways. First in it, the story column. -->
  <!--    ⬇ paste here ⬇ -->
  <div class="track" bind:this={track} bind:clientHeight={trackHeight} onscroll={measureTether}>
    <div class="first" onanimationend={measureTether}>
      {#if stage.brand}<p class="brand" class:caps={isCaps(stage.brand)} use:fit={{ min: 0.4, height: false, key: stage.brand }}>{stage.brand}</p>{/if} <!-- ✚ responsive (8 Dec) · Stage -->
      <div class="slotline">
        {#if stage.slot}<p class="slot" bind:this={slotEl}>{stage.slot}</p>{/if}
      </div>
      <div class="story" bind:this={storyEl}>
        {#if stage.lines}
          <ol class="lines">
            {#each stage.lines as [word, line]}<li><b>{word}</b><Essay paras={line} size="cap" /></li>{/each}
          </ol>
        {/if}
        <Essay paras={stage.story} onref={toPanel} blank={stage.blank ?? ''} />
        {#if fiction}
          <div class="fiction">
            <p class="fhead">
              <Mark letters={['F']} note={fiction.note ?? 'the whole of what follows is invented'} />
              <Essay paras={fiction.head} size="cap" />
              {#if stage.alt}<button class="or" class:on={showAlt} onclick={() => (showAlt = !showAlt)} title={showAlt ? 'the first passage' : 'the other passage'}>or</button>{/if}
            </p>
            <Essay paras={fiction.body} />
            <p class="fend"><Mark letters={['F']} note={fiction.end ?? 'the end of the fiction'} /></p>
          </div>
        {/if}
        {#if stage.margin}<p class="margin edge">{stage.margin}</p>{/if}
      </div>
    </div>
  <!-- ✏️ end of STAGEM2 -->

    <!-- ✏️ STEP 14 · STAGEM3 · a placeholder where the panels will go  (a placeholder: you delete it again in step 15) -->
    <!--    Until step 15 there are no panels yet: this note sits where they'll go. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STAGEM3 -->
    <!-- ✏️ STEP 15 · STAGEM4 · the stage's panels, loaded when you open it -->
    <!--    {#await}: 'loading' while the stage's file downloads, then one Panel per panel in it. -->
    <!--    ⬇ paste here ⬇ -->
    {#await panels}
      <p class="soon">loading the panels…</p>
    {:then list}
      {#each list as panel}<Panel {panel} />{/each}
    {:catch error}
      <p class="soon">The panels didn’t load: {error.message}</p>
    {/await}
    <!-- ✏️ end of STAGEM4 -->
    <!-- ✏️ STEP 26 · STAGEM5 · the stage's map -->
    <!--    The map is just one more panel; its one block is the stage map, with this stage's options. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✚ CHANGED (17 Dec): a stage whose story.json map has "off": true draws no map panel (SX) -->
    {#if !stage.map?.off}
    <Panel panel={{ id: 'map', head: stage.map.head ?? 'Where', people: stage.people, margin: stage.map.margin, blocks: [{ type: 'stagemap', stage, ...stage.map }] }} />
    {/if}
    <!-- ✏️ end of STAGEM5 -->
    <!-- ✏️ STEP 27 · STAGEM6 · the memento mori -->
    <!--    The memento mori: the last panel of every stage. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✚ REMOVED (8 Dec): <Memento {stage} /> — the memento mori panel at the end of each stage -->
    <!-- ✏️ end of STAGEM6 -->

    <!-- ✏️ STEP 14 · STAGEM7 · the button on, the tether, and the key along the foot -->
    <!--    The button to the next stage, the tether line, and the key along the bottom. -->
    <!--    ⬇ paste here ⬇ -->
    <div class="on">
      {#if next}
        <button class="next" onclick={() => go(next.id)} title="On: {next.id} · {next.name} (→)">
          <span class="circle">→</span>
          <span class="label"><small>next · {next.id} · {next.years}</small>{next.name}</span>
        </button>
      {:else}
        <button class="next" onclick={() => go('ring')} title="Back to the ring (Esc)">
          <span class="circle">○</span>
          <span class="label"><small>the end of the ring</small>back to the ring</span>
        </button>
      {/if}
    </div>
  </div>

  {#if tether}
    <svg class="tether" aria-hidden="true">
      <line x1={tether.x1} y1={tether.y1} x2={tether.x2} y2={tether.y2} />
      <circle cx={tether.x1} cy={tether.y1} r="3" />
    </svg>
  {/if}

  <footer class="key">
    <p>
      {#each data.key.marks as [letter, meaning]}<span class="item"><b class={letter.toLowerCase()}>{letter}</b> {meaning}</span>{/each}
    </p>
    <p>
      <span class="item"><i class="sw her"></i>her</span>
      {#if stage.feel !== 'her'}<span class="item"><i class="sw feel"></i>{feelName}</span>{/if}
      <span class="item"><i class="sw lit"></i>{data.key.lit}</span>
      <span class="item"><i class="vf">?</i>{data.key.verify}</span>
    </p>
    <p class="help">
      ← → to go on ·
    <!-- ✏️ end of STAGEM7 -->
      <!-- ✏️ STEP 28 · STAGEM8 · copy a link to this stage -->
      <!--    The copy-link button, in the key along the bottom. -->
      <!--    ⬇ paste here ⬇ -->
      <button class="copy" onclick={copyLink} title="Copy a link that opens on this stage">{copied === 'failed' ? 'copy it from the address bar' : copied ? 'copied ✓' : 'copy link'}</button> ·
      <!-- ✏️ end of STAGEM8 -->
      <!-- ✏️ STEP 14 · STAGEM9 · the end of the key -->
      <!--    The end of the key, and the closing tags. -->
      <!--    ⬇ paste here ⬇ -->
      <button onclick={openAbout}>how this was made</button>
    </p>
  </footer>
</section>
      <!-- ✏️ end of STAGEM9 -->

<style>
  /* ✏️ STEP 14 · STAGES1 · the stage's layout: ring, head, track, key */
  /*    Where everything sits: the ring, the bar on top, the track, the key at the bottom. */
  /*    ⬇ paste here ⬇ */
  .stage {
    --pad: clamp(20px, 4vw, 64px);
  }
  .ring {
    position: absolute;
    width: var(--ring-size);
    aspect-ratio: 1;
    left: calc(var(--ring-size) / -2);
    top: calc(50% - var(--ring-size) / 2);
  }
  .bar {
    position: absolute;
    left: var(--x);
    right: 0;
    top: 0;
    height: var(--bar);
    display: flex;
    align-items: center;
    gap: clamp(12px, 2vw, 32px);
    padding-right: var(--pad);
    border-bottom: 1.5px solid var(--line);
  }
  /* ✚ responsive (8 Dec) · Stage */
  .code {
    flex: none;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.14em;
    color: var(--ink-3);
  }
  /* ✚ dark theme (8 Dec) · Stage */
  .swatch {
    padding: 2px 7px 1px;
    color: var(--on-light);
    letter-spacing: 0.08em;
  }
  .swatch.dark {
    color: var(--on-dark);
  }
  /* ✚ responsive (8 Dec) · Stage */
  h2 {
    flex: 0 1 auto;
    min-width: 0;
    max-width: 50%; /* the name never takes more than half the bar: the people get the rest */
    overflow: hidden;
    text-overflow: ellipsis; /* a name too long for the bar ends in … (hover it for the whole name) */
    font-size: var(--t-head);
    font-weight: 800;
    line-height: 1.15;
    white-space: nowrap;
  }
  .romance h2,
  .romance .brand {
    font-style: italic;
  }
  .tags {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 28px 4px 2px;
    overflow-x: auto;
    scrollbar-width: none;
    mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
  }
  .tags > :global(*) {
    flex: none; /* tags keep their size; the row scrolls instead */
  }
  .back {
    flex: none;
    font-size: var(--t-label);
    font-weight: 600;
    border-bottom: 2px solid var(--line);
  }
  .track {
    position: absolute;
    left: var(--x);
    right: 0;
    top: var(--bar);
    bottom: var(--foot);
    display: flex;
    align-items: flex-start;
    gap: clamp(26px, 3.4vw, 60px);
    padding: 15px var(--pad) 15px 0;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scrollbar-width: thin;
  }
  /* everything in the track slides out of the ring, one after another */
  .track > :global(*) {
    animation: spill 0.56s ease-out both;
  }
  .track > :global(:nth-child(2)) { animation-delay: 0.18s; }
  .track > :global(:nth-child(3)) { animation-delay: 0.36s; }
  .track > :global(:nth-child(n + 4)) { animation-delay: 0.54s; }
  @keyframes spill {
    from {
      opacity: 0;
      transform: translateX(-56px);
    }
  }
  .soon {
    align-self: center;
    font-style: italic;
    color: var(--ink-3);
  }
  .tether {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .tether line {
    stroke: var(--ink);
    stroke-width: 1;
  }
  .tether circle {
    fill: var(--ink);
  }
  /* ✏️ end of STAGES1 */
  /* ✏️ STEP 14 · STAGES2 · the story column: big word, rule, big line, story, fiction */
  /*    The story column: the big word, the rule in the stage's colour, the big line, columns of story. */
  /*    ⬇ paste here ⬇ */
  .first {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: clamp(10px, 2vh, 22px);
    height: var(--th);
  }
  .brand {
    width: var(--col);
    /* ✚ responsive (8 Dec) · Stage */
    font-family: var(--display);
    font-size: calc(var(--t-brand) * var(--fit, 1)); /* fit.js shrinks a word too wide for the column */
    font-weight: 900;
    line-height: 1;
    white-space: nowrap;
  }
  .brand.caps {
    letter-spacing: 0.06em;
  }
  .slotline {
    width: var(--col);
    border-top: 6px solid var(--feel);
    padding-top: 10px;
  }
  .slot {
    font-size: var(--t-slot);
    line-height: 1.2;
    color: var(--ink);
    text-wrap: pretty;
  }
  /* the story: --n columns of --col each, filled one after the other */
  .story {
    flex: 1;
    min-height: 0;
    width: calc(var(--n) * var(--col) + (var(--n) - 1) * var(--gap));
    column-count: var(--n);
    column-gap: var(--gap);
    column-fill: auto;
  }
  .fiction {
    margin-top: 0.4em;
    padding-left: 16px;
    border-left: 3px solid var(--feel);
  }
  .fhead {
    margin-bottom: 0.6em;
  }
  .fhead :global(.essay) {
    display: inline;
  }
  .or {
    margin-left: 0.5em;
    padding: 0 0.15em;
    font-style: italic;
    font-size: var(--t-body);
    line-height: 1;
    border-bottom: 2px solid var(--feel);
  }
  /* ✚ dark theme (8 Dec) · Stage */
  .or:hover,
  .or.on {
    background: var(--look);
    color: var(--on-light);
  }
  .fend {
    margin: -0.4em 0 0.8em;
  }
  .lines {
    list-style: none;
    padding: 0;
    margin: 0 0 0.8em;
    display: flex;
    flex-direction: column;
    gap: 0.7em;
  }
  .lines li {
    display: grid;
    grid-template-columns: minmax(5.5em, auto) 1fr;
    gap: 0.9em;
    align-items: baseline;
    break-inside: avoid;
  }
  .lines b {
    font-family: var(--display);
    font-weight: 800;
    font-size: calc(var(--t-cap) * 1.25);
    line-height: 1.1;
  }
  .margin.edge {
    margin-top: 0.2em;
    padding-left: 12px;
    border-left: 2px solid var(--line);
    break-inside: avoid;
  }
  /* ✏️ end of STAGES2 */
  /* ✏️ STEP 14 · STAGES3 · the button on, and the key */
  /*    The round button on, and the key's little swatches. */
  /*    ⬇ paste here ⬇ */
  .on {
    flex: none;
    align-self: center;
    padding-right: 4vw;
  }
  .next {
    display: flex;
    align-items: center;
    gap: 18px;
    text-align: left;
  }
  .circle {
    display: grid;
    place-items: center;
    width: max(56px, calc(112 * var(--k)));
    height: max(56px, calc(112 * var(--k)));
    border-radius: 50%;
    background: var(--ink);
    color: var(--paper);
    font-size: max(26px, calc(52 * var(--k)));
    transition: transform 0.25s;
  }
  .next:hover .circle {
    transform: translateX(5px);
  }
  .label {
    font-family: var(--display);
    font-size: max(17px, calc(30 * var(--k)));
    font-weight: 800;
    line-height: 1.04;
    white-space: nowrap;
  }
  .label small {
    display: block;
    margin-bottom: 4px;
    font-family: var(--serif);
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.14em;
    color: var(--ink-3);
  }
  .key {
    position: absolute;
    left: var(--x);
    right: 0;
    bottom: 0;
    height: var(--foot);
    display: flex;
    align-items: center;
    gap: clamp(14px, 2vw, 34px);
    /* ✚ dark theme (8 Dec) · Stage */
    padding: 8px var(--pad) 0 0;
    /* the frieze along the top edge, over the sign board; its words are light (✚ light theme (16 Dec) · Newtown Tobacconist) */
    --ink: #f6f8f7;
    --ink-2: #dfe6e3;
    --ink-3: #b6c2c0;
    --ink-4: #8d9a9a;
    --mark-v: #9fc3dc;
    --mark-u: #b6c2c0;
    --mark-f: #bdb6ee;
    color: var(--ink-2);
    background:
      var(--frieze) left top / auto 9px repeat-x,
      linear-gradient(color-mix(in srgb, var(--oxblood) 70%, transparent), var(--oxblood));
    font-size: var(--t-chip);
    white-space: nowrap;
    overflow: hidden;
  }
  .item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .item + .item {
    margin-left: 14px;
  }
  .key b.v { color: var(--mark-v); }
  .key b.u { color: var(--mark-u); }
  .key b.f { color: var(--mark-f); }
  .sw {
    display: inline-block;
    width: 1.5em;
    height: 0.5em;
  }
  .sw.her { background: var(--her); }
  .sw.feel { background: var(--feel); }
  .sw.lit {
    height: 0.7em;
    background: var(--look);
  }
  .vf {
    display: inline-grid;
    place-items: center;
    width: 1.35em;
    height: 1.35em;
    border: 1.5px dashed var(--ink-4);
    font-style: normal;
  }
  /* ✚ responsive (8 Dec) · Stage */
  /* the key never pushes 'copy link' and 'how this was made' off the edge: the legend gives way */
  .key > p:not(.help) {
    min-width: 0;
    overflow: hidden;
    mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent);
  }
  .help {
    flex: none;
    margin-left: auto;
    color: var(--ink-3);
  }
  .help button {
    font-weight: 600;
    color: var(--ink);
    border-bottom: 1px solid var(--line);
  }
  /* ✚ responsive (8 Dec) · Stage */
  /* on a phone or an upright tablet: no ring, everything in one column you scroll down */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .bar {
      position: static;
      flex-wrap: wrap;
      height: auto;
      padding: 12px 20px;
    }
    h2 {
      max-width: none;
      white-space: normal;
    }
    .track {
      position: static;
      flex-direction: column;
      overflow: visible;
      padding: 15px 20px 60px;
    }
    .stage {
      overflow-y: auto;
    }
    /* ✚ responsive (8 Dec) · Stage, compact */
    .first,
    .story {
      height: auto;
      width: 100%;
      max-width: 40em; /* about 75 letters a line, on a tablet too */
    }
    .brand,
    .slotline {
      width: 100%;
    }
    .key {
      display: none;
    }
  }
  /* ✏️ end of STAGES3 */
  /* ✏️ STEP 28 · STAGES4 · the copy-link button */
  /*    The copy-link button, quiet like the rest of the key. */
  /*    ⬇ paste here ⬇ */
  .help .copy {
    font-weight: 400;
    color: var(--ink-3);
  }
  /* ✏️ end of STAGES4 */
</style>
