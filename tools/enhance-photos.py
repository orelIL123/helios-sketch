"""Turns raw store phone photos (images/products-original) into the consistent,
cleaned-up images the site uses (images/products).
Per photo: a consistent crop around the garment (cx, cy = garment centre, h = garment height,
all as fractions of the photo), gentle levels + warm tone, and a soft fade to an off-white
backdrop at the edges so racks/walls in the background recede.
Usage: python3 tools/enhance-photos.py   (needs Pillow + numpy)
For new photos with different framing, adjust the CROPS table (or add an entry)."""
from PIL import Image, ImageEnhance, ImageOps
import numpy as np, os
SRC, DST = 'images/products-original', 'images/products'
BG = np.array([239, 234, 227], dtype=np.float32)   # warm off-white backdrop
OUT = (1000, 1250)                                  # 4:5
CROPS = {  # (cx, cy, h)
 '1-front': (.46,.47,.70), '1-back': (.48,.51,.73),
 '2-front': (.50,.49,.70), '2-back': (.47,.48,.66),
 '3-front': (.48,.48,.84), '3-back': (.48,.46,.86),
 '4-front': (.46,.44,.72), '4-back': (.49,.43,.64),
}
os.makedirs(DST, exist_ok=True)
for key, (cx, cy, h) in CROPS.items():
    n, side = key.split('-')
    im = Image.open(f'{SRC}/product-{n}-{side}.jpg').convert('RGB')
    W, H = im.size
    bh = min(H, h * H / 0.74); bw = bh * 0.8
    if bw > W: bw = W; bh = bw / 0.8
    x0 = min(max(cx * W - bw / 2, 0), W - bw); y0 = min(max(cy * H - bh / 2, 0), H - bh)
    im = im.crop((int(x0), int(y0), int(x0 + bw), int(y0 + bh))).resize(OUT, Image.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=0.4)
    im = ImageEnhance.Brightness(im).enhance(1.05)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.05)
    a = np.asarray(im).astype(np.float32)
    yy, xx = np.mgrid[0:OUT[1], 0:OUT[0]].astype(np.float32)
    dx = np.abs(xx / OUT[0] - .5) / .5; dy = np.abs(yy / OUT[1] - .5) / .5
    d = np.sqrt((dx / 0.97) ** 2 + (dy / 1.05) ** 2)          # elliptical distance
    t = np.clip((d - 0.74) / (1.12 - 0.74), 0, 1); t = t * t * (3 - 2 * t)  # smoothstep
    a = a * (1 - t[..., None]) + BG * t[..., None]
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{DST}/product-{n}-{side}.jpg', quality=88, optimize=True)
    print('ok', key)
