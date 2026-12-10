// Changes a tangerine's face in the browser. The component renders one face;
// this swaps it for another from the same traced set. The tilt for
// "presenting" follows data-mood in CSS (see Tangerine.astro).
import { FACES, type Mood } from './tangerine-art';

export type { Mood };

export function setMood(svg: SVGSVGElement | null | undefined, mood: Mood) {
  if (!svg || svg.dataset.mood === mood) return;
  const face = svg.querySelector('.t-face');
  if (!face) return;
  face.innerHTML = FACES[mood]; // our own traced shapes, never visitor text
  svg.dataset.mood = mood;
}
