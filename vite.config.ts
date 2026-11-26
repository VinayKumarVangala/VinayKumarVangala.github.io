import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Base path configurable for GitHub Pages.
// User site: https://VinayKumarVangala.github.io/  -> base: '/'
// Project site: https://VinayKumarVangala.github.io/<repo>/ -> base: '/<repo>/'
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    open: true,
  },
});
