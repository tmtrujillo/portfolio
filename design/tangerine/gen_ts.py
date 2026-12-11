import json, build
T = build.T; P = T['parts']; B = T['body']
faces = build.faces()
def classes(markup):
    return (markup.replace(f'fill="{build.EYE}" stroke="{build.EYE}"', 'class="t-eye"')
                  .replace(f'fill="{build.MOUTH}" stroke="{build.MOUTH}"', 'class="t-mouth"')
                  .replace(f'stroke="{build.MOUTH}" stroke-width="3.4" stroke-linecap="round" fill="none"', 'class="t-line"'))
out = ['// Generated from Taylor\'s Gemini drawings (Dec 2026) by tracing them with',
       '// potrace. The body is a true circle; the leaf, stem and faces are traced.',
       '// Coordinates are in a 100×100 viewBox. Colors come from classes styled in',
       '// Tangerine.astro, so this file holds shapes only.',
       '',
       "export const MOODS = ['neutral', 'attentive', 'thinking', 'talking', 'presenting', 'sheepish', 'sleepy', 'confused'] as const;",
       'export type Mood = (typeof MOODS)[number];',
       '',
       f"export const BODY = {{ cx: {B['cx']}, cy: {B['cy']}, r: {B['r']} }};",
       f"export const LEAF = '{P['leaf']}';",
       f"export const STEM = '{P['stem']}';",
       '/** Fine detail, drawn only at 48px and up. */',
       f"export const VEIN = '{P['vein']}';",
       f"export const DIMPLE = '{P['dimple']}';",
       '',
       '/** Each mood\'s face, as SVG markup. */',
       'export const FACES: Record<Mood, string> = {']
for m, parts in faces.items():
    out.append(f"  {m}: '{classes(''.join(parts))}',")
out.append('};')
open('/home/taylor/Documents/portfolio/astro-site/src/lib/tangerine-art.ts', 'w').write('\n'.join(out) + '\n')
