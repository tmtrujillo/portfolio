// Presets: one short key per application, e.g. ?for=stripe-tcd.
// A preset describes what the job wants (track + skills to emphasize), and the
// matching case studies are picked automatically. Presets live in a private KV
// store, never in the public repo, because they reveal where Taylor applied.

// The site's role tabs (src/content/config.ts TRACKS).
export const TRACKS = ['design', 'learning', 'ai'];
// Old track names still in presets made before the Dec 2026 tabs.
const TRACK_ALIASES = { build: 'design', content: 'learning' };

// A known track, an old name mapped to its new one, or null.
export function normalizeTrack(track) {
  const t = TRACK_ALIASES[track] ?? track;
  return TRACKS.includes(t) ? t : null;
}
const FEATURED_COUNT = 3;

// Score how well a case study fits a preset. Skill matches count most, then
// track, then a small nudge for work Taylor already features on the home page.
export function scoreCaseStudy(study, { track, emphasize = [] }) {
  const skillMatches = emphasize.filter((skill) => study.skills.includes(skill)).length;
  const trackMatch = track && study.tracks.includes(track) ? 1 : 0;
  // Earlier tracks in the list are the study's primary fit.
  const primaryTrack = track && study.tracks[0] === track ? 1 : 0;
  return skillMatches * 3 + trackMatch * 2 + primaryTrack + (study.featured ? 0.5 : 0);
}

// Pick featured case studies: pinned ones first (in the order given), then the
// best-scoring rest. Unknown slugs in `pin` are ignored rather than breaking.
export function pickFeatured(caseStudies, preset, count = FEATURED_COUNT) {
  const bySlug = new Map(caseStudies.map((s) => [s.slug, s]));
  const pinned = (preset.pin ?? []).filter((slug) => bySlug.has(slug));
  const rest = caseStudies
    .filter((s) => !pinned.includes(s.slug))
    .map((s, index) => ({ slug: s.slug, score: scoreCaseStudy(s, preset), index }))
    // Ties keep the site's own order.
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((s) => s.slug);
  return [...pinned, ...rest].slice(0, count);
}

function fillGreeting(template, company) {
  if (!template) return null;
  if (template.includes('{company}') && !company) return null;
  return template.replaceAll('{company}', company ?? '');
}

// Turn a stored preset into what the site needs. Always returns something
// usable: an archived or missing preset falls back to its track, then default.
export function resolvePreset(stored, caseStudies, trackGreetings) {
  const track = normalizeTrack(stored?.track);
  if (!stored || !track) {
    return {
      track: null,
      company: null,
      featured: pickFeatured(caseStudies, { track: null }),
      greeting: trackGreetings.default,
    };
  }

  // Archived presets keep old links working without naming the company.
  const archived = stored.status === 'archived';
  const company = archived ? null : stored.company ?? null;
  const preset = archived ? { track } : { ...stored, track };

  const greeting =
    (!archived && fillGreeting(stored.greeting, company)) ||
    fillGreeting(trackGreetings[track], company) ||
    trackGreetings.default;

  return {
    track,
    company,
    featured: pickFeatured(caseStudies, preset),
    greeting,
  };
}

// Preset keys are short slugs. Reject anything else before touching storage.
export function isValidPresetKey(key) {
  return typeof key === 'string' && /^[a-z0-9-]{2,40}$/.test(key);
}

// What TA may know about the application behind a link. The role and focus
// reach TA only when Taylor turned them on (taContext: true) for a live
// preset. Archived presets, and the private note, never do. Angle brackets are
// dropped and lengths capped, so a stored value can't break out of the block.
const clean = (text, max) =>
  typeof text === 'string' ? text.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) || null : null;

export function applicationContext(stored) {
  if (!stored || stored.status === 'archived' || stored.taContext !== true) return null;
  const role = clean(stored.role, 100);
  const focus = clean(stored.focus, 400);
  if (!role && !focus) return null;
  return { role, focus };
}

// The <visitor_context> block for TA's instructions.
export function visitorContext({ stored, bodyTrack, reading }) {
  const archived = stored?.status === 'archived';
  const track = normalizeTrack(stored?.track) ?? normalizeTrack(bodyTrack);
  const company = stored && !archived ? clean(stored.company, 80) : null;
  const app = applicationContext(stored);
  const lines = [`Track: ${track ?? 'unknown'}`, `Company: ${company ?? 'unknown'}`];
  if (app?.role) lines.push(`Role they're hiring for: ${app.role}`);
  if (app?.focus) lines.push(`What the role cares about: ${app.focus}`);
  lines.push(reading ?? 'Currently reading: the home page or a general page.');
  return { track, text: `<visitor_context>\n${lines.join('\n')}\n</visitor_context>` };
}
