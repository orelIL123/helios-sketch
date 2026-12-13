/* =========================================================
   HELIOS SKETCH CONFIG — the only file you need to edit
   Real content comes from helios-israel.com; anything marked PLACEHOLDER is invented.
   ========================================================= */
window.SITE = {
  name: 'HELIOS',
  // ---- REAL (from helios-israel.com) ----
  phone: '050-906-3663',
  whatsapp: '972509063663',
  email: 'Helioss.israel@gmail.com',
  instagram: 'helioss_israel',
  hours: "Sun–Thu 10:00–19:00",
  shipping: 'Home delivery 45 ₪ · Delivery within 7 business days',
  categories: [
    { name: 'Shirts',  url: 'https://helios-israel.com/product-category/shirts/' },
    { name: 'Pants',   url: 'https://helios-israel.com/product-category/pants/' },
    { name: 'Suits',   url: 'https://helios-israel.com/product-category/suits/' },
    { name: 'Jackets', url: 'https://helios-israel.com/category/uncategorized/' },
  ],

  // ---- RAIL ----
  rail: {
    hanger: true,          // draw a copper hook above each piece (turn off if the photos already include a hanger)
    finish: 'silver',      // rail bar colour: 'silver' | 'steel' | 'black' | 'copper'
  },

  // ---- THE 4 PRODUCTS ----
  // Each product is swapped on its own: drop a transparent PNG over images/products/product-N-front.png /
  // product-N-back.png (or run: python3 tools/import-cutouts.py <folder>). Any framing works — the site
  // measures the visible pixels and centres/hangs the piece automatically.
  // If a PNG is missing or fails to load, the site falls back to the original photo in
  // images/products-photo/product-N-front.jpg (same name, .jpg).
  // cutout: 'final' = background-free photo from the client · 'interim' = automatic cut-out made from the store photo.
  // names/colours: PLACEHOLDER descriptive names (English) · price: null = not provided -> "Price coming soon"
  products: [
    { id: 1, name: 'Checked Zip Bomber Jacket', color: 'Burgundy · Brown', note: 'Front zip, elastic hem', cutout: 'final', price: null },
    { id: 2, name: 'Cropped Double-Breasted Trench', color: 'Beige · Cream', note: 'Checked lining, shoulder epaulettes',          cutout: 'final', price: null },
    { id: 3, name: 'Tailored Pleated Trousers', color: 'Dark Brown', note: 'Metal clasp, elasticated back waist',    cutout: 'final', price: null },
    { id: 4, name: 'Snap Jacket with Leather Collar', color: 'Olive Green', note: 'Zip pockets, brown collar', cutout: 'final',   price: null },
  ],
};
// image paths follow the naming convention (override per product with front:/back: if needed)
window.SITE.products.forEach(function (p) {
  p.front = p.front || 'images/products/product-' + p.id + '-front.png';
  p.back  = p.back  || 'images/products/product-' + p.id + '-back.png';
  p.frontPhoto = 'images/products-photo/product-' + p.id + '-front.jpg';
  p.backPhoto  = 'images/products-photo/product-' + p.id + '-back.jpg';
});
