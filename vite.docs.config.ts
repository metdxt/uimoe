import { defineConfig } from 'vite';

export default defineConfig({
  root: 'docs',
  base: './',
  build: { outDir: '../site', emptyOutDir: true },
  server: { port: 5199 },
});
