import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Etiquetas que só fazem sentido no app instalável, servido por https. */
const appTags = (): Plugin => ({
  name: 'app-tags',
  transformIndexHtml: () => [
    { tag: 'link', attrs: { rel: 'manifest', href: 'manifest.webmanifest' } },
    { tag: 'link', attrs: { rel: 'apple-touch-icon', href: 'apple-touch-icon.png' } },
    { tag: 'meta', attrs: { name: 'apple-mobile-web-app-capable', content: 'yes' } },
    { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'STOP MANIA' } },
    { tag: 'meta', attrs: { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' } },
  ],
})

// `build`: um único dist/index.html (fontes, CSS e JS embutidos), abre com dois cliques.
// `build:app`: dist-app/, o mesmo jogo com ícones, manifesto e modo offline para instalar.
export default defineConfig(({ mode }) => {
  const app = mode === 'app'
  return {
    base: './',
    publicDir: app ? 'public' : false,
    plugins: [react(), tailwindcss(), viteSingleFile(), app && appTags()],
    build: { assetsInlineLimit: 100_000_000, outDir: app ? 'dist-app' : 'dist' },
  }
})
