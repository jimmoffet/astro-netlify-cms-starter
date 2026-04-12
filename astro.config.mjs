import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  // In Astro 6, 'static' is the default and supports per-route SSR opt-in.
  // Pages are pre-rendered; API routes without `prerender = true` become Workers.
  output: 'static',
  adapter: cloudflare({
    platformProxy: {
      enabled: true,
    },
  }),
});
