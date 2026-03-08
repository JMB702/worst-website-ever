import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5174,
    host: true,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        form: resolve(__dirname, 'form/index.html'),
        survey: resolve(__dirname, 'survey/index.html'),
        congratulations: resolve(__dirname, 'congratulations/index.html'),
        results: resolve(__dirname, 'results/index.html'),
      },
    },
  },
});
