<!--
  ✚ ADDED (16 Dec · addendum) · OuterStory.svelte — one paper from the outer arm, one screen.
  The rule: one piece of the arm, one artifact. No scrolling story: the paper itself, big, on the
  left (click to zoom, move the pointer to look round it); on the right what it is, in a few
  lines, where it came from, and a small ring with its piece of the arm lit. ← → walk the arm.
  Its data is one entry of public/data/addendum.json → sections.
-->
<script>
  import { getContext } from 'svelte'
  import Ring from './Ring.svelte'
  import { LAST_YEAR } from '../lib/ring.js'

  let { paper, prev = null, next = null } = $props()

  const herMark = getContext('herMark')
  const { data, go, asset } = herMark
  const arm = $derived(herMark.arm)

  // this paper's place on the arm, and its colour (the same one the arm paints it)
  const piece = $derived(arm?.pieces.find((p) => p.id === paper.id) ?? null)
  const papers = $derived(arm ? arm.pieces.filter((p) => p.kind === 'paper') : [])
  const number = $derived(papers.findIndex((p) => p.id === paper.id) + 1)
  const lifeStages = $derived(data.stages.filter((s) => !s.gap))
  const colour = $derived(
    paper.colour ?? (paper.year <= LAST_YEAR ? (lifeStages.find((s) => paper.year >= s.y0 && paper.year < s.y1) ?? lifeStages.at(-1)).colour : 'wash'),
  )

  // the scans: one paper can have more than one page
  const files = $derived(paper.files ?? (paper.file ? [paper.file] : []))
  let page = $state(0)
  let zoom = $state(false)
  let origin = $state('50% 50%')
  function aim(event) {
    const box = event.currentTarget.getBoundingClientRect()
    origin = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`
  }
  let broken = $state(false) // the file named in addendum.json isn't in public/ yet

  // the screens either side: a paper, a stage of her life, or SX / SA at the arm's end
  const nameOf = (id) => {
    const p = data.addendum?.sections.find((s) => s.id === id)
    if (p) return p.short ?? p.title
    const s = data.stages.find((s) => s.id === id)
    return s ? s.name : null
  }
</script>

<section class="screen outer" style:--c="var(--ring-{colour})">
  <!-- the paper -->
  <div class="doc">
    {#if files.length && !broken}
      <button class="scan" class:zoom onclick={() => (zoom = !zoom)} onpointermove={aim} aria-label={zoom ? 'Zoom out' : 'Zoom in'}>
        <img src={asset(files[page])} alt={paper.alt ?? paper.title} style:transform-origin={origin} onerror={() => (broken = true)} />
      </button>
      <p class="hint">
        {zoom ? 'move the pointer to look round · click to zoom out' : 'click to zoom in'}
        {#if files.length > 1}
          · page
          {#each files as _, i}<button class="pg" class:on={i === page} onclick={() => ((page = i), (zoom = false))}>{i + 1}</button>{/each}
        {/if}
      </p>
    {:else if paper.card}
      <!-- no scan of it (yet): the paper set as a card, like a citation in a law report -->
      <div class="card">
        {#each paper.card as line, i}<p class:big={i === 0}>{line}</p>{/each}
      </div>
    {:else}
      <div class="todo">
        <b>the scan goes here</b>
        put it in <code>public/addendum/</code> and its name in <code>data/addendum.json</code> → {paper.id} → <code>file</code>
      </div>
    {/if}
  </div>

  <!-- what it is -->
  <aside class="side">
    <div class="words">
    <p class="kicker">the addendum · {number} of {papers.length} · {paper.date ?? paper.year}</p>
    <h2>{paper.title}</h2>
    {#if paper.what}<p class="what">{paper.what}</p>{/if}
    {#if paper.quote}
      <blockquote>
        “{paper.quote}”
        {#if paper.quoteNote}<span class="qn">{paper.quoteNote}</span>{/if}
      </blockquote>
    {/if}
    {#if paper.reach}
      <p class="reach"><span class="tip" aria-hidden="true"></span>{paper.reach.text}</p>
    {/if}
    {#if paper.todo}<p class="margin">{paper.todo}</p>{/if}
    <p class="source">
      {paper.source}
      {#if paper.url}· <a href={paper.url} target="_blank" rel="noopener">open ↗</a>{/if}
    </p>
    </div>

    <div class="mini">
      <Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} {arm} armLabels={data.addendum?.endLabels} current={paper.id} labels={false} onpick={go} />
    </div>

    <nav class="nav">
      {#if prev && prev !== paper.id}<button onclick={() => go(prev)} title="Back: {prev} (←)">← {nameOf(prev) ?? prev}</button>{/if}
      <button onclick={() => go('ring')} title="The whole ring (Esc)">the ring</button>
      {#if next && next !== paper.id}<button onclick={() => go(next)} title="On: {next} (→)">{nameOf(next) ?? next} →</button>{/if}
    </nav>
  </aside>
</section>

<style>
  .outer {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(280px, 1fr);
    gap: clamp(20px, 3vw, 56px);
    padding: 4vh 3vw;
    align-items: stretch;
  }
  /* the paper, on a band of its colour on the arm */
  .doc {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-left: 10px solid var(--c);
    padding-left: clamp(12px, 1.6vw, 28px);
  }
  .scan {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    border-radius: 6px;
    background: var(--paper-hi);
    cursor: zoom-in;
  }
  .scan.zoom {
    cursor: zoom-out;
  }
  .scan img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: var(--photo);
    transition: transform 0.25s;
  }
  .scan.zoom img {
    transform: scale(2.4);
  }
  .hint {
    margin-top: 8px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .pg {
    margin-left: 6px;
    padding: 0 6px;
    border-bottom: 1px solid var(--line);
  }
  .pg.on {
    color: var(--ink);
    border-color: var(--look);
  }
  /* a paper with no scan: set like a citation */
  .card {
    margin: auto 0;
    padding: clamp(20px, 3vw, 48px);
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--paper-hi);
    font-family: var(--serif);
    font-size: var(--t-body);
    line-height: 1.4;
    color: var(--ink-2);
  }
  .card .big {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-head);
    color: var(--ink);
    margin-bottom: 0.6em;
  }
  .todo {
    margin: auto 0;
    display: block;
    padding: 40px;
    border: 1.5px dashed var(--ink-3);
    border-radius: 6px;
    font-size: var(--t-cap);
    font-style: italic;
    color: var(--ink-3);
    text-align: center;
  }
  .todo b {
    display: block;
    margin-bottom: 8px;
    font-style: normal;
    color: var(--ink-2);
  }
  /* the side column */
  .side {
    display: flex;
    flex-direction: column;
    gap: 2vh;
    min-height: 0;
  }
  /* the words scroll on their own if they're long; the small ring and the arrows always show */
  .words {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;
    display: flex;
    flex-direction: column;
    gap: 1.6vh;
  }
  .side h2 {
    font-size: var(--t-head);
    line-height: 1.1;
  }
  .what {
    font-size: var(--t-body);
    line-height: 1.4;
    color: var(--ink-2);
    text-wrap: pretty;
  }
  blockquote {
    margin: 0;
    padding-left: 14px;
    border-left: 3px solid var(--c);
    font-family: var(--serif);
    font-style: italic;
    font-size: var(--t-body);
    line-height: 1.35;
    color: var(--ink);
  }
  .qn {
    display: block;
    margin-top: 4px;
    font-style: normal;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  /* a paper that was cited later: the needle on the arm */
  .reach {
    display: flex;
    gap: 10px;
    align-items: baseline;
    font-size: var(--t-cap);
    color: var(--ink-2);
  }
  .tip {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--look);
    box-shadow: 0 0 0 1.5px var(--ink);
  }
  .source {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .source a {
    color: var(--ink-2);
    border-bottom: 1px solid var(--line);
  }
  .mini {
    flex: none;
    width: min(100%, 26vh);
    aspect-ratio: 1;
  }
  .nav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 22px;
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-label);
  }
  .nav button {
    border-bottom: 1px solid var(--line);
    text-align: left;
  }
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .outer {
      grid-template-columns: 1fr;
      overflow-y: auto;
    }
    .scan {
      height: 60vh;
      flex: none;
    }
  }
</style>
