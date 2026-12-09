import { getCollection, type CollectionEntry } from 'astro:content';
import { TILE_COLORS, TRACKS } from '../content/config';

export type Project = CollectionEntry<'projects'>;
export type Track = (typeof TRACKS)[number];

interface TrackInfo {
  /** Short label for filter pills and tags: "Content". */
  label: string;
  /** Longer name, used where the label stands alone (TA's chips). */
  long: string;
  heading: string;
  intro: string;
  /** The case study TA opens with for this track. */
  spotlight: string;
}

// Keys in filter order. A key missing from TRACKS fails the type check.
export const TRACK_INFO: Record<Track, TrackInfo> = {
  build: {
    label: 'Design + build',
    long: 'Design and build',
    // DRAFT: Taylor to approve the heading and intro.
    heading: 'Product experiences I designed and built',
    intro: 'Install flows, in-app tools and the guide on this site, designed, written and built end to end.',
    spotlight: 'embedded-studio-activation',
  },
  content: {
    label: 'Content',
    long: 'Content strategy',
    heading: 'Content systems people can find and use',
    intro: 'Help centers, in-app resources, documentation and product copy, built to cut support and speed people up.',
    spotlight: 'editorial-standards',
  },
  enablement: {
    label: 'Enablement',
    long: 'Learning & enablement',
    heading: 'Education that changes what people do',
    intro: 'Academy courses, onboarding programs, video and in-app guidance, measured by activation and adoption.',
    spotlight: 'academy-redesign',
  },
  ai: {
    label: 'AI',
    long: 'AI enablement',
    heading: 'AI content systems with people in charge',
    intro: 'Governed AI pipelines, testable style rules and docs-as-code: AI that speeds up the work without lowering the bar.',
    spotlight: 'ai-content-pipelines',
  },
};

export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
}

// Case studies for a track: primary fits first, then the rest in site order.
export function projectsForTrack(projects: Project[], track: Track): Project[] {
  return projects
    .filter((p) => p.data.tracks.includes(track))
    .sort((a, b) => {
      const primary = Number(b.data.tracks[0] === track) - Number(a.data.tracks[0] === track);
      return primary || a.data.order - b.data.order;
    });
}

// Result labels can end in a footnote marker (*). Cards and tiles drop it.
const cleanLabel = (label: string) => label.replace(/\*+$/, '');
const withBase = (base: string, path: string) => `${base}${path.replace(/^\//, '')}`;

// Props for ProjectCard from a case study.
export function cardProps(p: Project, base: string, { withMetric = true } = {}) {
  const result = p.data.results?.[0];
  return {
    href: `${base}projects/${p.id}/`,
    title: p.data.cardTitle ?? p.data.title,
    tag: p.data.tags[0],
    thumb: p.data.thumb ? withBase(base, p.data.thumb) : undefined,
    metric: withMetric ? result?.value : undefined,
    metricLabel: withMetric && result ? cleanLabel(result.label) : undefined,
    description: withMetric && result ? undefined : p.data.teaser ?? p.data.summary,
    blurb: p.data.cardBlurb,
  };
}

// Props for CaseTile from a case study. `color` is undefined for case studies
// without a `tile`; the home page decides what to do with those.
export function tileProps(p: Project, base: string) {
  const { tile, results = [], tracks } = p.data;
  const image = tile?.image ?? p.data.thumb;
  const first = results[0];
  return {
    title: p.data.cardTitle ?? p.data.title,
    href: `${base}projects/${p.id}/`,
    color: tile?.color,
    device: tile?.device ?? 'browser',
    image: image ? withBase(base, image) : undefined,
    stat: tile?.stat ?? (first ? `${first.value} ${cleanLabel(first.label)}` : undefined),
    highlights: results.slice(0, 3).map((r) => `${r.value} ${cleanLabel(r.label)}`),
    tracks: tracks.map((t) => ({ id: t, label: TRACK_INFO[t].label })),
  };
}

// Tiles for the home grid and /for/ pages, featured first, then by `order`.
// A case study without `tile` gets a stand-in color from the palette, so the
// grid works before Phase 6 fills in every file. `placeholder` marks those.
export function homeTiles(projects: Project[], base: string) {
  const sorted = [...projects].sort((a, b) => Number(b.data.featured) - Number(a.data.featured) || a.data.order - b.data.order);
  const colors: string[] = [];
  let next = 0;
  return sorted.map((p) => {
    const props = tileProps(p, base);
    // A stand-in color differs from the two tiles before it, so no two
    // neighbors match in one column or two.
    let color: (typeof TILE_COLORS)[number] | undefined = props.color;
    while (!color || (!props.color && colors.slice(-2).includes(color))) {
      color = TILE_COLORS[next++ % TILE_COLORS.length];
    }
    colors.push(color);
    return { ...props, id: p.id, color, placeholder: !p.data.tile };
  });
}
export type HomeTile = ReturnType<typeof homeTiles>[number];

// The case study to link at the end of another: `next` if set, otherwise the
// next one by `order`, wrapping around to the first.
export function nextProject(projects: Project[], current: Project): Project | undefined {
  const pinned = current.data.next && projects.find((p) => p.id === current.data.next!.id);
  if (pinned) return pinned;
  const others = projects.filter((p) => p.id !== current.id).sort((a, b) => a.data.order - b.data.order);
  return others.find((p) => p.data.order > current.data.order) ?? others[0];
}

// What TA needs to know about every case study in the browser: public card
// details only, so TA can show a spotlight card without a server.
export function taCatalog(projects: Project[], base: string) {
  return projects.map((p) => {
    const result = p.data.results?.[0];
    return {
      slug: p.id,
      url: `${base}projects/${p.id}/`,
      title: p.data.cardTitle ?? p.data.title,
      tag: p.data.tags[0],
      track: p.data.tracks[0],
      metric: result?.value ?? null,
      metricLabel: result ? cleanLabel(result.label) : null,
      teaser: p.data.teaser ?? p.data.summary,
    };
  });
}
