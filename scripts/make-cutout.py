"""
Builds src/assets/portrait-cutout.webp from src/assets/portrait-hd.webp.

The outline (POINTS) is traced by hand for this photo. Near the outline, each pixel is kept or
dropped by how far it is from a smooth model of the studio background, so hair strands survive.
Shoulders fade into the dark at the sides and bottom, and a soft dark halo sits behind the head.

Usage: python scripts/make-cutout.py src/assets/portrait-hd.webp src/assets/portrait-cutout.webp [preview.png]
If you change the photo, re-trace POINTS (pixel coordinates of the head and shoulders).
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1:3]
preview = sys.argv[3] if len(sys.argv) > 3 else None
im = Image.open(src).convert('RGB')
W, H = im.size
a = np.asarray(im).astype(float)
POINTS = [(320,533),(300,467),(280,400),(287,353),(313,267),(360,200),(440,153),(533,133),(627,120),(693,133),(760,173),(813,227),(853,293),(880,360),(867,427),(827,480),(800,520),(816,547),(807,627),(773,667),(747,747),(727,853),(747,880),(787,893),(933,960),(1067,1027),(1122,1067),(1122,1402),(0,1402),(0,1067),(53,1027),(200,960),(347,907),(400,880),(413,827),(393,693),(360,667),(313,613),(309,547)]
poly = Image.new('L', im.size, 0)
ImageDraw.Draw(poly).polygon(POINTS, fill=255)
outer = np.asarray(poly.filter(ImageFilter.MaxFilter(51))) > 0
hairband = np.asarray(poly.filter(ImageFilter.MaxFilter(27))) > 0   # possible foreground
inner = np.asarray(poly.filter(ImageFilter.MinFilter(41))) > 0   # sure foreground

# Smooth background model: quadratic fit per channel on sure-background pixels
yy, xx = np.mgrid[0:H, 0:W]
xn, yn = xx / W, yy / H
feats = np.stack([np.ones_like(xn), xn, yn, xn*xn, yn*yn, xn*yn], -1)
bgmask = ~outer
sel = np.argwhere(bgmask)[::37]
A = feats[sel[:, 0], sel[:, 1]]
bg = np.zeros_like(a)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A, a[sel[:, 0], sel[:, 1], c], rcond=None)
    bg[..., c] = feats @ coef
diff = np.abs(a - bg).max(-1)
soft = np.clip((diff - 3) / 6, 0, 1)
s8 = Image.fromarray((soft * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7))
s8 = s8.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(13))  # close holes so the hair reads as one clean mass
s8 = s8.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))  # drop isolated specks
soft = np.asarray(s8.filter(ImageFilter.GaussianBlur(3.0))) / 255
alpha = np.where(inner, 1.0, np.where(hairband, soft, 0.0))
# Shirt meets the black background near the bottom corners with almost no contrast: trust the outline there
poly_soft = np.asarray(poly.filter(ImageFilter.GaussianBlur(3))) / 255
alpha = np.where(yy > 900, np.maximum(alpha * (poly_soft > 0.02), poly_soft), alpha)
# Shoulders dissolve into the dark at the sides and bottom, so the frame edge never shows
side = np.clip(np.minimum(xx, W - 1 - xx) / 300, 0, 1)
side = side * side * (3 - 2 * side)
shoulders = np.clip((yy - 860) / 340, 0, 1)
alpha = alpha * (1 - shoulders * (1 - side))
bottom = np.clip((H - 1 - yy) / 240, 0, 1)
alpha = alpha * (bottom * bottom * (3 - 2 * bottom))
# A soft dark halo around the head, like a studio rim shadow, so the hair edge reads as
# deliberate instead of cut out. Faded out below the neck so it never darkens the shoulders.
solid = Image.fromarray(((alpha > 0.5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
halo = np.asarray(solid.filter(ImageFilter.GaussianBlur(22))) / 255 * 0.9
halo *= np.clip((960 - yy) / 140, 0, 1)
out_alpha = alpha + halo * (1 - alpha)
shadow = np.array([10, 6, 7], dtype=float)
rgb = (a * alpha[..., None] + shadow * (halo * (1 - alpha))[..., None]) / np.maximum(out_alpha, 1e-4)[..., None]
rgba = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), out_alpha * 255]).astype(np.uint8), 'RGBA')
rgba.save(out, 'WEBP', quality=90, method=6)
if preview:
    for i, col in enumerate([(200, 50, 60), (245, 239, 227)]):
        bgimg = Image.new('RGB', im.size, col)
        bgimg.paste(rgba, (0, 0), rgba)
        bgimg.crop((230, 80, 930, 1000)).save(preview.replace('.png', f'{i}.png'))
