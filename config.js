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
  hours: "א׳–ה׳ 10:00–19:00",
  shipping: 'שליח עד הבית — 45 ₪ · אספקה עד 7 ימי עסקים',
  categories: [
    { name: 'חולצות',   en: 'Shirts',  url: 'https://helios-israel.com/product-category/shirts/' },
    { name: 'מכנסיים',  en: 'Pants',   url: 'https://helios-israel.com/product-category/pants/' },
    { name: 'חליפות',   en: 'Suits',   url: 'https://helios-israel.com/product-category/suits/' },
    { name: "ג׳קטים",   en: 'Jackets', url: 'https://helios-israel.com/category/uncategorized/' },
  ],

  // ---- RAIL ----
  rail: {
    hanger: true,          // draw a copper hook above each piece (turn off if the photos already include a hanger)
    finish: 'copper',      // rail bar colour: 'copper' | 'black' | 'silver'
  },

  // ---- THE 4 PRODUCTS ----
  // Each product is swapped on its own: drop a transparent PNG over images/products/product-N-front.png /
  // product-N-back.png (or run: python3 tools/import-cutouts.py <folder>). Any framing works — the site
  // measures the visible pixels and centres/hangs the piece automatically.
  // If a PNG is missing or fails to load, the site falls back to the original photo in
  // images/products-photo/product-N-front.jpg (same name, .jpg).
  // cutout: 'final' = background-free photo from the client · 'interim' = automatic cut-out made from the store photo.
  // names/colours: PLACEHOLDER descriptive names · price: null = not provided -> "מחיר יעודכן"
  products: [
    { id: 1, name: "ג׳קט בומבר במשבצות", color: 'בורדו · חום',  note: 'רוכסן קדמי, גומי בשולי הג׳קט', cutout: 'final', price: null },
    { id: 2, name: "טרנץ׳ קצר דאבל־ברסט", color: 'בז׳ · שמנת',   note: 'בטנת משבצות וכתפיות',          cutout: 'final', price: null },
    { id: 3, name: 'מכנסיים מחויטים עם קפלים', color: 'חום כהה', note: 'סוגר מתכת וגומי בגב המותן',    cutout: 'final', price: null },
    { id: 4, name: "ג׳קט כפתורים עם צווארון עור", color: 'ירוק זית', note: 'כיסים עם רוכסן, צווארון חום', cutout: 'final',   price: null },
  ],
};
// image paths follow the naming convention (override per product with front:/back: if needed)
window.SITE.products.forEach(function (p) {
  p.front = p.front || 'images/products/product-' + p.id + '-front.png';
  p.back  = p.back  || 'images/products/product-' + p.id + '-back.png';
  p.frontPhoto = 'images/products-photo/product-' + p.id + '-front.jpg';
  p.backPhoto  = 'images/products-photo/product-' + p.id + '-back.jpg';
});
