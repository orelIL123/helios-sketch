"""Import background-free product photos (one product at a time is fine).
Usage: python3 tools/import-cutouts.py /path/to/folder
Looks for product-N-front.png / product-N-back.png (N = 1..4) in the folder; each file found is
trimmed to its visible pixels, resized to max 900px and written to images/products/ (same name),
replacing the interim auto-cutout for that product only. Needs Pillow."""
import sys, os
from PIL import Image
src = sys.argv[1] if len(sys.argv) > 1 else '/workspace/helios-products-nobg'
dst = os.path.join(os.path.dirname(__file__), '..', 'images', 'products')
for n in range(1, 5):
    for side in ('front', 'back'):
        p = os.path.join(src, f'product-{n}-{side}.png')
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert('RGBA')
        bb = im.split()[3].getbbox()
        if bb: im = im.crop(bb)
        im.thumbnail((900, 900), Image.LANCZOS)
        im.save(os.path.join(dst, f'product-{n}-{side}.png'), optimize=True)
        print('imported', p, im.size)
