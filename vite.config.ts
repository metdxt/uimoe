import { defineConfig } from 'vite';

// Library build: dist/uimoe.js (elements + fx, auto-registers), dist/svg.js (DOM-free renderers), dist/uimoe.css
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: { uimoe: 'src/index.ts', svg: 'src/svg/index.ts' },
      formats: ['es'],
      cssFileName: 'uimoe',
    },
  },
  test: { environment: 'node', include: ['test/**/*.test.ts'] },
} as any);
