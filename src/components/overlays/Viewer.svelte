<!--
  Viewer.svelte — a page, a line or a picture, big. Three ways in:
  { crop, page, text, who }: a quoted line, lit on its own; one click shows the whole page.
  { page }: the whole page; click it to zoom in, move the pointer to look around.
  { plate }: a found picture, with its credit and licence.
-->
<script>
  // ✏️ STEP 17 · VIEW1 · what to show, and the zoom
  //    `mode` is local state: the same viewer flips between the line and its whole page.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Overlay from './Overlay.svelte'

  const { data, ui, asset } = getContext('herMark')
  const view = $derived(ui.view)
  const ink = $derived(view.crop ? data.archive.crops[view.crop] : null)
  const pageKey = $derived(view.page ?? ink?.page ?? null)
  const scan = $derived(pageKey ? data.archive.pages[pageKey] : null)
  const plate = $derived(view.plate ? data.archive.plates[view.plate] : null)

  let mode = $state(ui.view?.crop ? 'line' : 'page')
  let zoom = $state(false)
  let origin = $state('50% 50%') // where the zoom is centred: where the pointer is

  function aim(event) {
    const box = event.currentTarget.getBoundingClientRect()
    origin = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`
  }
  const close = () => (ui.view = null)
  // ✏️ end of VIEW1
</script>

<!-- ✏️ STEP 17 · VIEWM1 · the three views -->
<!--    Three cases with {#if}: a picture, a line of handwriting, or a whole page you can zoom. -->
<!--    ⬇ paste here ⬇ -->
<Overlay label="Viewer" onclose={close} layer={50}>
  <div class="viewer">
    {#if plate}
      <div class="big"><img class="plate" src={asset(plate.src)} alt={plate.alt ?? plate.label} /></div>
      <aside>
        <p class="k">a found picture</p>
        <p class="t">{plate.label}</p>
        {#if plate.shows}<p>The picture shows {plate.shows}.</p>{/if}
        <p class="dim">{plate.credit}</p>
        {#if plate.url}<p><a href={plate.url} target="_blank" rel="noopener">{plate.license} · the source ↗</a></p>{:else}<p class="dim">{plate.license}</p>{/if}
      </aside>
    {:else if mode === 'line' && ink}
      <div class="big line">
        <div class="pool" aria-hidden="true"></div>
        <img class="ink" src={asset(ink.src)} alt={ink.alt} style:aspect-ratio="{ink.w} / {ink.h}" />
        {#if view.text}<p class="qt">“{view.text}”</p>{/if}
        {#if view.who}<p class="dim">{view.who}</p>{/if}
        <p class="alt">{ink.alt}</p>
      </div>
      <aside>
        <p class="k">the line, on its page</p>
        {#if scan}
          <button class="thumb" onclick={() => (mode = 'page')} aria-label="Open the whole page"><img src={asset(scan.thumb)} alt="" /></button>
          <p class="t">{scan.series} · page {scan.n}</p>
          <p>{scan.title}</p>
          <p class="dim">{scan.fileLabel}; National Archives, NAID {scan.naid}</p>
          <p class="acts">
            <button class="btn" onclick={() => (mode = 'page')}>The whole page</button>
            <a class="btn" href={scan.url} target="_blank" rel="noopener">National Archives ↗</a>
          </p>
        {/if}
      </aside>
    {:else if scan}
      <button
        class="big page"
        class:zoom
        aria-label={zoom ? 'Zoom out' : 'Zoom in'}
        onclick={(event) => {
          aim(event)
          zoom = !zoom
        }}
        onpointermove={(event) => zoom && aim(event)}
      >
        <img src={asset(scan.full ?? scan.src)} alt={scan.alt} style:transform-origin={origin} />
      </button>
      <aside>
        <p class="k">{scan.series} · page {scan.n}</p>
        <p class="t">{scan.title}</p>
        <p>{scan.fileLabel}</p>
        <p class="dim">National Archives, NAID {scan.naid}</p>
        {#if view.text}<p class="qt small">“{view.text}”</p>{/if}
        <p class="acts">
          {#if ink}<button class="btn" onclick={() => (mode = 'line')}>Back to the line</button>{/if}
          <a class="btn" href={scan.url} target="_blank" rel="noopener">National Archives ↗</a>
        </p>
        <p class="dim">Click the page to zoom; move to look around.</p>
      </aside>
    {/if}
  </div>
</Overlay>
<!-- ✏️ end of VIEWM1 -->

<style>
  /* ✏️ STEP 17 · VIEWS1 · the viewer's look */
  /*    Two columns: the big thing, and what it is. */
  /*    ⬇ paste here ⬇ */
  .viewer {
    height: 100%;
    display: grid;
    grid-template-columns: 1fr minmax(240px, 30%);
    gap: clamp(20px, 3vw, 56px);
  }
  .big {
    position: relative;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 22px;
  }
  .plate {
    max-width: 100%;
    /* ✚ dark theme (8 Dec) · pictures */
    max-height: 100%;
    filter: var(--photo);
  }
  .pool {
    position: absolute;
    inset: 0;
    /* ✚ dark theme (8 Dec) · pictures */
    background: radial-gradient(ellipse 52% 40% at 50% 44%, rgba(148, 142, 207, 0.14), rgba(148, 142, 207, 0.04) 55%, transparent 76%); /* a pool of bulb light (✚ light theme (16 Dec) · Newtown Tobacconist) */
    pointer-events: none;
  }
  .ink {
    position: relative;
    width: 100%;
    max-width: 1080px;
    max-height: 40%;
    /* ✚ dark theme (8 Dec) · pictures */
    object-fit: contain;
    filter: var(--ink-light);
    mix-blend-mode: var(--ink-blend); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  .qt {
    position: relative;
    max-width: 960px;
    font-size: max(22px, calc(46 * var(--k)));
    font-style: italic;
    line-height: 1.25;
    text-align: center;
  }
  .qt.small {
    font-size: var(--t-cap);
    text-align: left;
  }
  .alt {
    position: relative;
    max-width: 900px;
    font-size: var(--t-label);
    color: var(--ink-3);
    text-align: center;
  }
  aside {
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    font-size: var(--t-label);
    line-height: 1.3;
  }
  .k {
    font-size: var(--t-chip);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .t {
    font-size: max(22px, calc(40 * var(--k)));
    line-height: 1.1;
  }
  .dim {
    color: var(--ink-3);
  }
  .thumb {
    width: min(100%, 380px);
    cursor: zoom-in;
  }
  .thumb img {
    display: block;
    /* ✚ dark theme (8 Dec) · pictures */
    width: 100%;
    filter: var(--photo);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .btn {
    display: inline-block;
    padding: 8px 16px;
    border: 1.5px solid var(--ink-2);
    font-size: var(--t-chip);
    color: var(--ink);
    text-decoration: none;
  }
  .btn:hover {
    background: var(--ink);
    color: var(--paper);
  }
  .page {
    overflow: hidden;
    cursor: zoom-in;
  }
  .page img {
    height: 100%;
    width: auto;
    max-width: 100%;
    /* ✚ dark theme (8 Dec) · pictures */
    object-fit: contain;
    filter: var(--photo);
    transition: transform 0.35s;
  }
  .page.zoom {
    cursor: zoom-out;
  }
  .page.zoom img {
    transform: scale(2.2);
  }
  /* ✚ responsive (8 Dec) · the other @media rules */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .viewer {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr auto;
    }
  }
  /* ✏️ end of VIEWS1 */
</style>
