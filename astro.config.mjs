import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://repoball.vercel.app',
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
});
