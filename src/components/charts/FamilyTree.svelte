<!--
  ✚ ADDED (16 Dec) · FamilyTree.svelte — her eight children as a tree in flower, from Bass,
  History of Braintree (1883), pp. 115–117. Drawn like the rest of the story: hairlines, dots
  (filled: Bass gives a birth date · hollow: he doesn't), her ages in her red, the frieze's sprigs.
  Susannah and Curtis are the root. Each child is a dot in a line-drawn flower, on their own branch,
  in Bass's order, left to right; each grandchild is a small dot further out, their name along the
  spoke the way the ring writes its dates. A death in childhood is in the colour of loss. A pink
  thread joins two cousins who married. Point at (or tab to) anyone: the caption says what Bass says.

  The flower round each dot is drawn in <defs> below. To use your own drawing instead, give the block
  "art": { "flower": "remake/tree/flower.svg" } (a square SVG, drawn in a 100 × 100 frame in Figma
  and exported, in public/remake/tree/); "small" does the same for the grandchildren's flowers.
-->
<script>
  import { getContext } from 'svelte'

  // root: the two at the bottom · children: [{ n, name, text, dated, age?, person?, kids: [{ name, text, dated?, young? }] }]
  // loops: [{ a: [child, grandchild], b: [child, grandchild], label, marks, note }] · art: your own drawings (above)
  let { root = {}, children = [], loops = [], art = null, w = 820, aria = '', intro = '' } = $props()
  const { data, toggleFocus, asset } = getContext('herMark')
  const uid = $props.id() // so two trees on one page don't share their drawings' ids
  const herX = $derived(data?.archive?.herX?.src ? asset(data.archive.herX.src) : null)

  // ── the drawing's own units: (0, 0) is the middle of the crown, and up is minus ──
  const R1 = 250 // the children sit on this circle
  const R2 = 392 // the grandchildren on this one
  const FROM = 174 // the crown runs from 174° (left) …
  const TO = 6 // … to 6° (right), counted the maths way, anticlockwise from "east"
  const GAP = 0.9 // the space between two families, in grandchild places
  const ALONE = 2 // the places a child with no children of their own takes up
  const FORK = 34 // where the trunk forks (y)

  const rad = (deg) => (deg * Math.PI) / 180
  const polar = (r, deg) => [r * Math.cos(rad(deg)), -r * Math.sin(rad(deg))]
  const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`

  // a point and its direction along a cubic Bézier, for hanging sprigs on a branch
  function along(p, t) {
    const u = 1 - t
    const at = (i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]
    const d = (i) => 3 * u * u * (p[1][i] - p[0][i]) + 6 * u * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i])
    return { x: at(0), y: at(1), deg: (Math.atan2(d(1), d(0)) * 180) / Math.PI }
  }

  // lay out the crown: each grandchild gets one place along the arc, each childless child two,
  // with a gap between families; every place then becomes an angle
  const crown = $derived.by(() => {
    const places = children.reduce((n, c) => n + (c.kids?.length || ALONE), 0) + GAP * (children.length - 1)
    const step = (FROM - TO) / places
    let place = 0
    return children.map((c, i) => {
      const n = c.kids?.length || ALONE
      const first = place
      place += n + GAP
      const a = FROM - (first + n / 2) * step
      const at = polar(R1, a)
      // the branch: up out of the fork, then out along its own direction to the child
      const side = Math.cos(rad(a))
      const start = [side * 4, FORK + 26 * (1 - Math.sin(rad(a)))]
      const bez = [start, [start[0] + side * 30, start[1] - 110], polar(R1 * 0.55, a + side * 10), at]
      // two sprigs on each branch, low down, one each side
      const sprigs = [0.2, 0.33].map((t, k) => ({ ...along(bez, t), flip: k % 2 ? 1 : -1 }))
      // the name is written along the branch, reading left to right: on the left half the branch
      // is followed from the child in, and the name sits under it; on the right, trunk out, above it
      const left = a > 90
      const run = left ? [bez[3], bez[2], bez[1], bez[0]] : bez
      let length = 0
      for (let k = 1; k <= 40; k++) {
        const p0 = along(bez, (k - 1) / 40)
        const p1 = along(bez, k / 40)
        length += Math.hypot(p1.x - p0.x, p1.y - p0.y)
      }
      const label = { d: `M${pt(run[0])} C${pt(run[1])} ${pt(run[2])} ${pt(run[3])}`, anchor: left ? 'start' : 'end', offset: left ? 30 : length - 30, dy: left ? 17 : -7 }
      const kids = (c.kids ?? []).map((kid, j) => {
        const ka = FROM - (first + j + 0.5) * step
        const kat = polar(R2, ka)
        return { ...kid, j, a: ka, at: kat, twig: `M${pt(at)} Q${pt(polar(R1 + 80, ka))} ${pt(kat)}` }
      })
      return { ...c, i, a, at, path: `M${pt(bez[0])} C${pt(bez[1])} ${pt(bez[2])} ${pt(bez[3])}`, sprigs, label, kids }
    })
  })

  // a grandchild's name runs outward along its own spoke, like the dates round the ring;
  // on the left half it's turned round to read
  const spoke = (a) => (a > 90 ? { r: 180 - a, anchor: 'end' } : { r: -a, anchor: 'start' })

  // the cousins' threads: from the end of one name, out round the crown, and in to the end of the
  // other, so they never cross a name (a name's length is guessed from its letters)
  const find = ([child, kid]) => crown.find((c) => c.name === child)?.kids.find((k) => k.name === kid)
  const nameEnd = (k) => R2 + 16 + k.name.length * 7.8 + 12
  const threads = $derived(
    loops
      .map((l) => ({ ...l, from: find(l.a), to: find(l.b) }))
      .filter((l) => l.from && l.to)
      .map((l) => {
        const [p, q] = l.from.a > l.to.a ? [l.from, l.to] : [l.to, l.from] // left one first
        const between = crown.flatMap((c) => c.kids).filter((k) => k.a <= p.a && k.a >= q.a)
        const out = Math.max(...between.map(nameEnd)) + 60
        const ends = [polar(nameEnd(p), p.a), polar(out, p.a + 3), polar(out, q.a - 3), polar(nameEnd(q), q.a)]
        return { ...l, d: `M${pt(ends[0])} C${pt(ends[1])} ${pt(ends[2])} ${pt(ends[3])}`, mid: along(ends, 0.5) }
      }),
  )

  // what's pointed at: a child { i }, or a grandchild { i, j }
  let active = $state(null)
  const partners = $derived(active?.j === undefined ? [] : threads.filter((t) => [t.from, t.to].includes(crown[active.i]?.kids[active.j])))
  function lit(i, j) {
    if (!active) return true
    if (active.j === undefined) return i === active.i
    if (i === active.i && (j === undefined || j === active.j)) return true
    return partners.some((t) => [t.from, t.to].includes(crown[i]?.kids[j]))
  }
  const shown = $derived(active ? (active.j === undefined ? crown[active.i] : { ...crown[active.i].kids[active.j], parent: crown[active.i] }) : null)
  const isOn = (i, j) => active && active.i === i && active.j === j

  function pick(person) {
    if (person.person) toggleFocus('person', person.person)
  }
  function keys(event, person) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pick(person)
    }
  }

  // your own drawings, if the block names any
  const own = (part) => (art?.[part] ? asset(art[part]) : null)

  // the two at the root, as tags: a box round each name, hers in her red
  const tagWidth = (name) => name.length * 11.6 + 24
</script>

<figure class="tree">
  <svg viewBox="-590 -600 1180 830" width={w} role="group" aria-label={aria}>
    <defs>
      <!-- a child's flower: eight petals in outline round the dot -->
      <symbol id="{uid}-flower" viewBox="-50 -50 100 100">
        {#each [0, 45, 90, 135, 180, 225, 270, 315] as turn}
          <path d="M0 -13 C-11 -22 -10 -42 0 -48 C10 -42 11 -22 0 -13Z" transform="rotate({turn})" />
        {/each}
      </symbol>
      <!-- a grandchild's: five small petals -->
      <symbol id="{uid}-small" viewBox="-50 -50 100 100">
        {#each [0, 72, 144, 216, 288] as turn}
          <path d="M0 -16 C-13 -24 -12 -42 0 -48 C12 -42 13 -24 0 -16Z" transform="rotate({turn})" />
        {/each}
      </symbol>
      <!-- the frieze's sprig: three leaves on a curved stalk -->
      <symbol id="{uid}-sprig" viewBox="0 -10 40 20" overflow="visible">
        <path class="stalk" d="M0 0 Q20 -1 38 -8" />
        <ellipse cx="11" cy="-4.5" rx="6.4" ry="2.8" transform="rotate(-35 11 -4.5)" />
        <ellipse cx="19" cy="2.8" rx="6.4" ry="2.8" transform="rotate(18 19 2.8)" />
        <ellipse cx="29" cy="-9" rx="6.4" ry="2.8" transform="rotate(-50 29 -9)" />
      </symbol>
      <!-- her X: her own mark, used as a stencil over her red (as on the ring) -->
      {#if herX}
        <mask id="{uid}-x" maskContentUnits="userSpaceOnUse" style="mask-type: alpha">
          <image href={herX} x="-32" y="-21" width="64" height="42" preserveAspectRatio="xMidYMid meet" />
        </mask>
      {/if}
    </defs>

    <!-- the trunk and the two at the root -->
    <g class="root">
      <line class="ground" x1="-300" y1="182" x2="300" y2="182" />
      <path class="trunk" d="M0 120 L0 {FORK + 8}" />
      <g transform="translate(0 146)">
        {#if herX}
          <rect class="x" x="-32" y="-21" width="64" height="42" mask="url(#{uid}-x)" />
        {:else}
          <path class="x-drawn" d="M-12 -12 L12 12 M12 -12 L-12 12" />
        {/if}
      </g>
      {#if root.her}
        {@const tw = tagWidth(root.her)}
        <g class="tag her" transform="translate({-46 - tw} 128)">
          <rect width={tw} height="36" /><text x={tw / 2} y="24" text-anchor="middle">{root.her}</text>
        </g>
      {/if}
      {#if root.him}
        {@const tw = tagWidth(root.him)}
        <g class="tag" transform="translate(46 128)">
          <rect width={tw} height="36" /><text x={tw / 2} y="24" text-anchor="middle">{root.him}</text>
        </g>
      {/if}
      {#if root.sub}<text class="sub" x="0" y="210" text-anchor="middle">{root.sub}</text>{/if}
    </g>

    <!-- the branches and twigs, with the frieze's sprigs -->
    {#each crown as c}
      <g class="limb" class:faint={!lit(c.i)} style:--i={c.i}>
        <path class="branch" d={c.path} pathLength="1" />
        {#each c.kids as k}
          <path class="twig" class:faint={!lit(c.i, k.j)} d={k.twig} pathLength="1" />
        {/each}
        {#each c.sprigs as s}
          <use class="sprig" href="#{uid}-sprig" x="0" y="-10" width="40" height="20" transform="translate({s.x.toFixed(1)} {s.y.toFixed(1)}) rotate({(s.deg + s.flip * 50).toFixed(1)})" />
        {/each}
      </g>
    {/each}

    <!-- the cousins who married: a pink thread round the outside -->
    {#each threads as t, n}
      <g class="thread" class:faint={active && !partners.includes(t)}>
        <path id="{uid}-thread-{n}" d={t.d} />
        <text dy="-9"><textPath href="#{uid}-thread-{n}" startOffset="50%" text-anchor="middle">{t.label}{#each t.marks ?? [] as m}<tspan class="mark {m.toLowerCase()}" dy="-6">{m}</tspan>{/each}</textPath></text>
      </g>
    {/each}

    <!-- the grandchildren: a dot in a small flower (a death in childhood: the colour of loss, no flower) -->
    {#each crown as c}
      {#each c.kids as k}
        {@const s = spoke(k.a)}
        <g
          class="kid"
          class:young={k.young}
          class:hollow={k.dated === false}
          class:on={isOn(c.i, k.j)}
          class:faint={!lit(c.i, k.j)}
          style:--i={c.i}
          tabindex="0"
          role="button"
          aria-label="{k.name}, child of {c.name}. {k.text}"
          onpointerenter={() => (active = { i: c.i, j: k.j })}
          onpointerleave={() => (active = null)}
          onfocus={() => (active = { i: c.i, j: k.j })}
          onblur={() => (active = null)}
          onclick={() => pick(k)}
          onkeydown={(e) => keys(e, k)}
        >
          <g transform="translate({k.at[0].toFixed(1)} {k.at[1].toFixed(1)})">
            {#if !k.young}
              {#if own('small')}
                <image class="bloom" href={own('small')} x="-12" y="-12" width="24" height="24" />
              {:else}
                <g transform="rotate({(90 - k.a).toFixed(1)})"><use class="bloom petals" href="#{uid}-small" x="-14" y="-14" width="28" height="28" /></g>
              {/if}
            {/if}
            <circle class="dot" r="4.6" />
          </g>
          <g transform="translate({k.at[0].toFixed(1)} {k.at[1].toFixed(1)}) rotate({s.r.toFixed(1)})">
            <text x={s.anchor === 'start' ? 16 : -16} y="0" text-anchor={s.anchor} dominant-baseline="central">{k.name}</text>
          </g>
        </g>
      {/each}
    {/each}

    <!-- the children: a dot in a flower, their number in Bass's order, their name along the branch -->
    {#each crown as c}
      <g
        class="child"
        class:hollow={!c.dated}
        class:named={c.person}
        class:on={isOn(c.i, undefined)}
        class:faint={!lit(c.i)}
        style:--i={c.i}
        tabindex="0"
        role="button"
        aria-label="{c.n}, {c.name}. {c.text}"
        onpointerenter={() => (active = { i: c.i })}
        onpointerleave={() => (active = null)}
        onfocus={() => (active = { i: c.i })}
        onblur={() => (active = null)}
        onclick={() => pick(c)}
        onkeydown={(e) => keys(e, c)}
      >
        <g transform="translate({c.at[0].toFixed(1)} {c.at[1].toFixed(1)})">
          {#if own('flower')}
            <image class="bloom" href={own('flower')} x="-25" y="-25" width="50" height="50" />
          {:else}
            <g transform="rotate({(90 - c.a).toFixed(1)})"><use class="bloom petals" href="#{uid}-flower" x="-25" y="-25" width="50" height="50" /></g>
          {/if}
          <circle class="dot" r="7.5" />
        </g>
        <path id="{uid}-along-{c.i}" d={c.label.d} fill="none" />
        <text class="name" dy={c.label.dy}><textPath href="#{uid}-along-{c.i}" startOffset={c.label.offset.toFixed(1)} text-anchor={c.label.anchor}><tspan class="n">{c.n}</tspan> {c.name}{#if c.age}<tspan class="age" dx="7">{c.age}</tspan>{/if}</textPath></text>
      </g>
    {/each}
  </svg>

  <!-- what the pointed-at person is, in Bass's words; the key when nobody is -->
  <figcaption aria-live="polite">
    {#if shown?.parent}
      <p><b>{shown.name}</b> <i>child of {shown.parent.name}</i></p>
      <p>{shown.text}</p>
      {#each partners as t}<p class="cousins">{t.note ?? t.label}</p>{/each}
    {:else if shown}
      <p><b>{shown.n}. {shown.name}</b>{#if shown.age} <span class="her">she was {shown.age}</span>{/if}</p>
      <p>{shown.text}</p>
    {:else}
      {#if intro}<p>{intro}</p>{/if}
      <p class="key">
        <span><svg viewBox="-6 -6 12 12" aria-hidden="true"><circle class="k-dot" r="4" /></svg>a birth date in Bass</span>
        <span><svg viewBox="-6 -6 12 12" aria-hidden="true"><circle class="k-hollow" r="4" /></svg>no year: set in his order</span>
        <span><svg viewBox="-6 -6 12 12" aria-hidden="true"><circle class="k-loss" r="4" /></svg>died a child</span>
        <span><b class="her">25</b>her age at the birth</span>
        <span><svg viewBox="0 0 34 12" aria-hidden="true"><path class="k-thread" d="M2 6 C11 0 23 12 32 6" /></svg>cousins who married</span>
      </p>
    {/if}
  </figcaption>
</figure>

<style>
  .tree {
    margin: 0;
  }
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  text {
    font-family: var(--serif);
    fill: var(--ink-2);
  }

  /* the wood: hairlines, like every other chart */
  .ground {
    stroke: var(--line);
    stroke-width: 1.5;
  }
  .trunk,
  .branch,
  .twig {
    fill: none;
    stroke: var(--ink-2);
    stroke-linecap: round;
    stroke-dasharray: 1;
    animation: grow 1.3s ease-out both;
    animation-delay: calc(var(--i, 0) * 110ms);
  }
  .trunk {
    stroke-width: 3;
  }
  .branch {
    stroke-width: 2;
  }
  .twig {
    stroke: var(--ink-3);
    stroke-width: 1.2;
    animation-delay: calc(700ms + var(--i) * 110ms);
  }
  /* the frieze's sprigs, in its sage */
  .sprig {
    fill: #6f8f84; /* ✚ light theme (16 Dec) · Newtown Tobacconist: sage from the wall */
    fill-opacity: 0.75;
    stroke: none;
    animation: fade 0.8s both;
    animation-delay: calc(900ms + var(--i) * 110ms);
  }
  .stalk {
    fill: none;
    stroke: #6f8f84;
    stroke-opacity: 0.75;
    stroke-width: 1.6;
  }

  /* the root: her X in her red, glowing, and the two names as tags */
  .x {
    fill: var(--her);
    filter: drop-shadow(0 0 6px rgba(205, 126, 126, 0.85));
  }
  .x-drawn {
    fill: none;
    stroke: var(--her);
    stroke-width: 5;
    stroke-linecap: round;
    filter: drop-shadow(0 0 6px rgba(205, 126, 126, 0.85));
  }
  .tag rect {
    fill: var(--paper-hi);
    stroke: var(--ink-3);
    stroke-width: 1.5;
  }
  .tag text {
    font-size: 21px;
    fill: var(--ink);
  }
  .tag.her rect {
    stroke: var(--her);
  }
  .tag.her text {
    fill: var(--her);
  }
  .sub {
    font-style: italic;
    font-size: 17px;
    fill: var(--ink-3);
  }

  /* the people: dots, filled where Bass gives a birth date, hollow where he doesn't */
  .dot {
    fill: var(--ink);
  }
  .hollow > g > .dot {
    fill: var(--paper-hi);
    stroke: var(--ink);
    stroke-width: 2;
  }
  .young .dot {
    fill: var(--loss);
    stroke: none;
  }
  .petals {
    fill: var(--paper-hi);
    stroke: var(--ink-3);
    stroke-width: 1.4;
  }
  .bloom {
    transform-box: fill-box;
    transform-origin: center;
  }
  .kid .petals {
    stroke: var(--ink-3);
    stroke-width: 1.5;
  }
  .bloom {
    animation: bloom 0.6s cubic-bezier(0.3, 1.4, 0.5, 1) both;
    animation-delay: calc(1.1s + var(--i) * 110ms);
  }
  .child,
  .kid {
    outline: none;
    cursor: default;
  }
  .child.named {
    cursor: pointer;
  }
  .name {
    font-weight: 600;
    font-size: 20px;
    fill: var(--ink);
  }
  .name .n {
    fill: var(--ink-3);
  }
  .name .age {
    font-family: var(--display);
    font-weight: 800;
    font-size: 16px;
    fill: var(--her);
  }
  .kid text {
    font-style: italic;
    font-size: 17px;
  }
  .kid.young text {
    fill: var(--loss);
  }
  /* the one pointed at is lit, as a tag is lit: in the amber of "look here" */
  .on .name,
  .on text {
    fill: var(--look-ink); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  .on .petals {
    stroke: var(--look);
  }
  .child:focus-visible .petals,
  .kid:focus-visible .petals {
    stroke: var(--look);
    stroke-width: 2.5;
  }

  /* the cousins' threads: the family line's dotted thread, in the pink of love */
  .thread path {
    fill: none;
    stroke: var(--love);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-dasharray: 2 7;
  }
  .thread text {
    font-style: italic;
    font-size: 16px;
    fill: var(--love);
  }
  .mark {
    font-style: normal;
    font-weight: 700;
    font-size: 11px;
  }
  .mark.v {
    fill: var(--mark-v);
  }
  .mark.u {
    fill: var(--mark-u);
  }
  .mark.f {
    fill: var(--mark-f);
  }

  /* pointing at one family dims the rest */
  .limb,
  .child,
  .kid,
  .twig,
  .thread {
    transition: opacity 0.25s;
  }
  .faint {
    opacity: 0.2;
  }

  /* the caption, like the other charts' */
  figcaption {
    min-height: 4.8em;
    margin-top: 0.5em;
    font-size: var(--t-cap);
    color: var(--ink-2);
    max-width: 40em;
  }
  figcaption p {
    margin: 0 0 0.2em;
  }
  figcaption b {
    font-weight: 600;
    color: var(--ink);
  }
  figcaption i {
    color: var(--ink-3);
  }
  .her {
    color: var(--her);
  }
  figcaption b.her {
    font-family: var(--display);
    font-weight: 800;
    color: var(--her);
  }
  .cousins {
    color: var(--love);
    font-style: italic;
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3em 1.2em;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .key span {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
  }
  .key svg {
    width: 0.8em;
    height: 0.8em;
    overflow: visible;
  }
  .key svg[viewBox='0 0 34 12'] {
    width: 2.2em;
  }
  .k-dot {
    fill: var(--ink);
  }
  .k-hollow {
    fill: var(--paper-hi);
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .k-loss {
    fill: var(--loss);
  }
  .k-thread {
    fill: none;
    stroke: var(--love);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-dasharray: 1 4;
  }

  @keyframes grow {
    from {
      stroke-dashoffset: 1;
    }
  }
  @keyframes bloom {
    from {
      transform: scale(0);
      opacity: 0;
    }
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .trunk,
    .branch,
    .twig,
    .bloom,
    .sprig {
      animation: none;
    }
  }
</style>
