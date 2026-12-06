"""SportIn hero background after gojiberry.ai's pattern: flat translucent white shapes in columns.
Each column is cut into bands. A band is a slanted parallelogram (slope alternates per column, so
neighbours meet as chevrons) or a flat rectangle. Thin light edges, flat fills, tiny softening.
Colour ramp in brand blue, fading into the page. Output 3840 wide = 1920 CSS px at 2x."""
import sys, random
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
mode, out = sys.argv[1], sys.argv[2]
W, H = 3840, 1400
rng = random.Random(7)
x = np.linspace(0, 1, W)[None, :, None]; y = np.linspace(0, 1, H)[:, None, None]
sm = lambda e0, e1, v: (lambda t: t*t*(3-2*t))(np.clip((v-e0)/(e1-e0), 0, 1))
if mode == 'light':
    left, right, page = np.array([182, 206, 255.]), np.array([88, 138, 255.]), np.array([247, 249, 252.])
    aR, edgeA = (.04, .24), .26
else:
    left, right, page = np.array([20, 36, 86.]), np.array([12, 46, 168.]), np.array([10, 13, 22.])
    aR, edgeA = (.02, .10), .09
# diagonal ramp, top-left light to top-right deep, then fade to page
t = np.clip(x*.85 + (1-y)*.15, 0, 1)
col = left*(1-t) + right*t
f = sm(.10, .55, y)
base = col*(1-f) + page*f
img = Image.fromarray(base.astype('uint8')).convert('RGBA')

CW = 208            # column width (104 CSS px)
RISE = 140          # vertical rise across one column (70 CSS px)
BH = 150            # band height (75 CSS px)
fill = Image.new('RGBA', (W, H), (255, 255, 255, 0)); fd = ImageDraw.Draw(fill)
edge = Image.new('RGBA', (W, H), (255, 255, 255, 0)); ed = ImageDraw.Draw(edge)
ox = (W//2) % CW - CW
for c in range(-1, W//CW + 2):
    x0, x1 = ox + c*CW, ox + (c+1)*CW
    s = 1 if c % 2 == 0 else -1            # slope sign alternates: neighbours meet as chevrons
    yy = -RISE - (BH//2 if c % 4 in (2, 3) else 0)   # pairs of columns share rows; next pair steps half a band
    while yy < H*.7:
        h = BH
        flat = rng.random() < .22
        a = rng.random()
        A = 0 if rng.random() < .15 else int(255*(aR[0] + (aR[1]-aR[0])*a))
        if flat:
            poly = [(x0, yy), (x1, yy), (x1, yy+h), (x0, yy+h)]
        else:
            dl, dr = (0, RISE) if s > 0 else (RISE, 0)
            poly = [(x0, yy+dl), (x1, yy+dr), (x1, yy+dr+h), (x0, yy+dl+h)]
        fd.polygon(poly, fill=(255, 255, 255, A))
        ed.line(poly[:2], fill=(255, 255, 255, int(255*edgeA*.7)), width=2)   # thin outline edges, same on every side
        ed.line([poly[0], poly[3]], fill=(255, 255, 255, int(255*edgeA*.7)), width=2)
        yy += h
fill = Image.alpha_composite(fill, edge).filter(ImageFilter.GaussianBlur(1.6))
m = (1 - sm(.12, .58, np.linspace(0, 1, H)))[:, None]
fa = np.array(fill).astype(float); fa[..., 3] *= m; fill = Image.fromarray(fa.astype('uint8'))
img = Image.alpha_composite(img, fill).convert('RGB')
img.save(out, quality=86, optimize=True, progressive=True); print(out)
