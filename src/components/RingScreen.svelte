<!--
  RingScreen.svelte — the ring screen: her life as a ring on the left, six credited
  pictures round it beside their stages, and on the right what the stage under your
  pointer is, the painted key, and Klee's angel (click it for how this was made).
-->
<script>
  // ✏️ STEP 10 · RINGS1 · what the ring screen needs
  //    getContext('herMark') hands us the toolbox Story.svelte set up: the data, go(), asset() …
  import { getContext } from 'svelte'
  import Ring from './Ring.svelte'
  // ✚ responsive (8 Dec) · RingScreen
  import { arcOf, point, onArm, viewOf, ARM } from '../lib/ring.js'
  // ✚ ADDED (8 Dec): the family line over a live map of her grave, and today's weather there
  import FamilyLine from './FamilyLine.svelte'
  import Weather from './Weather.svelte'
  import { loadLine } from '../lib/loadStory.js'

  const herMark = getContext('herMark')
  const { data, go, openAbout, asset, base } = herMark
  const arm = $derived(herMark.arm) // ✚ ADDED (16 Dec · addendum): the outer arm (or null)
  const V = $derived(viewOf(arm))
  const lineData = loadLine(base) // ✚ ADDED (8 Dec): a Promise; the markup waits for it
  const { archive } = data

  let hovered = $state(null) // the stage id under the pointer (the Ring fills this in)
  const shown = $derived(hovered ? data.stages.find((s) => s.id === hovered) : null)
  // ✚ ADDED (16 Dec · addendum): a paper from the arm, under the pointer
  const shownPaper = $derived(hovered && !shown ? (data.addendum?.sections.find((s) => s.id === hovered) ?? null) : null)

  // the six pictures round the ring: where each goes (beside its stage), and what it shows
  // ✚ ADDED (8 Dec): the two stages at the top of the ring (the gaps, SA and SX) get a placeholder
  //   until story.json → ring.pictures has a picture for them. To give one a real picture, add
  //   { "stage": "SA", "plate": "…" } there (a plate from archive.json), and its placeholder goes.
  const wanted = [
    ...data.ring.pictures,
    ...data.stages
      .filter((s) => s.gap && !data.ring.pictures.some((p) => p.stage === s.id))
      .map((s) => ({ stage: s.id, placeholder: 'a picture to find', label: s.name })),
  ]
  // ✚ CHANGED (16 Dec · addendum): $derived, and a picture beside the arm sits further out, past it
  const pictures = $derived(wanted.map((p) => {
    const stage = data.stages.find((s) => s.id === p.stage)
    const [a0, a1] = arcOf(stage, arm)
    const mid = (a0 + a1) / 2
    // just outside the ring (or the arm), at the stage's middle; a little further out with the arm, as her
    // life's stages are closer together on 3/5 of a circle
    const [x, y] = point(mid, onArm(mid, arm) ? ARM.pictures : arm ? 600 : 575)
    const plate = p.plate ? archive.plates[p.plate] : null
    const page = p.page ? archive.pages[p.page] : null
    return {
      stage,
      // ✚ CHANGED (8 Dec, bigger S4): "at": [left, top] in story.json places a picture by hand
      left: p.at ? p.at[0] : ((x + V) / (V * 2)) * 100, // as a percentage of the ring's box
      top: p.at ? p.at[1] : ((y + V) / (V * 2)) * 100,
      size: p.size ?? 1, // ✚ ADDED (8 Dec, bigger S4): "size": 2 is twice as wide
      src: plate ? asset(plate.src) : page ? asset(page.thumb) : null, // ✚ CHANGED (8 Dec): null = a placeholder
      label: plate ? plate.label : p.label,
      credit: plate ? `${plate.credit} · ${plate.license}` : (p.credit ?? 'add it in story.json → ring.pictures'),
      placeholder: p.placeholder ?? null, // ✚ ADDED (8 Dec)
      drawn: plate?.drawn ?? false, // ✚ ADDED (8 Dec, plates): a drawing (SVG) keeps its colours: no photo filter
      back: p.back ?? false, // ✚ ADDED (17 Dec): "back": true in story.json puts a picture behind the ring
    }
  }))
  // ✚ ADDED (8 Dec, plates): a picture whose file isn't in public/ yet shows the placeholder, not a broken image
  let broken = $state({})

</script>

<!-- ✏️ STEP 10 · RINGS2 · draw the ring screen -->
<!--    The ring in the middle, pictures round it, and the side column with the key. -->
<section class="screen ringscreen">
  <div class="ringbox">
    <!-- ✚ ADDED (8 Dec): the live map goes UNDER the ring, so the ring's marks show on top of it -->
    {#await lineData then line}<FamilyLine layer="map" {line} herX={asset(archive.herX.src)} {arm} stages={data.stages} />{/await}
    <!-- ✚ CHANGED (8 Dec): no centre={…} any more: her X now sits on her grave, in FamilyLine -->
    <Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} onpick={go} bind:hovered {arm} armLabels={data.addendum?.endLabels} />
    <!-- ✚ ADDED (8 Dec): the line and its names go OVER the ring; the thread runs to "After her" -->
    {#await lineData then line}
      <FamilyLine layer="names" {line} herX={asset(archive.herX.src)} {arm} stages={data.stages} />
    {/await}
    {#each pictures as p}
      <!-- ✚ CHANGED (8 Dec, bigger S4): style:width when the picture has a "size" -->
      <button class="pic" class:big={p.size > 1} class:back={p.back} style:left="{p.left}%" style:top="{p.top}%" style:width={p.size !== 1 ? `${13 * p.size}%` : null} onclick={() => go(p.stage.id)} title="{p.label} · {p.credit}">
        <!-- ✚ CHANGED (8 Dec): no picture yet? a dashed placeholder with its caption -->
        <!-- ✚ CHANGED (8 Dec, plates): class:drawn, and onerror → the placeholder -->
        {#if p.src && !broken[p.stage.id]}<img src={p.src} alt={p.label} loading="lazy" class:drawn={p.drawn} onerror={() => (broken[p.stage.id] = true)} />{:else}<span class="todo"><b>{p.placeholder ?? 'a picture to find'}</b>{p.stage.id}</span>{/if}
      </button>
    {/each}

  <!-- ✚ ADDED (8 Dec): on a phone the line's names are a list under the ring (hidden on bigger screens) -->
  {#await lineData then line}<FamilyLine layer="list" {line} herX={asset(archive.herX.src)} />{/await}

    <!-- ✚ ADDED (17 Dec): today's weather at her grave, down to the right of the ring, where
         "Reader, she married her stepbrother" used to be -->
    <div class="weatherspot">
      {#await lineData then line}<Weather lat={line.grave.lat} lon={line.grave.lon} place="her grave" />{/await}
    </div>
  </div>

  <!-- ✚ CHANGED (17 Dec): no side column any more. The title stays for screen readers; the way back
       and the way on sit in the bottom corners, the start three times the old size, the cast twice -->
  <h2 class="sr">Her life, as a ring</h2>
  <button class="corner tostart" onclick={() => go('start')}>← the start</button>
  <button class="corner tocast" onclick={() => go('cast')}>the cast →</button>
</section>


<style>
  /* ✏️ STEP 10 · RINGS3 · the ring screen's layout */
  /*    ✚ CHANGED (17 Dec): the whole frame is the ring's. The ring's square is 1.2 times as tall as
        the screen and centred on it, so the ring itself runs nearly top to bottom; the square's empty
        top and bottom are cut off, and the pictures sit in the room left and right (their "at" in
        story.json can go below 0 or past 100 to reach it). */
  .ringscreen {
    overflow: hidden;
  }
  .ringbox {
    position: absolute;
    left: 50%;
    top: 50%;
    height: 120%;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    isolation: isolate; /* ✚ 17 Dec: its own stack, so a picture "at the back" stays inside it, behind the ring */
  }
  /* ✚ ADDED (8 Dec): the ring lets the pointer through its empty parts to the map underneath;
     its segments still take clicks. The map is under it (z-index 0), the names over it (2). */
  .ringbox :global(svg.ring) {
    position: relative;
    z-index: 1;
    pointer-events: none;
  }
  .ringbox :global(svg.ring .segment) {
    pointer-events: auto;
  }
  .pic {
    position: absolute;
    z-index: 2;
    width: 13%;
    aspect-ratio: 1.15;
    transform: translate(-50%, -50%);
    border-radius: 6px;
    overflow: hidden;
    box-shadow: 0 0 0 1px var(--line);
  }
  .pic img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    /* ✚ dark theme (8 Dec) · pictures */
    filter: var(--photo);
    transition: filter 0.3s;
  }
  /* ✚ ADDED (8 Dec, bigger S4): a big picture sits over its neighbours */
  .pic.big {
    z-index: 3;
  }
  /* ✚ ADDED (17 Dec): behind the ring and the map; still clickable where nothing lies over it */
  .pic.back {
    z-index: -1;
  }
  /* ✚ ADDED (8 Dec): the placeholder for a picture not found yet */
  .todo {
    display: grid;
    place-content: center;
    gap: 2px;
    height: 100%;
    padding: 6px;
    border: 1.5px dashed var(--ink-3);
    border-radius: 6px;
    font-size: var(--t-chip);
    font-style: italic;
    line-height: 1.2;
    text-align: center;
    color: var(--ink-3);
  }
  .todo b {
    font-weight: 600;
    color: var(--ink-2);
  }
  .pic:hover .todo {
    border-color: var(--ink);
  }
  .pic:hover img {
    filter: sepia(0.15) brightness(0.95);
  }
  /* ✚ ADDED (8 Dec, plates): drawings are already in the site's palette */
  .pic img.drawn,
  .pic:hover img.drawn {
    filter: none;
  }
  /* ✚ ADDED (17 Dec): a drawing or a cut-out (the angel) is never cropped: it fits inside its box */
  .pic img.drawn {
    object-fit: contain;
  }
  /* ✚ light theme (16 Dec): a drawing has a clear background, so it sits on the wall with no frame */
  .pic:has(img.drawn) {
    box-shadow: none;
    border-radius: 0;
  }
  /* ✚ ADDED (17 Dec): the weather, placed like a picture (its middle at these percentages of the square) */
  .weatherspot {
    position: absolute;
    z-index: 2;
    left: 88.5%;
    top: 82.2%;
    width: 30.5%;
    transform: translate(-50%, -50%);
  }
  /* ✚ ADDED (17 Dec): there for screen readers, not drawn */
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* ✚ CHANGED (17 Dec): the two buttons, one in each bottom corner */
  .corner {
    position: absolute;
    z-index: 3;
    bottom: 2.5vh;
    font-family: var(--display);
    font-weight: 800;
    line-height: 1;
    border-bottom: 1px solid var(--line);
  }
  .tostart {
    left: 2.5vw;
    font-size: calc(var(--t-body) * 3); /* three times as big as before */
  }
  .tocast {
    right: 2.5vw;
    font-size: calc(var(--t-body) * 2); /* twice as big */
  }
  /* ✚ responsive (8 Dec) · RingScreen */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .ringscreen {
      overflow-y: auto;
      padding: 2vh 3vw;
    }
    .ringbox {
      position: relative;
      left: auto;
      top: auto;
      height: auto;
      width: 100%;
      transform: none;
    }
    .pic {
      display: none;
    }
    /* on a phone the weather and the two buttons follow the ring, one under the other */
    .weatherspot,
    .corner {
      position: static;
      transform: none;
      width: auto;
      margin-top: 2vh;
    }
    .tostart,
    .tocast {
      font-size: calc(var(--t-body) * 1.5);
      margin-right: 24px;
    }
  }

</style>
