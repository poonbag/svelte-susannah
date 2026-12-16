// Svelte's own settings. vitePreprocess() lets components use <style lang="scss"> if you want it.
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default {
  preprocess: vitePreprocess(),
}
