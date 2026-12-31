import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE_PATH lets GitHub Pages serve the app from /<repo>/ while local dev stays at /.
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  plugins: [react()],
  base,
  server: {
    port: Number(process.env.VITE_PORT) || 5178,
    strictPort: true,
  },
  preview: {
    port: Number(process.env.VITE_PREVIEW_PORT) || 4178,
    strictPort: true,
  },
});
