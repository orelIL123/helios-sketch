/* =========================================================
   HELIOS SKETCH CONFIG — the only file you need to edit
   Sketch built for a pitch. Real content comes from helios-israel.com;
   anything marked PLACEHOLDER is invented and must be replaced / confirmed.
   ========================================================= */
window.SITE = {
  name: 'HELIOS',
  fullName: 'HOUSE OF HELIOS',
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

  // ---- THE 4 PRODUCTS ----
  // To swap photos: replace the files in images/products/ keeping the names
  //   product-1-front.jpg  product-1-back.jpg  ...  product-4-front.jpg  product-4-back.jpg
  // (4:5 portrait works best, ~1000x1250). Names/colours below: PLACEHOLDER descriptive names
  // (the real product names weren't provided). price: null = not provided -> shows "מחיר יעודכן".
  products: [
    { id: 1, name: "ג׳קט בומבר במשבצות", color: 'בורדו · חום',  note: 'רוכסן קדמי, גומי בשולי הג׳קט',
      front: 'images/products/product-1-front.jpg', back: 'images/products/product-1-back.jpg', price: null },
    { id: 2, name: "טרנץ׳ קצר דאבל־ברסט", color: 'בז׳ · שמנת',   note: 'בטנת משבצות וכתפיות',
      front: 'images/products/product-2-front.jpg', back: 'images/products/product-2-back.jpg', price: null },
    { id: 3, name: 'מכנסיים מחויטים עם קפלים', color: 'חום כהה', note: 'סוגר מתכת וגומי בגב המותן',
      front: 'images/products/product-3-front.jpg', back: 'images/products/product-3-back.jpg', price: null },
    { id: 4, name: "ג׳קט כפתורים עם צווארון עור", color: 'ירוק זית', note: 'כיסים עם רוכסן, צווארון חום',
      front: 'images/products/product-4-front.jpg', back: 'images/products/product-4-back.jpg', price: null },
  ],
};
