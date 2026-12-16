<!--
  Start.svelte — the start screen: the title block and the lead, before the ring.
  It only shows things and reports clicks: the buttons call the functions Story.svelte
  passes in (onbegin, onring …), which is how a child component talks back to its parent.
-->
<script>
  //    start: the words, from story.json · herX: the picture of her X · the on… props are
  //    "callback props": functions the parent passes in, called when a button is clicked.
  //    Each has a default that does nothing (() => {}), so the screen works before they exist.

// ✚ responsive (8 Dec) · Start
let { start, herX, saved = null, onbegin = () => {}, onring = () => {}, onabout = () => {}, oncontinue = () => {} } = $props()
  // fit (lib/fit.js) shrinks the words a little if they don't fit the screen (see --fit below)
  import { fit, COMPACT } from '../lib/fit.js'

import Essay from './Essay.svelte'

  // ✚ ADDED (8 Dec): the landing page as slides, one click at a time (story.json → start → slides).
  //   A slide is a picture and some words; { "cover": true } is the old title page (her X, the
  //   title, the lead, the punch line). The buttons (begin, the ring, About, continue) come on the last.
  import { getContext } from 'svelte'
  import { fade } from 'svelte/transition'
  const { asset, data } = getContext('herMark')

  // no "slides" in story.json? then one slide: the title page, as before
  const slides = $derived(start.slides?.length ? start.slides : [{ cover: true }])
  let index = $state(0) // which slide is showing (0 = the first)
  const slide = $derived(slides[Math.min(index, slides.length - 1)])
  const last = $derived(index >= slides.length - 1)

  // a slide's picture: a file path ("src") or a plate from archive.json ("plate"); neither → a placeholder
  //   a plate brings its own description and credit, unless the slide gives its own "alt" and "caption"
  const plate = $derived(data.archive.plates[slide.image?.plate] ?? null)
  const picture = $derived(plate ? asset(plate.src) : slide.image?.src ? asset(slide.image.src) : null)
  const alt = $derived(slide.image?.alt || plate?.alt || '')
  const caption = $derived(slide.image?.caption || (plate ? `${plate.label} · ${plate.credit}, ${plate.license}` : ''))

  function next() {
    if (last) onbegin() // past the last slide: into the story
    else index += 1
  }
  function back() {
    if (index > 0) index -= 1
  }

  // ← → step through the slides (Story.svelte leaves the arrows to this screen)
  let box // this screen on the page (bind:this below fills it in)
  function onKey(event) {
    // like Story.svelte: on a Webflow page, only while the reader is pointing at, or inside, the app
    const app = box?.closest('.story')
    if (!app || !(app.matches(':hover') || app.contains(document.activeElement))) return
    if (document.querySelector('[aria-modal="true"]')) return // About is open on top: the arrows are its
    if (event.target.closest?.('input, textarea')) return // typing, not stepping
    if (event.key === 'ArrowRight') next()
    if (event.key === 'ArrowLeft') back()
  }

</script>

<svelte:window onkeydown={onKey} />

<!-- ✚ REPLACED (8 Dec): this markup used to be one title page (steps 4–5, STARTM1–STARTM4). It is now
     slides: one shows at a time, {#key index} swaps them, and the buttons come on the last one. -->
<section class="screen start" class:cover={slide.cover} bind:this={box} use:fit={{ min: 0.5, scrollWhen: COMPACT, key: index }}>
  {#key index}
    {#if slide.cover}
      <!-- the title page: her X, glowing, and the words from start.kicker, .title, .subtitle, .lead, .punch -->
      <div class="neon" in:fade={{ duration: 400 }}><div class="mark" style:--x="url({herX})" role="img" aria-label="Her mark: an X"></div></div>
      <div class="copy" in:fade={{ duration: 400 }}>
        <p class="kicker">{start.kicker}</p>
        <h1>{start.title}</h1>
        <p class="sub">{start.subtitle}</p>
        <div class="lead"><Essay paras={start.lead} /></div>
        <p class="punch">{start.punch}</p>
        {#if last}{@render actions()}{/if}
      </div>
    {:else}
      <!-- a slide: its picture (or a placeholder), and its words -->
      <figure class="picture" in:fade={{ duration: 400 }}>
        {#if picture}<img src={picture} {alt} />{:else}<div class="todo">a picture to find</div>{/if}
        {#if caption}<figcaption>{caption}</figcaption>{/if}
      </figure>
      <div class="copy" in:fade={{ duration: 400 }}>
        {#if slide.kicker}<p class="kicker">{slide.kicker}</p>{/if}
        {#if slide.title}<h1>{slide.title}</h1>{/if}
        {#if slide.text}<div class="lead"><Essay paras={slide.text} /></div>{/if}
        {#if last}{@render actions()}{/if}
      </div>
    {/if}
  {/key}

  <!-- where you are, and the way on: ← · one dot a slide · next → -->
  {#if slides.length > 1}
    <nav class="steps" aria-label="Slides">
      <button class="back" onclick={back} disabled={index === 0} aria-label="Previous slide">←</button>
      {#each slides as _, i}
        <button class="dot" class:on={i === index} onclick={() => (index = i)} aria-label="Slide {i + 1} of {slides.length}" aria-current={i === index ? 'step' : undefined}></button>
      {/each}
      {#if !last}<button class="next" onclick={next}>next →</button>{/if}
    </nav>
  {/if}
</section>

<!-- the buttons, written once and shown on the last slide ({@render actions()} above) -->
{#snippet actions()}
  <div class="begin">
    <button class="arrow" onclick={onbegin} aria-label="Begin">→</button>
    <div>
      <button class="what" onclick={onbegin}><span class="kicker">{start.begin}</span><b>{start.beginWhat}</b></button>
      <button class="or" onclick={onring}>{start.beginOr}</button>
    </div>
  </div>
  <button class="about" onclick={onabout}>{start.about} ↗</button>
  {#if saved}
    <button class="continue" onclick={oncontinue}>continue where you left off: <b>{saved.id} · {saved.name}</b> →</button>
  {/if}
{/snippet}

<style>
  /* ✏️ STEP 4 · STARTS1 · the start screen's layout */
  .start {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    align-items: center;
    gap: clamp(20px, 5vw, 80px);
    padding: clamp(24px, 6vh, 80px) clamp(20px, 6vw, 96px);
    overflow-y: auto;
  }
  /* her X, in her red: the picture is used as a stencil (mask) over a red square */
  /* ✚ dark theme (8 Dec) · Start */
  /* the glow sits on a box around the X: a mask would cut a glow on the X itself away */
  .neon {
    justify-self: end;
    width: min(100%, 36vw);
    filter: drop-shadow(0 0 14px rgba(205, 126, 126, 0.5)) drop-shadow(0 0 42px rgba(167, 158, 219, 0.35)); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  .mark {
    width: 100%;
    aspect-ratio: 452 / 296;
    background: var(--her);
    -webkit-mask: var(--x) center / contain no-repeat;
    mask: var(--x) center / contain no-repeat;
  }
  .copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    /* ✚ responsive (8 Dec) · Start */
    gap: calc(clamp(8px, 1.8vh, 20px) * var(--fit, 1));
    min-width: 0;
    max-width: 36em;
  }
  /* --fit is 1, or less when fit.js has had to shrink the words to fit the screen.
     Every size below is multiplied by it, so they all shrink together. */
  .copy .kicker {
    font-size: calc(var(--t-chip) * var(--fit, 1));
  }
  h1 {
    /* min(…vw, …vh): as big as the window's width allows, but never taller than it allows.
       A long title wraps onto balanced lines. */
    font-size: calc(clamp(40px, min(7.5vw, 12vh), 128px) * var(--fit, 1));
    font-weight: 900;
    letter-spacing: 0.02em;
    line-height: 0.95;
    text-wrap: balance;
  }
  .sub {
    font-style: italic;
    font-size: calc(var(--t-slot) * var(--fit, 1));
    line-height: 1.25;
    color: var(--ink);
  }
  .lead,
  .lead :global(.essay) {
    /* ✚ responsive (8 Dec) · Start */
    font-size: calc(clamp(17px, min(1.9vw, 3.2vh), 26px) * var(--fit, 1));
    line-height: 1.35;
    color: var(--ink-2);
  }
  .punch {
    font-family: var(--display);
    font-weight: 800;
    /* ✚ responsive (8 Dec) · Start */
    font-size: calc(clamp(26px, min(3.6vw, 6.2vh), 58px) * var(--fit, 1));
    line-height: 1.04;
    color: var(--ink);
  }
  .begin {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .arrow {
    display: grid;
    place-content: center;
    /* ✚ responsive (8 Dec) · Start */
    width: max(44px, calc(clamp(56px, 9vh, 84px) * var(--fit, 1)));
    height: max(44px, calc(clamp(56px, 9vh, 84px) * var(--fit, 1)));
    border: 2px solid var(--ink);
    border-radius: 50%;
    font-size: 34px;
    transition:
      background 0.2s,
      color 0.2s;
  }
  .arrow:hover {
    background: var(--ink);
    color: var(--paper);
  }
  .what {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  /* ✚ responsive (8 Dec) · Start */
  .what b {
    font-size: calc(var(--t-body) * var(--fit, 1));
    font-family: var(--display);
    font-weight: 800;
    color: var(--ink);
  }
  .or {
    margin-top: 4px;
    /* ✚ responsive (8 Dec) · Start */
    font-style: italic;
    font-size: calc(var(--t-cap) * var(--fit, 1));
    color: var(--ink-3);
    text-decoration: underline;
    text-decoration-color: var(--line);
  }
  .about {
    padding: 6px 12px;
    /* ✚ responsive (8 Dec) · Start */
    border: 2px solid var(--ink);
    font-size: calc(var(--t-body) * var(--fit, 1));
    font-family: var(--display);
    font-weight: 800;
    color: var(--ink);
  }
  .about:hover {
    background: var(--paper-hi);
  }
  /* ✚ responsive (8 Dec) · Start */
  .continue {
    font-size: calc(var(--t-cap) * var(--fit, 1));
    color: var(--ink-3);
  }
  .continue b {
    color: var(--her);
  }
  /* ✚ responsive (8 Dec) · Start */
  /* a phone or an upright tablet: one column, her X above the words, centred on a tablet */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .start {
      grid-template-columns: minmax(0, 40em);
      justify-content: center;
      align-items: start;
    }
    /* ✚ dark theme (8 Dec) · Start */
    .neon {
      justify-self: start;
      width: 46vw;
    }
  }
  /* ✏️ end of STARTS1 */

  /* ✚ ADDED (8 Dec): the slides */
  /* a slide's picture, where her X is on the title page */
  .picture {
    justify-self: end;
    width: min(100%, 36vw);
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .picture img,
  .picture .todo {
    width: 100%;
    aspect-ratio: 4 / 3;
    border-radius: 4px;
  }
  .picture img {
    /* ✚ CHANGED (8 Dec, slide pictures): a picture keeps its own shape (was cropped to 4:3),
       so a screenshot is never cut off; a tall one stops at 62% of the screen's height */
    aspect-ratio: auto;
    height: auto;
    max-height: 62vh;
    object-fit: contain;
    object-position: left top;
    filter: var(--photo);
    box-shadow: 0 0 60px rgba(148, 142, 207, 0.22); /* a little bulb light round it */
  }
  .picture .todo {
    display: grid;
    place-content: center;
    border: 1.5px dashed var(--ink-3);
    font-size: var(--t-cap);
    font-style: italic;
    color: var(--ink-3);
  }
  .picture figcaption {
    font-size: var(--t-chip);
    font-style: italic;
    color: var(--ink-3);
  }
  /* a slide's heading is smaller than the title page's */
  .start:not(.cover) h1 {
    font-size: calc(clamp(30px, min(4.8vw, 8.5vh), 86px) * var(--fit, 1));
    line-height: 1;
  }
  /* ← · · · next →, in the bottom right corner */
  .steps {
    position: absolute;
    right: 5vw;
    bottom: 4vh;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .dot {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1.5px solid var(--ink-3);
  }
  .dot.on {
    background: var(--her);
    border-color: var(--her);
    box-shadow: 0 0 8px rgba(205, 126, 126, 0.8); /* the neon: the coral letters */
  }
  .back,
  .next {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-cap);
    color: var(--ink);
  }
  .back:disabled {
    opacity: 0.25;
    cursor: default;
  }
  .next {
    padding: 6px 16px;
    border: 2px solid var(--ink);
    border-radius: 999px;
  }
  .next:hover {
    background: var(--ink);
    color: var(--paper);
  }
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    /* on a phone the picture, the words and the dots sit together in the middle, not spread down the screen */
    .start:not(.cover) {
      align-content: start; /* (older browsers) */
      align-content: safe center;
    }
    .picture {
      justify-self: start;
      width: 100%;
    }
    .steps {
      position: static;
      justify-self: start;
      margin-top: 6px;
    }
  }
</style>
