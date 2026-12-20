import { resolve } from 'node:path';
import { defineConfig } from 'vite';
const pages = ['index', 'services', 'tracking', 'about', 'contact'];
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])) },
  },
});
