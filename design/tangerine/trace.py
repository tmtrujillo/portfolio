import json
import numpy as np
import potrace
from PIL import Image
from scipy import ndimage as ndi

UP = 3  # upsample before thresholding, for smoother curves


def load(p):
    im = Image.open(p).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
    return Image.alpha_composite(bg, im).convert('RGB')


def arr(im):
    a = np.array(im).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return r, g, b, 0.299 * r + 0.587 * g + 0.114 * b


def body(rgb_im, box):
    r, g, b, _ = arr(rgb_im.crop(box))
    orange = (r > 200) & (g > 90) & (g < 185) & (b < 120)
    ys, xs = np.nonzero(orange)
    rad = (xs.max() - xs.min()) / 2
    return box[0] + (xs.min() + xs.max()) / 2, box[1] + ys.max() - rad, rad


# Target geometry, in a 100×100 viewBox.
CX, CY = 51.0, 58.0
MASTER = load('source-neutral.webp')
mcx, mcy, mrad = body(MASTER, (0, 0, *MASTER.size))
K_MASTER = 0.115            # target units per master pixel
R_INNER = mrad * K_MASTER   # inner radius of the body in target units


def fmt(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def trace_mask(mask, to_target):
    """Trace a boolean mask (in an upsampled crop) into an SVG path string."""
    plist = potrace.Bitmap(~mask).trace(turdsize=6 * UP * UP, alphamax=1.0, opticurve=True, opttolerance=0.3)
    d = []
    for c in plist.curves:
        p = to_target(c.start_point)
        d.append(f'M{fmt(p[0])} {fmt(p[1])}')
        for s in c.segments:
            if s.is_corner:
                a, e = to_target(s.c), to_target(s.end_point)
                d.append(f'L{fmt(a[0])} {fmt(a[1])}L{fmt(e[0])} {fmt(e[1])}')
            else:
                a, b, e = to_target(s.c1), to_target(s.c2), to_target(s.end_point)
                d.append(f'C{fmt(a[0])} {fmt(a[1])} {fmt(b[0])} {fmt(b[1])} {fmt(e[0])} {fmt(e[1])}')
        d.append('Z')
    return ''.join(d)


def upsampled(im, box):
    crop = im.crop(box)
    return crop.resize((crop.width * UP, crop.height * UP), Image.LANCZOS)


# --- Leaf and stem from the master: green, closed over the vein. ------------
lbox = (140, 100, 600, 320)
up = upsampled(MASTER, lbox)
r, g, b, lum = arr(up)
green = (g > r + 10) & (g > b + 30)
green = ndi.binary_closing(green, structure=np.ones((3, 3)), iterations=6 * UP)
green = ndi.binary_fill_holes(green)


def master_to_target(box):
    def f(pt):
        x = box[0] + pt.x / UP
        y = box[1] + pt.y / UP
        return CX + (x - mcx) * K_MASTER, CY + (y - mcy) * K_MASTER
    return f


labels, n = ndi.label(green)
sizes = ndi.sum(green, labels, range(1, n + 1))
parts = {}
# The two biggest green shapes: the leaf (wider) and the stem (taller).
order = np.argsort(sizes)[::-1][:2]
for i in order:
    m = labels == (i + 1)
    ys, xs = np.nonzero(m)
    name = 'leaf' if (xs.max() - xs.min()) > (ys.max() - ys.min()) else 'stem'
    if name == 'stem':
        m = ndi.binary_dilation(m, iterations=5 * UP)  # room for green inside its outline
    parts[name] = trace_mask(m, master_to_target(lbox))

# Details for large sizes: the leaf vein and the dimple at the stem's base.
dark = lum < 105
leaf_inside = ndi.binary_erosion(ndi.binary_fill_holes(green), iterations=4 * UP)
vein = dark & leaf_inside
parts['vein'] = trace_mask(vein, master_to_target(lbox))
dbox = (420, 255, 600, 320)
up = upsampled(MASTER, dbox)
_, _, _, lum = arr(up)
yy, xx = np.mgrid[0:up.height, 0:up.width]
x_img, y_img = dbox[0] + xx / UP, dbox[1] + yy / UP
inside_body = np.hypot(x_img - mcx, y_img - mcy) < mrad - 6
parts['dimple'] = trace_mask((lum < 105) & inside_body, master_to_target(dbox))


# --- Faces --------------------------------------------------------------------
EYE, MOUTH = '#2A1A0C', '#4A2A12'


def face(im, box):
    bcx, bcy, brad = body(im, box)
    k = R_INNER / brad
    fbox = (int(bcx - brad * 0.85), int(bcy - brad * 0.6), int(bcx + brad * 0.85), int(bcy + brad * 0.85))
    up = upsampled(im, fbox)
    r, g, b, lum = arr(up)
    yy, xx = np.mgrid[0:up.height, 0:up.width]
    x_img, y_img = fbox[0] + xx / UP, fbox[1] + yy / UP
    inside = np.hypot(x_img - bcx, y_img - bcy) < brad * 0.86
    dark = (lum < 105) & inside
    labels, n = ndi.label(dark)
    feats = []
    for i in range(1, n + 1):
        m = ndi.binary_fill_holes(labels == i)  # fills the tongue into the mouth
        if m.sum() < 25 * UP * UP:
            continue
        ys, xs = np.nonzero(labels == i)
        col = np.array(up)[ys, xs].mean(axis=0)
        color = EYE if np.abs(col - [42, 26, 12]).sum() < np.abs(col - [74, 42, 18]).sum() else MOUTH

        def to_t(pt, fbox=fbox):
            x = fbox[0] + pt.x / UP
            y = fbox[1] + pt.y / UP
            return CX + (x - bcx) * k, CY + (y - bcy) * k
        cy_t = CY + (fbox[1] + ys.mean() / UP - bcy) * k
        cx_t = CX + (fbox[0] + xs.mean() / UP - bcx) * k
        if cx_t < 36 and cy_t < 42:
            continue  # a piece of the leaf that overlaps the body
        feats.append({'d': trace_mask(m, to_t), 'fill': color, 'cx': round(cx_t, 2), 'cy': round(cy_t, 2)})
    return sorted(feats, key=lambda f: (f['cy'] > CY + 6, f['cx']))


SHEET = load('source-expressions.webp')
W, H = SHEET.size
cells = {}
for idx in range(8):
    row, col = divmod(idx, 4)
    cells[idx + 1] = (col * W // 4, row * H // 2, (col + 1) * W // 4, (row + 1) * H // 2)

faces = {
    'neutral': face(MASTER, (0, 0, *MASTER.size)),
    'attentive': face(SHEET, cells[2]),
    'talking': face(SHEET, cells[5]),
    'sheepish': face(SHEET, cells[6]),
    'sleepy': face(SHEET, cells[7]),
    'confused': face(SHEET, cells[8]),
}
out = {'body': {'cx': CX, 'cy': CY, 'r': round(R_INNER + 1.2, 2)}, 'parts': parts, 'faces': faces}
json.dump(out, open('traced.json', 'w'), indent=1)
for k, v in faces.items():
    print(k, [(f['fill'], f['cx'], f['cy'], len(f['d'])) for f in v])
print({k: len(v) for k, v in parts.items()}, out['body'])
