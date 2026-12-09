// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://taylortrujillo.me',
  base: '/',
  output: 'static',
  integrations: [mdx()],
  // Code samples in case studies: a theme whose colors pass WCAG AA.
  markdown: { shikiConfig: { theme: 'github-light-high-contrast' } },
  // Old pages: the first was replaced by the generated /for/ pages, and the
  // Enablement track folded into Content. Kept so links already sent in
  // applications still land somewhere useful.
  redirects: {
    '/for/technical-enablement': '/for/content/',
    '/for/enablement': '/for/content/',
  },
});
