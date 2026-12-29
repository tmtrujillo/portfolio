import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Hiring tracks: the tabs above the case studies, the /for/ pages and TA all
// use these. Order here is the order of the tabs. Labels live in TRACK_INFO
// (src/lib/projects.ts). Renaming a key breaks old /for/ links and presets, so
// add a redirect in astro.config.mjs and an alias in ta-worker/src/presets.js.
export const TRACKS = ['design', 'learning', 'ai'] as const;

// Case study tile colors (see tokens.css for the values).
export const TILE_COLORS = ['mint', 'lavender', 'peach', 'sky', 'butter', 'rose'] as const;

// Controlled skills list. Presets match job postings against these, so add
// new skills here rather than inventing one-off spellings in a case study.
export const SKILLS = [
  'curriculum', 'onboarding', 'adoption', 'in-app', 'video', 'lms',
  'measurement', 'pilots', 'help-center', 'documentation', 'docs-as-code',
  'api', 'information-architecture', 'ux-writing', 'accessibility',
  'style-guides', 'support-deflection', 'ai', 'content-engineering',
  'quality-assurance', 'cross-functional', 'tools',
] as const;

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()),
    role: z.string(),
    // Not shown on case study pages any more, but TA still reads it.
    platform: z.string(),
    timeline: z.string(),
    order: z.number(),
    featured: z.boolean(),
    // Off the site for now: no page, tile, filter or guide mention. The file
    // stays, so setting this back to false (or deleting it) restores it.
    hidden: z.boolean().optional(),
    // false: left off "All work" on the home page, but still in its tabs, on
    // the /for/ pages, at its own URL and in TA's answers.
    home: z.boolean().default(true),
    // false: left out of the tabs too. Still at its own URL and in TA's answers.
    tab: z.boolean().default(true),
    // Short name and one-line teaser for cards (home page, /for/ pages, TA).
    cardTitle: z.string().optional(),
    // Card thumbnail: a path under public/, e.g. /images/<slug>/<file>.webp.
    thumb: z.string().optional(),
    teaser: z.string().optional(),
    // Home page card: one or two plain sentences on what the project was.
    cardBlurb: z.string().optional(),
    tracks: z.array(z.enum(TRACKS)).min(1),
    skills: z.array(z.enum(SKILLS)).default([]),
    results: z
      .array(z.object({ value: z.string(), label: z.string() }))
      .optional(),
    links: z
      .array(z.object({ label: z.string(), url: z.string(), source: z.string() }))
      .optional(),

    // --- Home page tile ---
    tile: z
      .object({
        color: z.enum(TILE_COLORS),
        // The frame the screenshot sits in.
        device: z.enum(['browser', 'phone']).default('browser'),
        // A product screenshot under public/. Falls back to `thumb`.
        image: z.string().optional(),
        // A wider version for the case study's hero, when `image` is tall.
        hero: z.string().optional(),
        // Badge text. Falls back to the first result.
        stat: z.string().optional(),
        // Short lines the badge opens to on hover (2 at most), so the tile
        // stays a teaser and the details live in the case study. Falls back
        // to the results.
        highlights: z.array(z.string()).max(2).optional(),
      })
      .optional(),

    // --- Case study opening ---
    // Small label above the title: a plain description, no product names.
    eyebrow: z.string().optional(),
    // The problem and my part in it, shown beside the facts list. Markdown:
    // separate paragraphs with a blank line; lists and links work.
    context: z.string().optional(),
    // One plain sentence for the Outcome row.
    outcome: z.string().optional(),
    // Bars for the results panel (<ResultBars chart={frontmatter.chart}> in
    // MDX). value: 0 to 100; display: what the bar says, e.g. "~49%";
    // lead: draw this bar dark instead of the first.
    chart: z
      .object({
        bars: z.array(z.object({ label: z.string(), value: z.number().min(0).max(100), display: z.string().optional(), lead: z.boolean().optional() })).min(1),
        caption: z.string().optional(),
        note: z.string().optional(),
      })
      .optional(),
    // The case study to link at the end. Defaults to the next one by `order`.
    next: reference('projects').optional(),
  }),
});

export const collections = { projects };
