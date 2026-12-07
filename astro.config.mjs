import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ibean625.github.io',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  redirects: { '/zh': '/' },
  integrations: [sitemap({
    filter: page => !['/zh/', '/letter-receipt/'].includes(new URL(page).pathname),
  })],
});
