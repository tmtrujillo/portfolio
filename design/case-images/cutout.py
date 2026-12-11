# Turn an annotated mockup into a clean cutout for a case study:
#   1. keep only the mockup's white cards; everything else (the "Before" or
#      "After" label, callout bubbles, dashed arrows) goes to the background
#   2. patch the spots inside the cards where an arrowhead or a callout
#      reached in. A patch (x0, y0, x1, y1) copies the clean row just above
#      it; add a mode for other fixes:
#        'left'           copy the clean column just left of it (vertical arrows)
#        ('mirror', axis) copy rows mirrored around `axis` (rebuild a top edge
#                         from the matching bottom edge: row y <- axis - y)
#        ('col', x)       copy column x across it
#        ('paste', (sx0, sy0, sx1, sy1)) scale that source box into the patch
#                         (rebuild something an arrow crossed from a clean copy)
#   3. make the background transparent, give the cards a soft shadow, and crop
#
# Usage: python cutout.py <name> <source.png> <out.webp> [row]
# "row" lays the cards side by side, top-aligned: a landscape version for the
# case study hero and the home page tile.
# Each image's cards and patches are listed in IMAGES below, in source pixels.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

IMAGES = {
    # image-for-portfolio/new-install-snippet.png
    'embedded-after': {
        'cards': [(356, 116, 960, 333), (356, 438, 960, 960)],
        'patches': [  # (x0, y0, x1, y1), applied in order
            (860, 552, 966, 660),  # "Used simple language" callout over the Embed card
            (618, 229, 966, 249),  # arrow to "Get help installing the snippet"
            (356, 464, 372, 484),  # arrowhead at "Embed"
            (530, 586, 966, 613),  # arrow to "Donate button"
            (356, 284, 364, 308),  # arrowhead at "Copy snippet"
        ],
    },
    # image-for-portfolio/request-a-campaign-template.png
    'templates-request': {
        'cards': [(100, 108, 1216, 428)],
        'patches': [
            (925, 133, 1216, 232),  # callout over the card's right side
            (842, 165, 930, 185),   # arrow to the button
        ],
    },
    # image-for-portfolio/publish-template.png
    'templates-publish': {
        'cards': [(117, 118, 1610, 889)],
        'patches': [
            (110, 106, 500, 141, ('mirror', 1006)),  # left callout and its shadow over the top-left corner
            (885, 108, 1285, 126, ('col', 880)),     # right callout's shadow on the top edge
            (149, 130, 276, 157, ('paste', (600, 170, 708, 193))),  # logo the arrow crossed, from the preview's copy
            (156, 157, 176, 231, 'left'),            # arrow down to the heading
            (1072, 126, 1099, 200, 'left'),          # arrow down to the preview
        ],
    },
    # image-for-portfolio/old-install-snippet.png
    'embedded-before': {
        'cards': [(303, 115, 1014, 655)],
        'patches': [
            (920, 510, 1016, 590),  # "Editing it is even scarier" callout over the card
            (303, 137, 322, 157),   # arrowhead at "Modal embed"
            (996, 392, 1016, 412),  # arrowhead at the code block
            (846, 532, 1016, 562),  # arrow to "SELECTOR GOES HERE"
        ],
    },
}

SHADOW = (42, 26, 12)  # --text-primary, the site's shadow color
SHADOW_OPACITY, SHADOW_BLUR, SHADOW_DROP = 0.16, 22, 18

name, src, out = sys.argv[1:4]
row = sys.argv[4:5] == ['row']
spec = IMAGES[name]
rgb = np.array(Image.open(src).convert('RGB')).astype(float)
B = rgb[20, 600].copy()  # the flat background color

keep = np.zeros(rgb.shape[:2], bool)
for x0, y0, x1, y1 in spec['cards']:
    keep[y0:y1, x0:x1] = True
rgb[~keep] = B
for x0, y0, x1, y1, *mode in spec['patches']:
    mode = mode[0] if mode else 'above'
    if mode == 'above':
        rgb[y0:y1, x0:x1] = rgb[y0 - 1, x0:x1]
    elif mode == 'left':
        rgb[y0:y1, x0:x1] = rgb[y0:y1, x0 - 1:x0]
    elif mode[0] == 'mirror':
        rgb[y0:y1, x0:x1] = rgb[mode[1] - np.arange(y0, y1), x0:x1]
    elif mode[0] == 'col':
        rgb[y0:y1, x0:x1] = rgb[y0:y1, mode[1]:mode[1] + 1]
    elif mode[0] == 'paste':
        sx0, sy0, sx1, sy1 = mode[1]
        piece = Image.fromarray(rgb[sy0:sy1, sx0:sx1].astype(np.uint8)).resize((x1 - x0, y1 - y0), Image.LANCZOS)
        rgb[y0:y1, x0:x1] = np.array(piece)

# Background to transparent; the cards' soft edges keep partial alpha.
lo = np.where(rgb < B, (B - rgb) / np.maximum(B, 1), 0)
hi = np.where(rgb > B, (rgb - B) / np.maximum(255 - B, 1), 0)
alpha = np.clip(np.maximum(lo, hi).max(-1), 0, 1)
solid = ndimage.binary_fill_holes((rgb >= 253).all(-1))
# Inside a card, anything that isn't the background is opaque, so tinted
# panels (a light gray preview area) don't turn see-through.
inner = ndimage.binary_erosion(keep, iterations=4)
solid |= inner & (np.abs(rgb - B).sum(-1) > 12)
alpha = np.where(solid, 1.0, alpha)
col = np.where(alpha[..., None] > 0, (rgb - B) / np.maximum(alpha[..., None], 1e-6) + B, rgb)
col = np.where(solid[..., None], rgb, col)

if row:
    GAP = 48
    boxes = [(x0 + 2, y0 + 2, x1 - 2, y1 - 2) for x0, y0, x1, y1 in spec['cards']]
    h = max(y1 - y0 for _, y0, _, y1 in boxes)
    w = sum(x1 - x0 for x0, _, x1, _ in boxes) + GAP * (len(boxes) - 1)
    a2, c2, x = np.zeros((h, w)), np.full((h, w, 3), 255.0), 0
    for x0, y0, x1, y1 in boxes:
        a2[:y1 - y0, x:x + x1 - x0] = alpha[y0:y1, x0:x1]
        c2[:y1 - y0, x:x + x1 - x0] = col[y0:y1, x0:x1]
        x += x1 - x0 + GAP
    alpha, col = a2, c2

# Room for the shadow, then the shadow under the cards.
pad = SHADOW_BLUR * 3 + SHADOW_DROP
alpha = np.pad(alpha, pad)
col = np.pad(col, ((pad, pad), (pad, pad), (0, 0)), constant_values=255)
shadow = ndimage.gaussian_filter(np.roll(alpha, SHADOW_DROP, axis=0), SHADOW_BLUR) * SHADOW_OPACITY
out_a = alpha + shadow * (1 - alpha)
out_c = (col * alpha[..., None] + np.array(SHADOW) * (shadow * (1 - alpha))[..., None]) / np.maximum(out_a[..., None], 1e-6)

ys, xs = np.nonzero(out_a > 0.01)
res = np.dstack([np.clip(out_c, 0, 255), out_a * 255]).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
Image.fromarray(res, 'RGBA').save(out, quality=90, method=6)
print(out, res.shape[1], 'x', res.shape[0])
