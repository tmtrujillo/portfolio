import json

T = json.load(open('traced.json'))
B = T['body']
P = T['parts']
F = T['faces']
OUT, LEAF, BODY, EYE, MOUTH = '#4A2A12', '#5E9E3A', '#F28C28', '#2A1A0C', '#4A2A12'


def around(f, s=1.0, dx=0.0, dy=0.0):
    """Scale a feature about its own center, then move it."""
    cx, cy = f['cx'], f['cy']
    return f'translate({cx + dx:.1f} {cy + dy:.1f}) scale({s}) translate({-cx:.1f} {-cy:.1f})'


def feat(f, transform=None, thicken=1.0):
    t = f' transform="{transform}"' if transform else ''
    return f'<path d="{f["d"]}" fill="{f["fill"]}" stroke="{f["fill"]}" stroke-width="{thicken}" stroke-linejoin="round"{t}/>'


def faces():
    n, tk = F['neutral'], F['talking']
    eyes, mouth = n[:2], n[2]
    return {
        'neutral': [feat(f) for f in n],
        'attentive': [feat(f, around(f, 1.12)) for f in eyes] + [feat(F['attentive'][2])],
        'thinking': [feat(f, around(f, 0.92, 3, -4)) for f in eyes]
        + [f'<path d="M58.5 71.5h8.5" stroke="{MOUTH}" stroke-width="3.4" stroke-linecap="round" fill="none"/>'],
        'talking': [feat(f) for f in tk],
        'presenting': [feat(f, around(f, 1, 3, 0)) for f in eyes] + [feat(tk[2], around(tk[2], 1.05, 1, 0))],
        'sheepish': [feat(f) for f in F['sheepish']],
        'sleepy': [feat(f, thicken=1.6) for f in F['sleepy']],
        'confused': [feat(f) for f in F['confused']],
    }


def svg(mood, size, detail=None, tilt=None):
    detail = size >= 48 if detail is None else detail
    tilt = (8 if mood == 'presenting' else 0) if tilt is None else tilt
    stroke = 4.2 if size < 48 else 3.4
    parts = [
        f'<circle cx="{B["cx"]}" cy="{B["cy"]}" r="{B["r"]}" fill="{BODY}" stroke="{OUT}" stroke-width="{stroke}"/>',
        f'<path d="{P["leaf"]}" fill="{LEAF}" stroke="{OUT}" stroke-width="{stroke * 0.75:.1f}" stroke-linejoin="round"/>',
        f'<path d="{P["stem"]}" fill="{LEAF}" stroke="{OUT}" stroke-width="{stroke * 0.65:.1f}" stroke-linejoin="round"/>',
    ]
    if detail:
        parts += [f'<path d="{P["vein"]}" fill="{OUT}"/>', f'<path d="{P["dimple"]}" fill="{OUT}" transform="translate(48.5 24) scale(0.75) translate(-48.5 -24)"/>']
    parts += faces()[mood]
    g = f'<g transform="rotate({tilt} 51 96)">' + ''.join(parts) + '</g>'
    return f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">{g}</svg>'


if __name__ == '__main__':
    moods = list(faces())
    big = ''.join(f'<figure>{svg(m, 200)}<figcaption>{m}</figcaption></figure>' for m in moods)
    small = ''.join(
        f'<div class="row"><span>{m}</span>' + ''.join(svg(m, s) for s in (16, 28, 36, 88)) + '</div>' for m in moods)
    html = f'''<!doctype html><meta charset="utf-8"><style>
body{{font:14px system-ui;margin:20px;background:#fff}} figure{{display:inline-block;margin:6px;text-align:center}}
.row{{display:flex;align-items:center;gap:18px;margin:4px 0}} .row span{{width:90px}}
.src img{{height:220px;margin-right:12px}}
</style>
<div class="src"><img src="source-neutral.webp"><img src="source-expressions.webp"></div>
<div>{big}</div><div>{small}</div>'''
    open('preview.html', 'w').write(html)
    json.dump({m: ''.join(v) for m, v in faces().items()}, open('faces.json', 'w'))
