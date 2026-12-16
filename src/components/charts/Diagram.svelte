<!--
  Diagram.svelte — the little drawings of who is tied to whom, and the house plan:
  · people as signs on a page, joined by lines: married (a double line), parent (a single line),
    dashed (vouched for). A line can be drawn on as you watch (the love story's chord of 1788),
    with a heart that beats where it closes.
  · a floor plan (units: …): rooms as boxes, who slept where, in blueprint blue; hers in red.
-->
<script>
  // ✏️ STEP 24 · DG1 · nodes, links, and the plan's units
  //    The nodes and links are already placed (x, y) in the data, in the drawing's own units (box).
  //    We look each link's two ends up by id, so a line knows where to start and stop.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'

  let { nodes = [], links = [], box = [0, 0, 264, 264], w = 264, units = null, height = 0, blueprint = false, circle = null, heart = null, labels = [], bracket = null, aria = '' } = $props()
  const { data, toggleFocus } = getContext('herMark')

  const byId = $derived(Object.fromEntries(nodes.map((n) => [n.id, n])))
  const ends = (link) => [byId[link.from], byId[link.to]]
  // a married couple's double line: two lines, 3 units either side of the real one
  function doubled(a, b) {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = Math.hypot(dx, dy) || 1
    const [ox, oy] = [(-dy / length) * 3, (dx / length) * 3]
    return [
      [a.x + ox, a.y + oy, b.x + ox, b.y + oy],
      [a.x - ox, a.y - oy, b.x - ox, b.y - oy],
    ]
  }
  const HEART = 'M0 9 C-11.7 0 -13.6 -9.7 -6.8 -11.2 C-3.1 -12 -0.8 -9.4 0 -7 C0.8 -9.4 3.1 -12 6.8 -11.2 C13.6 -9.7 11.7 0 0 9 Z'
  const pick = (id) => data.cast[id] && toggleFocus('person', id)

  // the floor plan: one unit = this many pixels
  const scale = $derived(units ? w / units : 1)
  // ✏️ end of DG1
</script>

<!-- ✏️ STEP 24 · DGM1 · draw the plan, or the people and their lines -->
<!--    Two kinds: a floor plan (units) or people and lines (nodes and links). -->
<!--    ⬇ paste here ⬇ -->
{#if units}
  <svg class="plan" class:blueprint width={w} height={height * scale} viewBox="0 0 {w} {height * scale}" role="img" aria-label={aria}>
    {#each nodes as room}
      <g class:her={room.hers}>
        <title>{room.title}</title>
        <rect x={room.x * scale} y={room.y * scale} width={room.w * scale} height={room.h * scale} />
        <text class="room" x={room.x * scale + 6} y={room.y * scale + 14}>{room.label}</text>
        {#if room.sub}<text class="who" x={(room.x + room.w / 2) * scale} y={(room.y + room.h / 2) * scale + 9}>{room.sub}</text>{/if}
      </g>
    {/each}
  </svg>
{:else}
  <svg class="diagram" width={w} viewBox={box.join(' ')} role="group" aria-label={aria}>
    {#if circle}<circle class="guide" cx={circle[0]} cy={circle[1]} r={circle[2]} />{/if}
    {#if bracket}<path class="bracket" d="M{bracket[0]} {bracket[2] - 8} V{bracket[2]} H{bracket[1]} V{bracket[2] - 8}" />{/if}

    {#each links as link}
      {@const [a, b] = ends(link)}
      {#if a && b}
        <g class="link {link.kind}" class:love={link.tone === 'love'} class:draw={link.draw}>
          {#if link.kind === 'married' && !link.draw}
            {#each doubled(a, b) as [x1, y1, x2, y2]}<line {x1} {y1} {x2} {y2} />{/each}
          {:else}
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} pathLength="1" />
          {/if}
          {#if link.label}<text class="year" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 8}>{link.label}</text>{/if}
        </g>
      {/if}
    {/each}

    {#if heart}<g transform="translate({heart[0]}, {heart[1]})"><path class="heart" d={HEART} /></g>{/if}

    {#each nodes as node}
      <g class="node" class:her={node.hers} class:text={node.text} role="button" tabindex="-1" onclick={() => pick(node.id)} onkeydown={() => {}}>
        <title>{node.title ?? data.cast[node.id]?.name ?? node.label}</title>
        {#if node.text}
          <text class="name" x={node.x} y={node.y + 5}>{node.label}</text>
        {:else}
          {@const size = node.size ?? 40}
          {#if node.square}
            <rect class="square" x={node.x - size / 2} y={node.y - size / 2} width={size} height={size} />
          {:else}
            <circle cx={node.x} cy={node.y} r={size / 2} />
          {/if}
          {#if node.glyph}<foreignObject x={node.x - size * 0.33} y={node.y - size * 0.33} width={size * 0.66} height={size * 0.66}><Glyph name={node.glyph} size={size * 0.66} /></foreignObject>{/if}
          {#if node.label}<text class="name" x={node.x} y={node.below ? node.y + size / 2 + 18 : node.y - size / 2 - 8}>{node.label}</text>{/if}
        {/if}
      </g>
    {/each}

    {#each labels as l}<text class="note" class:her={l.hers} x={l.x} y={l.y}>{l.text}</text>{/each}
  </svg>
{/if}
<!-- ✏️ end of DGM1 -->

<style>
  /* ✏️ STEP 24 · DGS1 · the diagram's look, and the chord being drawn */
  /*    The lines, the circles, the heart that beats, and the plan in blueprint blue. */
  /*    ⬇ paste here ⬇ */
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .guide {
    fill: none;
    stroke: var(--line);
    stroke-dasharray: 2 4;
  }
  .link line {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .link.dashed line {
    stroke-dasharray: 4 4;
  }
  .link.love line {
    stroke: var(--love);
    stroke-width: 5;
    stroke-linecap: round;
  }
  /* the chord draws itself: its dash is as long as the line, and slides from hidden to shown */
  .link.draw line {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: draw 1.5s ease-in-out 0.9s forwards;
  }
  @keyframes draw {
    to {
      stroke-dashoffset: 0;
    }
  }
  .year {
    font-family: var(--display);
    font-size: 16px;
    font-weight: 800;
    text-anchor: middle;
    fill: var(--ink);
  }
  .love .year {
    fill: var(--love);
  }
  .heart {
    fill: var(--love);
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center;
    animation:
      appear 0.6s ease-out 2.4s forwards,
      beat 2.8s ease-in-out 3s infinite;
  }
  @keyframes appear {
    to {
      opacity: 1;
    }
  }
  @keyframes beat {
    0%, 48%, 100% { transform: scale(1); }
    12% { transform: scale(1.3); }
    24% { transform: scale(1); }
    36% { transform: scale(1.16); }
  }
  @media (prefers-reduced-motion: reduce) {
    .link.draw line,
    .heart {
      animation: none;
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }
  .node {
    cursor: pointer;
  }
  .node circle {
    fill: var(--paper);
    stroke: var(--ink);
    stroke-width: 2;
  }
  .node.her circle {
    stroke: var(--her);
    stroke-width: 2.6;
  }
  .square {
    fill: var(--ring-lemon);
  }
  .name {
    font-family: var(--serif);
    font-size: 16px;
    font-weight: 600;
    text-anchor: middle;
    fill: var(--ink);
  }
  .her .name,
  .note.her {
    fill: var(--her);
  }
  .note {
    font-size: 13px;
    font-style: italic;
    text-anchor: middle;
    fill: var(--ink-3);
  }
  .bracket {
    fill: none;
    stroke: var(--her);
    stroke-width: 3;
  }
  .node.her :global(svg) {
    color: var(--her);
  }
  /* the floor plan, in blueprint blue */
  .plan rect {
    fill: none;
    stroke: var(--record);
    stroke-width: 1.5;
  }
  .plan .her rect {
    stroke: var(--her);
    stroke-width: 3.5;
  }
  .room {
    font-size: 11px;
    fill: var(--record);
  }
  .who {
    font-size: 13px;
    text-anchor: middle;
    fill: var(--ink);
  }
  .her .who {
    font-weight: 700;
  }
  /* ✏️ end of DGS1 */
</style>
