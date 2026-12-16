<!--
  Overlay.svelte — the shell every overlay shares: a sheet of paper over the story, a backdrop
  you can click to close, a "close · esc" button that takes the keyboard's focus when it opens.
  What goes inside comes from the parent, as {@render children()}.
-->
<script>
  // ✏️ STEP 17 · OVER1 · the shell's props, and focus on open
  //    children is what the parent wrote between <Overlay> and </Overlay> (a "snippet").
  //    side: true slides in from the right as a narrower sheet (About uses it).
  //    layer: the z-index, so the Viewer (50) sits on top of a Dossier (40) it was opened from.
  //    ⬇ paste here ⬇
  import { fade, fly } from 'svelte/transition'

  let { label, onclose, side = false, layer = 40, children } = $props()
  let closeButton = $state()
  $effect(() => closeButton?.focus()) // runs once the button exists: focus moves into the dialog
  // ✏️ end of OVER1
</script>

<!-- ✏️ STEP 17 · OVERM1 · draw the shell -->
<!--    in:fade fades it in (we skip fading out: the content is already gone by then). -->
<!--    role="dialog" + aria-modal tell screen readers what it is. -->
<!--    ⬇ paste here ⬇ -->
<div class="overlay" class:side style:z-index={layer} role="dialog" aria-modal="true" aria-label={label} in:fade={{ duration: 180 }}>
  <button class="backdrop" aria-label="Close" tabindex="-1" onclick={onclose}></button>
  <div class="sheet" in:fly={{ x: side ? 160 : 0, y: side ? 0 : 16, duration: 300 }}>
    <button class="close" bind:this={closeButton} onclick={onclose}>close · esc</button>
    {@render children()}
  </div>
</div>
<!-- ✏️ end of OVERM1 -->

<style>
  /* ✏️ STEP 17 · OVERS1 · the shell's look */
  /*    The backdrop covers the story; the sheet sits inside it; About slides in from the right. */
  /*    ⬇ paste here ⬇ */
  .overlay {
    position: absolute;
    inset: 0;
  }
  .backdrop {
    position: absolute;
    inset: 0;
    background: color-mix(in srgb, var(--paper) 98.5%, transparent); /* ✚ dark theme (8 Dec) */
    cursor: default;
  }
  .side .backdrop {
    background: color-mix(in srgb, var(--paper) 70%, transparent); /* ✚ dark theme (8 Dec) */
  }
  .sheet {
    position: absolute;
    inset: max(60px, 9vh) max(20px, 7vw) max(30px, 6vh);
    border-top: 1.5px solid var(--ink);
    padding-top: max(20px, 3vh);
  }
  .side .sheet {
    inset: 0 0 0 auto;
    width: min(100%, max(560px, calc(1180 * var(--k))));
    display: flex;
    flex-direction: column;
    padding: 0;
    border-top: 0;
    background: var(--paper-hi);
    border-left: 1.5px solid var(--line);
    box-shadow: -18px 0 40px -30px rgba(27, 36, 41, 0.45); /* ✚ light theme (16 Dec) · Newtown Tobacconist */
  }
  .close {
    position: absolute;
    right: 0;
    top: -40px;
    z-index: 2;
    font-size: var(--t-label);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-2);
  }
  .side .close {
    top: max(18px, calc(36 * var(--k)));
    right: max(20px, calc(64 * var(--k)));
  }
  .close:hover {
    color: var(--ink);
  }
  /* ✏️ end of OVERS1 */
</style>
