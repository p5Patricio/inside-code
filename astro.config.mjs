import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// SITE_URL enables canonical and Open Graph absolute URLs once the final domain is decided.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  integrations: [react()],
});
