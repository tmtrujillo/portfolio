import { imageSize } from './image-size';
import { getCollection, type CollectionEntry } from 'astro:content';
import { TILE_COLORS, TRACKS } from '../content/config';

export type Project = CollectionEntry<'projects'>;
export type Track = (typeof TRACKS)[number];

interface TrackInfo {
  /** Short label for filter pills and tags: "Content". */
  label: string;
  heading: string;
  intro: string;
  /** The case study TA opens with for this track. */
  spotlight: string;
}

// Keys in filter order. A key missing from TRACKS fails the type check.
export const TRACK_INFO: Record<Track, TrackInfo> = {
  design: {
    label: 'Design',
    heading: 'Product copy and in-app help that get people unstuck',
    intro: 'Product flows, copy, in-app help and launch messages, measured by what people do next.',
    spotlight: 'embedded-studio-activation',
  },
  learning: {
    label: 'Learning',
    heading: 'Courses, onboarding and help built around the task',
    intro: 'Courses, onboarding, in-app help and AI course workflows, designed backward from what people need to do.',
    spotlight: 'onboarding-time-to-value',
  },
  ai: {
    label: 'AI',
    heading: 'AI content systems with people in charge',
    intro: 'Governed AI pipelines and style rules that people, AI and scripts can all check.',
    spotlight: 'ai-content-pipelines',
  },
};

// Every case study on the site, by `order`. Hidden ones are left out here, so
// no page, tile, link or guide answer reaches them.
export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects', (p) => !p.data.hidden)).sort((a, b) => a.data.order - b.data.order);
}

// The tracks that have at least one case study on the site, in filter order,
// each with its spotlight. When a track's spotlight is hidden, its first case
// study by `order` stands in.
export function liveTracks(projects: Project[]) {
  return (Object.keys(TRACK_INFO) as Track[]).flatMap((key) => {
    const inTrack = projects.filter((p) => p.data.tracks.includes(key));
    if (inTrack.length === 0) return [];
    const info = TRACK_INFO[key];
    const spotlight = inTrack.some((p) => p.id === info.spotlight) ? info.spotlight : inTrack[0].id;
    return [{ key, ...info, spotlight }];
  });
}

// Each tab shows at most this many case studies, so a role's view stays
// focused. All work has no cap.
export const TAB_LIMIT = 4;

// The case studies each tab shows, best first: the tab's spotlight, then case
// studies whose first track is this one, then the rest that include it; within
// those, featured first, then by `order`. Only the top TAB_LIMIT make the cut,
// so to move one into a tab, list that track first in its `tracks`.
export function tabPicks(projects: Project[]): Partial<Record<Track, string[]>> {
  return Object.fromEntries(
    liveTracks(projects).map(({ key, spotlight }) => {
      const rank = (p: Project) => (p.id === spotlight ? 0 : p.data.tracks[0] === key ? 1 : 2);
      const picks = projects
        .filter((p) => p.data.tab && p.data.tracks.includes(key))
        .sort((a, b) => rank(a) - rank(b) || Number(b.data.featured) - Number(a.data.featured) || a.data.order - b.data.order)
        .slice(0, TAB_LIMIT)
        .map((p) => p.id);
      return [key, picks];
    }),
  );
}

// Result labels can end in a footnote marker (*). Cards and tiles drop it.
const cleanLabel = (label: string) => label.replace(/\*+$/, '');
// A result as one line: "20% → 75%+ of eligible campaigns…". When the label is
// already a full sentence (it starts with a capital), it stands on its own.
const resultLine = (r: { value: string; label: string }) =>
  /^[A-Z]/.test(r.label) ? cleanLabel(r.label) : `${r.value} ${cleanLabel(r.label)}`;
const withBase = (base: string, path: string) => `${base}${path.replace(/^\//, '')}`;

// Props for CaseTile from a case study. `color` is undefined for case studies
// without a `tile`; the home page decides what to do with those.
export function tileProps(p: Project, base: string) {
  const { tile, results = [], tracks } = p.data;
  const image = tile?.image ?? p.data.thumb;
  const size = imageSize(image);
  const first = results[0];
  return {
    title: p.data.cardTitle ?? p.data.title,
    href: `${base}projects/${p.id}/`,
    color: tile?.color,
    device: tile?.device ?? 'browser',
    image: image ? withBase(base, image) : undefined,
    // The image's size, so the tile and hero reserve its space before it loads.
    width: size?.width,
    height: size?.height,
    stat: tile?.stat ?? (first ? resultLine(first) : undefined),
    highlights: tile?.highlights ?? results.slice(0, 3).map(resultLine),
    tracks: tracks.map((t) => ({ id: t, label: TRACK_INFO[t].label })),
    // Off "All work"; shown only under its tabs (see `home` in config.ts).
    home: p.data.home,
  };
}

// Tiles for the home grid and /for/ pages, featured first, then by `order`.
// A case study without `tile` gets a stand-in color from the palette, so the
// grid works before Phase 6 fills in every file. `placeholder` marks those.
export function homeTiles(projects: Project[], base: string) {
  const picks = tabPicks(projects);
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
    // The tabs this tile appears under, with its place in each.
    const tabs = Object.entries(picks).flatMap(([key, ids]) => (ids!.includes(p.id) ? [`${key}:${ids!.indexOf(p.id)}`] : []));
    return { ...props, id: p.id, color, placeholder: !p.data.tile, tabs };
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
