# Cut one piece of a product screenshot (a modal, a panel) into a card for a
# case study: crop it, round its corners, and give it the same soft shadow as
# cutout.py, on a transparent background. The case study's panel color shows
# around it, so there's no background on top of a background.
#
# Usage: python screen-card.py <name> <source.png> <out.webp>
# Each card's crop box (source pixels), corner radius, and optional scale are
# in CARDS below.
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

CARDS = {
    # image-for-portfolio/raise-more-resource-center.png: the Raise more guide
    'raise-more': {'box': (560, 31, 1360, 570), 'radius': 16},
    # image-for-portfolio/recommended-for-you-resource-center.png
    'recommended': {'box': (560, 37, 1360, 330), 'radius': 16},
    # image-for-portfolio/onboarding-email-create-a-campaign.png: the email's
    # top, through its one task
    'first-campaign-email': {'box': (285, 280, 2495, 3360), 'radius': 16, 'scale': 0.4},
    # public/images/onboarding-time-to-value/payment-setup-still.webp
    'payment-video': {'box': (0, 0, 1041, 578), 'radius': 16},
}

SHADOW = (42, 26, 12)  # --text-primary, the site's shadow color
SHADOW_OPACITY, SHADOW_BLUR, SHADOW_DROP = 0.16, 22, 18

name, src, out = sys.argv[1:4]
spec = CARDS[name]
card = Image.open(src).convert('RGB').crop(spec['box'])
if 'scale' in spec:
    card = card.resize((round(card.width * spec['scale']), round(card.height * spec['scale'])), Image.LANCZOS)
w, h = card.size

# Rounded corners, drawn at 4x and scaled down for a smooth edge.
mask = Image.new('L', (w * 4, h * 4), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, w * 4 - 1, h * 4 - 1), spec['radius'] * 4, fill=255)
alpha = np.array(mask.resize((w, h), Image.LANCZOS)).astype(float) / 255
col = np.array(card).astype(float)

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
