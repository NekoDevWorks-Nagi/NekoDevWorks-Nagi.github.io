import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base ensures static output works seamlessly on GitHub Pages
  // (both root custom domains and /repo-name/ subpaths) and Cloudflare Pages.
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
