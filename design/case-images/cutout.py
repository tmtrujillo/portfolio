# Turn an annotated mockup into a clean cutout for a case study:
#   1. keep only the mockup's white cards; everything else (the "Before" or
#      "After" label, callout bubbles, dashed arrows) goes to the background
#   2. patch the spots inside the cards where an arrowhead or a callout
#      reached in, by copying the clean row just above each spot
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
for x0, y0, x1, y1 in spec['patches']:
    rgb[y0:y1, x0:x1] = rgb[y0 - 1, x0:x1]

# Background to transparent; the cards' soft edges keep partial alpha.
lo = np.where(rgb < B, (B - rgb) / np.maximum(B, 1), 0)
hi = np.where(rgb > B, (rgb - B) / np.maximum(255 - B, 1), 0)
alpha = np.clip(np.maximum(lo, hi).max(-1), 0, 1)
solid = ndimage.binary_fill_holes((rgb >= 253).all(-1))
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
