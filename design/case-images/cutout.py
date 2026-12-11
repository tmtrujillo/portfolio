# Lift the annotated mockups off their flat colored backgrounds: drop the
# "Before"/"After" label, make the background transparent (shadows and
# dashed arrows keep their soft edges), and crop to what's left.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, out, label_box = sys.argv[1], sys.argv[2], tuple(map(int, sys.argv[3].split(',')))
im = np.array(Image.open(src).convert('RGBA')).astype(float)
rgb, a0 = im[..., :3], im[..., 3] / 255
B = rgb[20, 600].copy()
x0, y0, x1, y1 = label_box
rgb[y0:y1, x0:x1] = B  # the label
rgb[a0 < 1] = B  # the rounded corners' soft edge

# White cards and callouts stay opaque, text and code included.
white = (rgb >= 253).all(-1)
lab, n = ndimage.label(white)
sizes = ndimage.sum(white, lab, range(1, n + 1))
cards = np.isin(lab, 1 + np.flatnonzero(sizes > 3000))
cards = ndimage.binary_fill_holes(cards)

# Color to alpha against the background, everywhere else.
lo = np.where(rgb < B, (B - rgb) / np.maximum(B, 1), 0)
hi = np.where(rgb > B, (rgb - B) / np.maximum(255 - B, 1), 0)
alpha = np.clip(np.maximum(lo, hi).max(-1), 0, 1)
col = np.where(alpha[..., None] > 0, (rgb - B) / np.maximum(alpha[..., None], 1e-6) + B, rgb)
alpha = np.where(cards, 1.0, alpha) * a0
col = np.where(cards[..., None], rgb, col)

ys, xs = np.nonzero(alpha > 0.03)
pad = 28
t, b = max(ys.min() - pad, 0), min(ys.max() + pad, alpha.shape[0])
l, r = max(xs.min() - pad, 0), min(xs.max() + pad, alpha.shape[1])
res = np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)[t:b, l:r]
Image.fromarray(res, 'RGBA').save(out, quality=90, method=6)
print(out, res.shape[1], 'x', res.shape[0])
