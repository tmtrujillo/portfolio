// Knowledge feed for TA, Taylor's teaching assistant.
// Built from the same case study files as the site, so TA never drifts from
// what visitors can read. The Worker fetches this file and puts it in TA's
// "lesson plans". Everything here is already public on the site.
import type { APIRoute } from 'astro';
import { getProjects } from '../lib/projects';

// Remove HTML, MDX imports and components, comments and figure markup so TA
// reads plain prose.
function toPlainText(markdown: string): string {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^import .*$/gm, '')
    .replace(/<figure[\s\S]*?<\/figure>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// A results chart (<ResultBars>) lives in frontmatter, so TA gets its bars,
// caption and caveat as sentences.
function chartText(chart?: { bars: { label: string; value: number; display?: string }[]; caption?: string; note?: string }): string {
  if (!chart) return '';
  const bars = chart.bars.map((b) => `${b.label}: ${b.display ?? `${b.value}%`}.`).join(' ');
  return [bars, chart.caption, chart.note].filter(Boolean).join(' ');
}

export const GET: APIRoute = async () => {
  // Hidden case studies stay out, so TA never cites or links to them.
  const projects = await getProjects();
  const caseStudies = projects
    .map((entry) => ({
      slug: entry.id,
      url: `projects/${entry.id}/`,
      title: entry.data.title,
      // The short name visitors see on the home page, so TA uses it too.
      name: entry.data.cardTitle ?? entry.data.title,
      summary: entry.data.summary,
      role: entry.data.role,
      timeline: entry.data.timeline,
      featured: entry.data.featured,
      tracks: entry.data.tracks,
      skills: entry.data.skills,
      results: entry.data.results ?? [],
      // The context holds the problem and my role, so it leads the body.
      body: [entry.data.context?.trim(), toPlainText(entry.body ?? ''), chartText(entry.data.chart)].filter(Boolean).join('\n\n'),
    }));

  return new Response(
    JSON.stringify({ generated: new Date().toISOString(), caseStudies }, null, 2),
    { headers: { 'Content-Type': 'application/json' } },
  );
};
