import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// SITE_URL: final domain, enables canonical, hreflang and Open Graph URLs.
// BASE_PATH: folder the site is served from, only needed on user.github.io/<repo>.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || undefined,
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
  integrations: [react()],
});
