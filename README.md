# helios-sketch

סקיצת עיצוב (פיץ׳) לאתר של HELIOS — אופנת גברים. אתר סטטי, בלי build ובלי תלויות: `index.html` + `styles.css` + `app.js` + `config.js`.

## Swap the 4 product photos
Put the files in `images/products/` with these exact names (4:5 portrait, ~1000×1250 px works best):

```
product-1-front.jpg  product-1-back.jpg
product-2-front.jpg  product-2-back.jpg
product-3-front.jpg  product-3-back.jpg
product-4-front.jpg  product-4-back.jpg
```

Names, colours and prices are in **one file: `config.js`** (`products` array). `price: null` shows "מחיר יעודכן".

The current photos are the raw store shots in `images/products-original/`, processed by `python3 tools/enhance-photos.py`
(consistent crop, light levels/warmth, soft fade of the background to off-white). Drop new raw shots into `products-original/`,
adjust the crop table in the script if needed and re-run it — or just replace the finished files in `images/products/`.

## Content sources
Real, from helios-israel.com: logo, story copy, category names, contact details, hours, shipping, the video reel, the product photos (from Orel).
Placeholder / invented (marked in `config.js`): product names + colours, "מחיר יעודכן", hero headline wording, section labels.

## Run locally
`python3 -m http.server` and open http://localhost:8000
