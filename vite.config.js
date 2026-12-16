// Vite's settings: how `npm run dev` serves the app and how `npm run build` packs it.
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  plugins: [svelte()],
  server: { port: 3000 }, // class 11's port; open http://localhost:3000

  // ✏️ STEP 29 · V1 · pack the app as ONE script and ONE stylesheet for Webflow
  //    Library mode: instead of a website, Vite builds dist/her-mark.js and dist/her-mark.css,
  //    with fixed names (no random hashes), so the two links in your Webflow embed never change.
  //    ⬇ paste here ⬇
  define: { 'process.env.NODE_ENV': '"production"' }, // some libraries look for this; a browser has no `process`
  build: {
    lib: {
      entry: 'src/main.js', // where the app starts
      name: 'HerMark', // the iife format needs a name
      formats: ['iife'], // a plain <script>: works anywhere, no type="module" needed
      fileName: () => 'her-mark.js', // → dist/her-mark.js
      cssFileName: 'her-mark', // → dist/her-mark.css (every component's styles, in one file)
    },
  },
  // ✏️ end of V1
})
