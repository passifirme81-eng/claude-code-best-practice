import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// O build gera um único index.html (fontes, CSS e JS embutidos):
// dá para abrir com dois cliques, mandar por mensagem ou hospedar em qualquer lugar.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000 },
})
