# helios-sketch

Pitch sketch for HOUSE OF HELIOS (men's fashion). Static site, no build: `index.html` · `styles.css` · `config.js` · `rail.js` · `app.js`.

## The rail
`rail.js` is a vanilla-JS port of the curved 3D clothing rail (Rail3D) from the Daily Reminder site: CSS-3D ring, spring physics,
drag/fling with garments swinging on their hooks, a seamless SVG rail traced from 3D probes (copper finish), tap to centre → tap to turn
(front/back) → tap again to open the product sheet. Hook, finish: `SITE.rail` in `config.js`.

## Swap product photos (one product at a time is fine)
Drop transparent PNGs over `images/products/product-N-front.png` / `product-N-back.png`, or run
`python3 tools/import-cutouts.py <folder>` (trims + resizes). Any framing works: the site measures the visible pixels and hangs/centres
each piece automatically. If a PNG is missing the site falls back to `images/products-photo/product-N-*.jpg` (original store photos).
Names, colours, prices: `products` in `config.js` (`price: null` → "מחיר יעודכן").

## Content
Real (helios-israel.com): logo, story copy, categories, contact, hours, shipping, the video reel. Product photos: from Orel
(products 1–3 are AI-generated catalog versions based on the real store photos; product 4 is the client's own cut-out).
Placeholder: product names/colours, prices, hero headline wording, section labels.

Run locally: `python3 -m http.server` → http://localhost:8000
