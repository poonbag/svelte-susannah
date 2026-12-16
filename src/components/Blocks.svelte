<!--
  Blocks.svelte — draws a list of blocks. A block is one small thing in a panel: a paragraph,
  a quotation, a picture, a chart … Each has a `type`, and this file picks how to draw it.
  A row or a stack holds more blocks, so this component uses itself (that's "recursion").
-->
<script>
  // ✏️ STEP 15 · BLOCKS1 · the blocks, and the simple pieces they're drawn with
  //    Importing Blocks inside Blocks.svelte is allowed: a row draws its children with Blocks.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Blocks from './Blocks.svelte'
  import Essay from './Essay.svelte'
  import Tag from './Tag.svelte'
  import Glyph from './Glyph.svelte'
  import List from './blocks/List.svelte'
  import Pictures from './blocks/Pictures.svelte'

  let { blocks = [] } = $props()
  const { asset } = getContext('herMark')
  // ✏️ end of BLOCKS1
  // ✏️ STEP 16 · BLOCKS2 · the archive's pieces: quotations, handwriting, scans
  //    Import the components that draw quotations, handwriting, scans and the other archive pieces.
  //    ⬇ paste here ⬇
  import Quote from './blocks/Quote.svelte'
  import Ink from './blocks/Ink.svelte'
  import PageScan from './blocks/PageScan.svelte'
  import PageChip from './blocks/PageChip.svelte'
  import Stats from './blocks/Stats.svelte'
  import Witness from './blocks/Witness.svelte'
  import Scene from './blocks/Scene.svelte'
  import Readings from './blocks/Readings.svelte'
  import Cards from './blocks/Cards.svelte'
  import Credits from './blocks/Credits.svelte'
  import Entities from './blocks/Entities.svelte'
  import PageGrid from './blocks/PageGrid.svelte'
  import Coins from './blocks/Coins.svelte'
  // ✏️ end of BLOCKS2
  // ✏️ STEP 20 · BLOCKS3 · charts: bars
  //    Import the bar chart.
  //    ⬇ paste here ⬇
  import Bars from './charts/Bars.svelte'
  // ✏️ end of BLOCKS3
  // ✏️ STEP 21 · BLOCKS4 · charts: timelines
  //    Import the timeline chart.
  //    ⬇ paste here ⬇
  import Timeline from './charts/Timeline.svelte'
  import FamilyTree from './charts/FamilyTree.svelte' // ✚ ADDED (16 Dec): S5's children as a tree in flower
  // ✏️ end of BLOCKS4
  // ✏️ STEP 22 · BLOCKS5 · charts: squares and the households matrix
  //    Import the squares chart and the households ribbons.
  //    ⬇ paste here ⬇
  import Squares from './charts/Squares.svelte'
  import Matrix from './charts/Matrix.svelte'
  // ✏️ end of BLOCKS5
  // ✏️ STEP 23 · BLOCKS6 · charts: rings, and the two-line statements
  //    Import the ring of dots and the round statement.
  //    ⬇ paste here ⬇
  import RingChart from './charts/RingChart.svelte'
  import Statement from './charts/Statement.svelte'
  // ✏️ end of BLOCKS6
  // ✏️ STEP 24 · BLOCKS7 · charts: diagrams, the claim's flow, the stone
  //    Import the diagrams, the claim's flow and the drawn stone.
  //    ⬇ paste here ⬇
  import Diagram from './charts/Diagram.svelte'
  import Flow from './charts/Flow.svelte'
  import Stone from './charts/Stone.svelte'
  // ✏️ end of BLOCKS7
  // ✏️ STEP 25 · BLOCKS8 · the canvas: her testimony as a ring of words
  //    Import the canvas word ring.
  //    ⬇ paste here ⬇
  import WordRing from './charts/WordRing.svelte'
  // ✏️ end of BLOCKS8
  // ✏️ STEP 26 · BLOCKS9 · maps inside panels, and each stage's own map
  //    Import the panel maps and the stage map.
  //    ⬇ paste here ⬇
  import MapChart from './charts/MapChart.svelte'
  import StageMap from './charts/StageMap.svelte'
  // ✏️ end of BLOCKS9
  // ✏️ STEP 27 · BLOCKS10 · the sky over Braintree, the day she swore
  //    Import the 24-hour clock.
  //    ⬇ paste here ⬇
  import Clock from './charts/Clock.svelte'
  // ✏️ end of BLOCKS10
  // ✏️ STEP 28 · BLOCKS11 · how far you are from her grave
  //    Import the distance-to-the-grave button.
  //    ⬇ paste here ⬇
  import Distance from './blocks/Distance.svelte'
  // ✏️ end of BLOCKS11
</script>

<!-- ✏️ STEP 15 · BLOCKSM1 · text-like blocks, rows and stacks, lists and pictures -->
<!--    One {#if} … {:else if} … chain: each block type gets one line (or a few). -->
<!--    {...block} hands every key of the block to the component as a prop. -->
<!--    ⬇ paste here ⬇ -->
{#each blocks as block}
  {#if block.type === 'text'}
    <Essay paras={block.paras} size={block.size} />
  {:else if block.type === 'note'}
    <div class="note {block.style ?? ''}"><Essay paras={block.text} size="cap" /></div>
  {:else if block.type === 'kicker'}
    <p class="kicker">{block.text}</p>
  {:else if block.type === 'subhead'}
    <h4 class="subhead">{block.text}</h4>
  {:else if block.type === 'blank'}
    <p class="blank">{block.text}</p>
  {:else if block.type === 'aw'}
    <p class="aw" title="Aubrey writes this">[AW] {block.label}</p>
  {:else if block.type === 'tagline'}
    <div class="tagline"><Tag id={block.id} size={block.size} label={block.label} />{#if block.text}<Essay paras={block.text} size="cap" />{/if}</div>
  {:else if block.type === 'tags'}
    <div class="tags" class:column={block.column}>{#each block.ids as id}<Tag {id} />{/each}</div>
  {:else if block.type === 'glyph'}
    <span class="glyph" title={block.title}><Glyph name={block.name} size={block.size} /></span>
  {:else if block.type === 'row'}
    <div class="row {block.align ?? 'start'}"><Blocks blocks={block.blocks} /></div>
  {:else if block.type === 'stack'}
    <div class="stack {block.width ?? ''}"><Blocks blocks={block.blocks} /></div>
  {:else if block.type === 'list'}
    <List {...block} />
  {:else if block.type === 'pics'}
    <Pictures {...block} />
  {:else if block.type === 'img'}
    <img class="chart" src={asset(block.src)} alt={block.alt} style:width={block.w ? `${block.w}px` : null} style:height={block.h ? `calc(${block.h} * var(--th))` : null} loading="lazy" />
  {:else if block.type === 'table'}
    <table>
      <thead><tr>{#each block.head as cell}<th>{cell}</th>{/each}</tr></thead>
      <tbody>
        {#each block.rows as row}
          <tr>{#each row as cell, i}{#if i === 0 && block.firstColHead}<th scope="row">{cell}</th>{:else}<td><Essay paras={cell} size="cap" /></td>{/if}{/each}</tr>
        {/each}
      </tbody>
    </table>
<!-- ✏️ end of BLOCKSM1 -->
  <!-- ✏️ STEP 16 · BLOCKSM2 · the archive's pieces -->
  <!--    One line per archive block type: if the type matches, draw that component with the block's data. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'quote'}
    <Quote {...block} />
  {:else if block.type === 'ink'}
    <Ink {...block} />
  {:else if block.type === 'page'}
    <PageScan {...block} />
  {:else if block.type === 'ref'}
    <PageChip {...block} />
  {:else if block.type === 'stats'}
    <Stats {...block} />
  {:else if block.type === 'witness'}
    <Witness {...block} />
  {:else if block.type === 'scene'}
    <Scene {...block} />
  {:else if block.type === 'readings'}
    <Readings {...block} />
  {:else if block.type === 'cards'}
    <Cards {...block} />
  {:else if block.type === 'credits'}
    <Credits {...block} />
  {:else if block.type === 'entities'}
    <Entities {...block} />
  {:else if block.type === 'pagegrid'}
    <PageGrid {...block} />
  {:else if block.type === 'coins'}
    <Coins {...block} />
  <!-- ✏️ end of BLOCKSM2 -->
  <!-- ✏️ STEP 20 · BLOCKSM3 · bars -->
  <!--    Bars: the block's keys (rows, max, percent…) become the chart's props. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'bars'}
    <Bars {...block} />
  <!-- ✏️ end of BLOCKSM3 -->
  <!-- ✏️ STEP 21 · BLOCKSM4 · timelines -->
  <!--    Timelines. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'timeline'}
    <Timeline {...block} />
  <!-- ✚ ADDED (16 Dec): a family tree in flower (S5, her eight children) -->
  {:else if block.type === 'tree'}
    <FamilyTree {...block} />
  <!-- ✏️ end of BLOCKSM4 -->
  <!-- ✏️ STEP 22 · BLOCKSM5 · squares and matrix -->
  <!--    Squares and the matrix. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'squares'}
    <Squares {...block} />
  {:else if block.type === 'matrix'}
    <Matrix {...block} />
  <!-- ✏️ end of BLOCKSM5 -->
  <!-- ✏️ STEP 23 · BLOCKSM6 · rings and statements -->
  <!--    Rings and statements. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'ring'}
    <RingChart {...block} />
  {:else if block.type === 'statement'}
    <Statement {...block} />
  <!-- ✏️ end of BLOCKSM6 -->
  <!-- ✏️ STEP 24 · BLOCKSM7 · diagrams, flow, stone -->
  <!--    Diagrams, the flow, the stone. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'diagram'}
    <Diagram {...block} />
  {:else if block.type === 'flow'}
    <Flow {...block} />
  {:else if block.type === 'stone'}
    <Stone {...block} />
  <!-- ✏️ end of BLOCKSM7 -->
  <!-- ✏️ STEP 25 · BLOCKSM8 · the word ring -->
  <!--    The word ring. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'wordring'}
    <WordRing {...block} />
  <!-- ✏️ end of BLOCKSM8 -->
  <!-- ✏️ STEP 26 · BLOCKSM9 · maps -->
  <!--    Maps: small ones in panels, and each stage's big map. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'map'}
    <MapChart {...block} />
  {:else if block.type === 'stagemap'}
    <StageMap {...block} />
  <!-- ✏️ end of BLOCKSM9 -->
  <!-- ✏️ STEP 27 · BLOCKSM10 · the clock -->
  <!--    The clock. -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'clock'}
    <Clock {...block} />
  <!-- ✏️ end of BLOCKSM10 -->
  <!-- ✏️ STEP 28 · BLOCKSM11 · distance to the grave, and the satellite view -->
  <!--    The distance button, and the satellite view of the grave (an <iframe>: a page inside the page). -->
  <!--    ⬇ paste here ⬇ -->
  {:else if block.type === 'distance'}
    <Distance {...block} />
  {:else if block.type === 'iframe'}
    <iframe class="frame" src={block.src} title={block.title} width={block.w} height={block.h} loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
  <!-- ✏️ end of BLOCKSM11 -->
  <!-- ✏️ STEP 15 · BLOCKSM12 · anything we haven't built yet -->
  <!--    While you build, types from later steps land here, so nothing vanishes silently. -->
  <!--    ⬇ paste here ⬇ -->
  {:else}
    <p class="todo">[{block.type}: drawn in a later step]</p>
  {/if}
{/each}
  <!-- ✏️ end of BLOCKSM12 -->

<style>
  /* ✏️ STEP 15 · BLOCKSS1 · the simple blocks' look */
  /*    Looks for the simple blocks: notes in their styles, rows and stacks, tables, the to-do box. */
  /*    ⬇ paste here ⬇ */
  .note {
    color: var(--ink-2);
  }
  .note.src,
  .note.dim {
    color: var(--ink-3);
  }
  .note.src :global(.essay) {
    font-size: var(--t-chip);
    letter-spacing: 0.02em;
  }
  .note.margin {
    padding-left: 12px;
    border-left: 2px solid var(--line);
    font-style: italic;
  }
  .note.lead :global(.essay) {
    font-family: var(--display);
    font-size: var(--t-head-s);
    font-weight: 800;
    line-height: 1.1;
    color: var(--ink);
  }
  .note.bold :global(.essay) {
    font-weight: 700;
    color: var(--ink);
  }
  .note.flag {
    padding: 6px 10px;
    border: 2px solid var(--her);
    color: var(--her);
    font-weight: 600;
  }
  .subhead {
    margin-top: 0.6em;
    font-family: var(--display);
    font-size: var(--t-head-s);
    font-weight: 800;
  }
  .blank {
    font-family: var(--display);
    font-size: var(--t-num);
    font-weight: 900;
    line-height: 1;
  }
  .aw {
    padding: 10px;
    border: 2px dashed var(--ink-4);
    text-align: center;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--ink-3);
  }
  .tagline {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px 10px;
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .tags.column {
    flex-direction: column;
    align-items: flex-start;
  }
  .glyph {
    display: block;
    color: var(--ink);
  }
  .row {
    display: flex;
    gap: clamp(12px, 1.6vw, 26px);
  }
  .row.center { align-items: center; }
  .row.end { align-items: flex-end; }
  .row.start { align-items: flex-start; }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .stack.narrow { width: max(200px, calc(300 * var(--k))); }
  .stack.medium { width: max(260px, calc(440 * var(--k))); }
  .stack.wide { width: max(320px, calc(640 * var(--k))); }
  /* ✚ dark theme (8 Dec) · pictures */
  .chart {
    display: block;
    max-width: 100%;
    filter: var(--chart-light); /* these charts were drawn dark-on-light: on the light theme --chart-light is none */
    object-fit: contain;
    object-position: left top;
  }
  table {
    border-collapse: collapse;
    font-size: var(--t-cap);
  }
  th,
  td {
    padding: 5px 12px 5px 0;
    border-bottom: 1px solid var(--line);
    text-align: left;
    vertical-align: top;
  }
  thead th {
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  th[scope='row'] {
    font-weight: 600;
    color: var(--ink-2);
  }
  td :global(.essay) {
    margin: 0;
  }
  .frame {
    max-width: 100%;
    /* ✚ dark theme (8 Dec) · pictures */
    border: 0;
    filter: grayscale(0.3) brightness(0.85);
  }
  .todo {
    padding: 8px 10px;
    border: 1px dashed var(--ink-4);
    font-size: var(--t-chip);
    font-style: italic;
    color: var(--ink-3);
  }
  /* ✏️ end of BLOCKSS1 */
</style>
