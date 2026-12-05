import { defineConfig } from 'vite';

export default defineConfig({
  // Relative assets support both the Cloud root and GitHub Pages /LOST_DC/.
  base: "./",
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: ['.chatgpt.site'],
  },
});
