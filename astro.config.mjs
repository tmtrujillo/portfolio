// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { readdirSync, readFileSync } from 'node:fs';

// Case studies marked `hidden: true` have no page, so their old links go to
// the home page instead of a 404.
const projectsDir = new URL('./src/content/projects/', import.meta.url);
const hiddenRedirects = Object.fromEntries(
  readdirSync(projectsDir)
    .filter((file) => /^---[\s\S]*?^hidden: true$[\s\S]*?^---/m.test(readFileSync(new URL(file, projectsDir), 'utf8')))
    .map((file) => [`/projects/${file.replace(/\.mdx?$/, '')}`, '/']),
);

export default defineConfig({
  site: 'https://taylortrujillo.me',
  base: '/',
  output: 'static',
  integrations: [mdx()],
  // Code samples in case studies: a theme whose colors pass WCAG AA.
  markdown: { shikiConfig: { theme: 'github-light-high-contrast' } },
  // Old track pages, kept so links already sent in applications still land
  // somewhere useful: "build" became Design, and Enablement and Content
  // (help centers, courses, docs) became Learning.
  redirects: {
    '/for/technical-enablement': '/for/learning/',
    '/for/enablement': '/for/learning/',
    '/for/build': '/for/design/',
    '/for/content': '/for/learning/',
    ...hiddenRedirects,
  },
});
