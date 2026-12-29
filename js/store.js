/* HUSHÉ Product Catalog, Fragrance Families & Cart State */
window.HUSHE = window.HUSHE || {};

window.HUSHE.PRODUCTS = {
  'noir-sculpt': {
    id: 'noir-sculpt',
    name: 'HUSHÉ Noir Sculpt',
    category: 'Oriental · Eau de Parfum',
    family: 'Oriental',
    price: 210,
    volume: '100 ML / 3.4 FL.OZ.',
    notes: 'Curated signature blend',
    image: 'assets/images/hushe-luxe-black-gold.png',
    desc: 'Sculpted obsidian glass embraced by molten gold. Bold, magnetic, and unmistakably nocturnal.'
  },
  'amber-crystal': {
    id: 'amber-crystal',
    name: 'HUSHÉ Amber Crystal',
    category: 'Woody · Eau de Parfum',
    family: 'Woody',
    price: 195,
    volume: '100 ML / 3.4 FL.OZ.',
    notes: 'Curated signature blend',
    image: 'assets/images/hushe-amber-crystal.png',
    desc: 'Faceted cognac crystal radiating golden warmth. Rich, enveloping, and effortlessly refined.'
  },
  'rose-crystal': {
    id: 'rose-crystal',
    name: 'HUSHÉ Rose Crystal',
    category: 'Floral · Eau de Parfum',
    family: 'Floral',
    price: 190,
    volume: '100 ML / 3.4 FL.OZ.',
    notes: 'Curated signature blend',
    image: 'assets/images/hushe-rose-crystal.png',
    desc: 'Luminous rose-quartz crystal crowned with a sculpted blossom. Delicate, radiant, and quietly captivating.'
  },
  'sovereign-gold': {
    id: 'sovereign-gold',
    name: 'HUSHÉ Sovereign Gold',
    category: 'Fresh · Eau de Parfum',
    family: 'Fresh',
    price: 205,
    volume: '100 ML / 3.4 FL.OZ.',
    notes: 'Curated signature blend',
    image: 'assets/images/hushe-luxury-gold.png',
    desc: 'Architectural smoked glass with brushed gold precision. Crisp, commanding, and timelessly modern.'
  }
};

window.HUSHE.FAMILIES = {
  woody: {
    tag: 'Woody · Signature Pairing',
    productId: 'amber-crystal',
    notes: 'Curated signature blend · 100 ML Eau de Parfum'
  },
  floral: {
    tag: 'Floral · Signature Pairing',
    productId: 'rose-crystal',
    notes: 'Curated signature blend · 100 ML Eau de Parfum'
  },
  fresh: {
    tag: 'Fresh · Signature Pairing',
    productId: 'sovereign-gold',
    notes: 'Curated signature blend · 100 ML Eau de Parfum'
  },
  oriental: {
    tag: 'Oriental · Signature Pairing',
    productId: 'noir-sculpt',
    notes: 'Curated signature blend · 100 ML Eau de Parfum'
  }
};

window.HUSHE.INGREDIENTS = {
  'noir-sculpt': [
    { name: 'Black Cardamom', desc: 'Warm spiced nocturnal lift' },
    { name: 'Smoked Oud', desc: 'Bold resinous heart' },
    { name: 'Dark Labdanum', desc: 'Deep leather-wrapped shadow' },
    { name: 'Madagascar Vanilla', desc: 'Velvet lingering base' }
  ],
  'amber-crystal': [
    { name: 'Red Saffron', desc: 'Sunlit golden spice' },
    { name: 'Atlas Cedarwood', desc: 'Architectural dry warmth' },
    { name: 'Honeyed Benzoin', desc: 'Molten glowing resin' },
    { name: 'Mysore Sandalwood', desc: 'Creamy enveloping finish' }
  ],
  'rose-crystal': [
    { name: 'Pink Peppercorn', desc: 'Airy sparkling opening' },
    { name: 'Damask Rose', desc: 'Luminous petal core' },
    { name: 'White Peony', desc: 'Silky botanical softness' },
    { name: 'Cashmere Musk', desc: 'Intimate skin-close trail' }
  ],
  'sovereign-gold': [
    { name: 'Calabrian Bergamot', desc: 'Crisp sunlit citrus' },
    { name: 'Bitter Neroli', desc: 'Radiant sculpted blossom' },
    { name: 'Haitian Vetiver', desc: 'Refined emerald earth' },
    { name: 'Oakmoss Accord', desc: 'Timeless mineral polish' }
  ]
};

window.HUSHE.INFO = {
  contact: {
    title: 'Contact HUSHÉ',
    html: '<p>For private clienteling, press inquiries, or boutique appointments, reach our concierge team.</p><p><strong>Concierge:</strong> concierge@hushefragrances.com<br><strong>Hours:</strong> Monday – Saturday, 10:00 – 19:00</p>'
  },
  privacy: {
    title: 'Privacy Policy',
    html: '<p>HUSHÉ Fragrances respects your privacy. Personal information collected during boutique inquiries or bag curation is used solely to deliver a seamless luxury client experience and is never sold to third parties.</p>'
  },
  terms: {
    title: 'Terms & Conditions',
    html: '<p>All HUSHÉ Eau de Parfum flacons, typography, and visual assets are the intellectual property of HUSHÉ Fragrances. Product availability and pricing are subject to boutique updates.</p>'
  }
};
