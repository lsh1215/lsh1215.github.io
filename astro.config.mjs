import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { pageVersions } from './scripts/page-versions.mjs';

export default defineConfig({
  site: 'https://lsh1215.github.io',
  trailingSlash: 'always',
  integrations: [mdx(), react(), pageVersions],
});
