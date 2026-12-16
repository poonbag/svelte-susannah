<!--
  WordRing.svelte — her testimony of 1845 as a ring round her mark, drawn on a <canvas>:
  one stroke per word, in reading order, as long as the word. Sentences that many other files
  share (the form talking) are faint; the one she volunteered — "my father James Bates died in
  the army" — is red. A dot marks the words the sentiment machine counted; dashed strokes are the
  machine's misreadings. Point at a sentence to read it; click to open its page.
-->
<script>
  // ✏️ STEP 25 · WR1 · the words, laid round the circle
  //    Every word gets a "tick" with its angle. Two empty ticks between sentences leave a gap.
  //    On a canvas nothing is an element you can hover — so we work out which sentence the
  //    pointer is over from its angle round the centre (Math.atan2).
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'

  let { sentences = [], vader = [], misread = [], crop = 'herMark', page = null } = $props()
  const { data, asset, openView } = getContext('herMark')

  const FIRST_PAGE = '53808624-p12' // the deposition's first page; sentences 9 on are on the next
  const clean = (word) => word.replace(/[^A-Za-z0-9]/g, '')
  const counted = $derived(new Set(vader))
  const misreadings = $derived(new Set(misread))

  const ticks = $derived.by(() => {
    const list = []
    sentences.forEach((sentence, si) => {
      if (si) list.push(null, null) // a breath between sentences
      for (const word of sentence.text.split(/\s+/).map(clean).filter(Boolean)) list.push({ si, word })
    })
    return list
  })
  const step = $derived(360 / ticks.length) // degrees per tick

  let box = $state(0) // the canvas's width in CSS pixels (bind:clientWidth)
  let canvas = $state()
  let hovered = $state(null) // index of the sentence under the pointer
  const shade = (s) => (s.ink ? 1 : 0.2 + 0.8 * s.opacity) // how dark a sentence is drawn
  // ✏️ end of WR1

  // ✏️ STEP 25 · WR2 · draw on the canvas whenever its size or the hovered sentence changes
  //    A canvas is a grid of pixels. We make it devicePixelRatio times bigger than it looks so it
  //    stays sharp on a retina screen, then scale the drawing back down.
  //    ⬇ paste here ⬇
  $effect(() => {
    if (!canvas || !box) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = box * ratio
    canvas.height = box * ratio
    const ctx = canvas.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.clearRect(0, 0, box, box)

    const centre = box / 2
    const scale = box / 264 // the drawing was designed 264px wide
    const r0 = 84 * scale // where the strokes start
    const styles = getComputedStyle(canvas)
    const ink = styles.getPropertyValue('--ink').trim() || '#15130f'
    const red = styles.getPropertyValue('--her').trim() || '#a3271b'

    ticks.forEach((tick, i) => {
      if (!tick) return
      const sentence = sentences[tick.si]
      const angle = ((i * step - 90) * Math.PI) / 180
      const length = (6 + Math.min(14, tick.word.length) * 2.4) * scale
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      let alpha = shade(sentence)
      if (hovered !== null) alpha = hovered === tick.si ? 1 : alpha * 0.4
      ctx.globalAlpha = alpha
      ctx.strokeStyle = ctx.fillStyle = sentence.ink ? red : ink
      ctx.lineWidth = (sentence.ink ? 2.2 : 1.5) * Math.sqrt(scale)
      ctx.setLineDash(misreadings.has(tick.word) ? [2, 2] : [])
      ctx.beginPath()
      ctx.moveTo(centre + r0 * cos, centre + r0 * sin)
      ctx.lineTo(centre + (r0 + length) * cos, centre + (r0 + length) * sin)
      ctx.stroke()
      if (counted.has(tick.word.toLowerCase())) {
        const r = r0 + length + 4.5 * scale
        ctx.beginPath()
        ctx.arc(centre + r * cos, centre + r * sin, 2 * scale, 0, Math.PI * 2)
        ctx.fill()
      }
    })
    ctx.globalAlpha = 1
  })
  // ✏️ end of WR2

  // ✏️ STEP 25 · WR3 · which sentence is under the pointer, and what a click opens
  //    sentenceAt() turns the pointer's position into an angle, then into a sentence.
  //    ⬇ paste here ⬇
  function sentenceAt(event) {
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    const distance = Math.hypot(x, y) / (rect.width / 264)
    if (distance < 70 || distance > 150) return null // inside the X or outside the ring
    const degrees = ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360
    return ticks[Math.round(degrees / step)]?.si ?? null
  }
  function open(si) {
    if (si === null) return
    if (sentences[si].ink) openView({ crop: 'diedInTheArmy' })
    else openView({ page: si >= 9 ? page : FIRST_PAGE })
  }
  // ✏️ end of WR3
</script>

<!-- ✏️ STEP 25 · WRM1 · the canvas, her X in the middle -->
<!--    title= on the canvas: the browser's own tooltip shows the sentence under the pointer. -->
<!--    ⬇ paste here ⬇ -->
<figure class="wordring" role="group" aria-label="Her testimony, {sentences.length} sentences, as a circle of strokes round her mark">
  <div class="ring" bind:clientWidth={box}>
    <canvas
      bind:this={canvas}
      aria-hidden="true"
      onpointermove={(e) => (hovered = sentenceAt(e))}
      onpointerleave={() => (hovered = null)}
      onclick={(e) => open(sentenceAt(e))}
      style:cursor={hovered === null ? 'default' : 'pointer'}
      title={hovered === null ? null : `“${sentences[hovered].text.replace(/\n/g, ' ')}”${sentences[hovered].share ? ` · ${sentences[hovered].share} other files share it` : ''}`}
    ></canvas>
    <button class="x" onclick={() => openView({ crop, page })} aria-label="Her mark, an X: open the page" style:mask-image="url({asset(data.archive.herX.src)})" style:-webkit-mask-image="url({asset(data.archive.herX.src)})"></button>
  </div>
</figure>
<!-- ✏️ end of WRM1 -->

<style>
  /* ✏️ STEP 25 · WRS1 · the ring's look */
  /*    The canvas fills its box; her X sits in the middle, cut out of her red. */
  /*    ⬇ paste here ⬇ */
  .wordring {
    margin: 0;
    width: 100%;
  }
  .ring {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .x {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 36%;
    aspect-ratio: 1.5;
    translate: -50% -50%;
    background: var(--her);
    mask-size: contain;
    mask-repeat: no-repeat;
    mask-position: center;
    -webkit-mask-size: contain;
    -webkit-mask-repeat: no-repeat;
    -webkit-mask-position: center;
    cursor: zoom-in;
  }
  /* ✏️ end of WRS1 */
</style>
