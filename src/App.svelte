<!--
  App.svelte — the outermost box. Its only job: load the data, then hand it to Story.svelte.
  While the data is on its way it says so; if it can't be loaded it says that instead.
-->
<script>

  let { base = '/' } = $props()

  import { loadStory } from './lib/loadStory.js'
  import Story from './Story.svelte'
  import { tips } from './lib/tips.js' // ✚ ADDED (17 Dec): notes on a right click, not on hover

  const story = $derived(loadStory(base))

</script>


<div class="her-mark" use:tips>
  {#await story}
    <p class="loading">Opening her file…</p>
  {:then data}
    <Story {data} {base} />
  {:catch error}
    <div class="failed">
      <p><b>The story couldn’t load.</b></p>
      <p>{error.message}</p>
      <p class="hint">Check that the data/ folder sits next to the app (inside public/ while you develop).</p>
    </div>
  {/await}
</div>


<style>

  .loading,
  .failed {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    gap: 8px;
    text-align: center;
    font-style: italic;
    color: var(--ink-3);
  }
  .failed {
    font-style: normal;
    color: var(--ink);
  }
  .hint {
    font-size: var(--t-cap);
    color: var(--ink-3);
  }

</style>
