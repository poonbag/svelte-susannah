<!--
  Dossier.svelte — a person, opened: their sign big, every spelling of their name the files use,
  every relation the files state (with the words that state it), and their pages.
-->
<script>
  // ✏️ STEP 18 · DOSS1 · the person and their file
  //    ui.dossier is a cast id ('mary'). data.cast has their tag; data.people has the evidence.
  //    ⬇ paste here ⬇
  import { getContext } from 'svelte'
  import Overlay from './Overlay.svelte'
  import Glyph from '../Glyph.svelte'

  const { data, ui, asset, openView, openDossier } = getContext('herMark')
  const person = $derived(data.cast[ui.dossier] ?? null)
  const file = $derived(person?.dossier ? data.people[person.dossier] : null)

  const SOURCE = { page: 'in the handwriting', ocr: 'the machine’s reading', mark: 'a mark, not a spelling', memorial: 'the memorial', print: 'a printed history' }
  const CERTAINTY = { stated: 'stated', inferred: 'inferred', research: 'outside the file' }
  const nameOf = (id) => data.cast[id]?.name ?? data.people[id]?.name ?? id
  const close = () => (ui.dossier = null)
  // ✏️ end of DOSS1
</script>

<!-- ✏️ STEP 18 · DOSSM1 · four columns: who, spellings, relations, pages -->
<!--    Four columns: their sign and line; spellings; relations with the words that state them; pages. -->
<!--    ⬇ paste here ⬇ -->
{#if person}
  <Overlay label="{person.name}, opened" onclose={close}>
    <div class="dossier">
      <div class="who">
        <div class="plate" class:her={person.her}><Glyph name={person.glyph} size={200} /></div>
        <p class="name" class:her={person.her}>{person.name}</p>
        <p class="line">{person.line}</p>
        {#if file?.role}<p class="role">{file.role}</p>{/if}
        {#if person.verify}<p class="vf">from the brief · to verify</p>{/if}
      </div>

      <section>
        <h4>Spellings{#if file} · {file.spellings.length}{/if}</h4>
        {#if file?.spellings.length}
          <ul class="spellings">
            {#each file.spellings as spelling}
              <li><span class="sp" class:mark={spelling.src === 'mark'}>{spelling.text}</span><span class="src">{SOURCE[spelling.src]} · {spelling.where}</span></li>
            {/each}
          </ul>
        {:else}
          <p class="none">The files never write this name down, or this bundle has no spelling table for it.</p>
        {/if}
      </section>

      <section>
        <h4>Relations{#if file} · {file.relations.length}{/if}</h4>
        {#if file?.relations.length}
          <ul class="relations">
            {#each file.relations as r}
              {@const page = r.page ? data.archive.pages[r.page] : null}
              <li class={r.c}>
                <p class="spo">
                  {#if data.cast[r.s]}<button class="link" onclick={() => openDossier(r.s)}>{nameOf(r.s)}</button>{:else}<span>{nameOf(r.s)}</span>{/if}
                  <span class="p">{r.p}</span>
                  {#if data.cast[r.o]}<button class="link" onclick={() => openDossier(r.o)}>{nameOf(r.o)}</button>{:else}<span>{nameOf(r.o)}</span>{/if}
                </p>
                <p class="ev">
                  <span class="q">“{r.ev}”</span>
                  <span class="m">
                    <span>{CERTAINTY[r.c]}</span>
                    {#if page}
                      <button class="pg" onclick={() => openView({ page: r.page, text: r.ev })}>{page.series} p. {page.n} ↗</button>
                    {:else if r.url}
                      <a class="pg" href={r.url} target="_blank" rel="noopener">source ↗</a>
                    {/if}
                  </span>
                </p>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="none">No relation table for this person in the bundle yet.</p>
        {/if}
      </section>

      <section>
        <h4>Pages{#if file} · {file.pages.length}{/if}</h4>
        <div class="pages">
          {#each file?.pages ?? [] as key}
            {@const page = data.archive.pages[key]}
            {#if page}
              <button class="thumb" onclick={() => openView({ page: key })}>
                <img src={asset(page.thumb)} alt="" />
                <span>{page.series} p. {page.n}</span>
              </button>
            {/if}
          {/each}
          {#each file?.remote ?? [] as r}
            <a class="thumb" href={r.url} target="_blank" rel="noopener"><span class="blank"></span><span>{r.title} ↗</span></a>
          {/each}
        </div>
      </section>
    </div>
  </Overlay>
{/if}
<!-- ✏️ end of DOSSM1 -->

<style>
  /* ✏️ STEP 18 · DOSSS1 · the dossier's look */
  /*    The four columns; on a phone, one. */
  /*    ⬇ paste here ⬇ */
  .dossier {
    height: 100%;
    display: grid;
    grid-template-columns: minmax(180px, 0.9fr) minmax(200px, 1.1fr) minmax(260px, 2fr) minmax(160px, 0.9fr);
    gap: clamp(18px, 2.4vw, 44px);
  }
  section,
  .who {
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
  }
  .plate {
    display: grid;
    place-items: center;
    width: 100%;
    aspect-ratio: 1;
    border: 1px solid var(--ink-2);
    /* ✚ dark theme (8 Dec) · pictures */
    background: radial-gradient(ellipse 60% 60% at 50% 50%, rgba(148, 142, 207, 0.14), transparent 75%); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  .plate :global(svg) {
    width: 66%;
    height: 66%;
  }
  .plate.her {
    border-color: var(--her);
    color: var(--her);
  }
  .name {
    margin: 22px 0 8px;
    font-size: max(24px, calc(46 * var(--k)));
    font-weight: 500;
    line-height: 1.05;
  }
  .her {
    color: var(--her);
  }
  .line,
  .role {
    margin-bottom: 12px;
    font-size: var(--t-label);
    line-height: 1.3;
    color: var(--ink-2);
  }
  .role {
    color: var(--ink-3);
  }
  .vf {
    display: inline-block;
    padding: 2px 6px;
    border: 1px dashed var(--ink-4);
    font-size: var(--t-chip);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  h4 {
    margin-bottom: 16px;
    font-size: var(--t-chip);
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .spellings li {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .sp {
    align-self: flex-start;
    padding: 4px 12px;
    border: 1.5px solid var(--ink-2);
    font-size: max(18px, calc(30 * var(--k)));
  }
  .sp.mark {
    color: var(--her);
    border-color: var(--her);
  }
  .src,
  .m {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .spo {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: baseline;
    margin-bottom: 6px;
    font-size: var(--t-label);
  }
  .link {
    border-bottom: 1px solid var(--line);
  }
  .p {
    font-style: italic;
    color: var(--ink-3);
  }
  .ev {
    font-size: var(--t-chip);
    line-height: 1.35;
    color: var(--ink-2);
  }
  .q {
    font-style: italic;
  }
  .inferred .q,
  .research .q {
    color: var(--ink-3);
  }
  .m {
    display: inline-flex;
    gap: 10px;
    margin-left: 10px;
  }
  .pg {
    color: var(--ink);
  }
  .pages {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .thumb {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--t-chip);
    color: var(--ink-2);
    text-align: left;
  }
  .thumb img,
  .blank {
    width: 100%;
    aspect-ratio: 0.68;
    /* ✚ dark theme (8 Dec) · pictures */
    object-fit: cover;
    filter: var(--photo);
  }
  .blank {
    border: 1px dashed var(--ink-4);
  }
  .none {
    font-size: var(--t-label);
    line-height: 1.5;
    color: var(--ink-3);
  }
  /* ✚ responsive (8 Dec) · the other @media rules */
  @media (max-width: 760px), (max-width: 1100px) and (orientation: portrait) {
    .dossier {
      grid-template-columns: 1fr;
      overflow-y: auto;
    }
    .plate {
      width: 140px;
    }
  }
  /* ✏️ end of DOSSS1 */
</style>
