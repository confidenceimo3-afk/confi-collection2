// data/compile.js - Compiles all 7 categories into js/products-data.js
const fs = require('fs');
const path = require('path');

const womens = require('./womens.js');
const mens = require('./mens.js');
const shoes = require('./shoes.js');
const bags = require('./bags.js');
const jewellery = require('./jewellery.js');
const accessories = require('./accessories.js');
const beauty = require('./beauty.js');

// High-resolution curated Unsplash fashion photography pools
const PHOTO_POOLS = {
  // Women
  w_dress: [
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=80'
  ],
  w_blouse: [
    'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=80'
  ],
  w_tshirt: [
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80'
  ],
  w_jeans: [
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80'
  ],
  w_trousers: [
    'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=900&q=80'
  ],
  w_skirt: [
    'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1577900232427-18219b9166a0?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=900&q=80'
  ],
  w_jacket: [
    'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=900&q=80'
  ],
  w_hoodie: [
    'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1578768079052-aa76e520036c?auto=format&fit=crop&w=900&q=80'
  ],
  w_sweater: [
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=900&q=80'
  ],
  w_active: [
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=80'
  ],
  w_underwear: [
    'https://images.unsplash.com/photo-1574634534894-89d7576c8259?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=900&q=80'
  ],
  w_nightwear: [
    'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80'
  ],
  w_traditional: [
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80'
  ],
  w_formal: [
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80'
  ],
  w_casual: [
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=900&q=80'
  ],

  // Men
  m_shirt: [
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80'
  ],
  m_tshirt: [
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80'
  ],
  m_polo: [
    'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1625910513413-5a03e689db3a?auto=format&fit=crop&w=900&q=80'
  ],
  m_jeans: [
    'https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80'
  ],
  m_trousers: [
    'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80'
  ],
  m_shorts: [
    'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80'
  ],
  m_suit: [
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=900&q=80'
  ],
  m_jacket: [
    'https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80'
  ],
  m_hoodie: [
    'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1578768079052-aa76e520036c?auto=format&fit=crop&w=900&q=80'
  ],
  m_sweater: [
    'https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80'
  ],
  m_traditional: [
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80'
  ],
  m_sport: [
    'https://images.unsplash.com/photo-1483721074573-586540da5703?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80'
  ],
  m_casual: [
    'https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80'
  ],

  // Shoes & Footwear
  f_sneakers: [
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=900&q=80'
  ],
  f_running: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80'
  ],
  f_formal: [
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=900&q=80'
  ],
  f_boots: [
    'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=80'
  ],
  f_sandals: [
    'https://images.unsplash.com/photo-1562273138-f46be4ebdf33?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=80'
  ],
  f_heels: [
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?auto=format&fit=crop&w=900&q=80'
  ],
  f_flats: [
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=900&q=80'
  ],
  f_loafers: [
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1582897022204-515ce981cce6?auto=format&fit=crop&w=900&q=80'
  ],

  // Bags & Luggage
  b_handbag: [
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80'
  ],
  b_backpack: [
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80'
  ],
  b_crossbody: [
    'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=900&q=80'
  ],
  b_tote: [
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80'
  ],
  b_travel: [
    'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1581553680321-4fffae59fccd?auto=format&fit=crop&w=900&q=80'
  ],
  b_wallet: [
    'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=900&q=80'
  ],
  b_clutch: [
    'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80'
  ],

  // Watches & Jewellery
  w_watch: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80'
  ],
  w_smartwatch: [
    'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80'
  ],
  j_necklace: [
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1611591475816-031eb5c83bc9?auto=format&fit=crop&w=900&q=80'
  ],
  j_bracelet: [
    'https://images.unsplash.com/photo-1611591475816-031eb5c83bc9?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=900&q=80'
  ],
  j_ring: [
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=900&q=80'
  ],
  j_earrings: [
    'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80'
  ],

  // Accessories
  a_sunglasses: [
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80'
  ],
  a_belt: [
    'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'
  ],
  a_hat: [
    'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=900&q=80'
  ],
  a_scarf: [
    'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=900&q=80'
  ],
  a_tie: [
    'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=80'
  ],

  // Beauty
  b_skincare: [
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80'
  ],
  b_makeup: [
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80'
  ],
  b_perfume: [
    'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80'
  ],
  b_tools: [
    'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=900&q=80'
  ]
};

// Luxury Color Palettes
const COLOR_PALETTES = [
  [{ name: 'Noir Ébène', hex: '#141414' }, { name: 'Crème Soie', hex: '#FAF7F2' }, { name: 'Or Champagne', hex: '#C5A880' }],
  [{ name: 'Bleu Minuit', hex: '#1B263B' }, { name: 'Gris Perle', hex: '#E0E1DD' }, { name: 'Bordeaux Royale', hex: '#4A1521' }],
  [{ name: 'Camel Désert', hex: '#C19A6B' }, { name: 'Ivoire Impérial', hex: '#FFFFF0' }, { name: 'Noir Intense', hex: '#111111' }],
  [{ name: 'Vert Émeraude', hex: '#1B4332' }, { name: 'Or Raffiné', hex: '#A6895E' }, { name: 'Blanc Neige', hex: '#FFFFFF' }],
  [{ name: 'Terracotta', hex: '#A45D43' }, { name: 'Beige Sable', hex: '#E8D8C8' }, { name: 'Chocolat Noir', hex: '#3B2F2F' }],
  [{ name: 'Rose Poudré', hex: '#E6C2C2' }, { name: 'Argent Lunaire', hex: '#DCDCDC' }, { name: 'Anthracite', hex: '#2C3539' }]
];

// Curated Review Templates
const REVIEWS_POOL = [
  { author: 'Geneviève L.', rating: 5, date: '18 Nov 2024', comment: 'Spectacular Parisian tailoring. The drape and textile finish exceed any luxury house expectations.', verified: true },
  { author: 'Alexander M.', rating: 5, date: '04 Nov 2024', comment: 'Delivered in pristine luxury presentation box within 36 hours. Impeccable attention to detail.', verified: true },
  { author: 'Amina K.', rating: 5, date: '29 Oct 2024', comment: 'Truly exceptional quality. The craftsmanship and fit are unmatched. Will certainly order again.', verified: true },
  { author: 'François D.', rating: 4, date: '15 Oct 2024', comment: 'Refined silhouette and very comfortable. Sizing is true to Parisian standard measurements.', verified: true },
  { author: 'Chukwuma O.', rating: 5, date: '02 Oct 2024', comment: 'Magnificent item! Wore it to a high-society gala and received endless compliments.', verified: true },
  { author: 'Hélène V.', rating: 5, date: '21 Sep 2024', comment: 'An absolute masterpiece of craftsmanship. Maison Confi Paris never fails to impress.', verified: true }
];

const allProductsRaw = [
  ...womens,
  ...mens,
  ...shoes,
  ...bags,
  ...jewellery,
  ...accessories,
  ...beauty
];

console.log(`Total raw items: ${allProductsRaw.length}`);

const enrichedProducts = allProductsRaw.map((p, index) => {
  // Determine images
  const pool = PHOTO_POOLS[p.imgKey] || PHOTO_POOLS.w_dress;
  const primaryImg = pool[index % pool.length];
  const secondImg = pool[(index + 1) % pool.length];
  const thirdImg = pool[(index + 2) % pool.length];
  const fourthImg = pool[(index + 3) % pool.length] || primaryImg;

  const images = [primaryImg, secondImg, thirdImg, fourthImg];

  // Determine sizes based on sizeType or category
  let sizes = ['S', 'M', 'L', 'XL'];
  if (p.sizeType === 'shoes' || p.category.includes('Shoes')) {
    sizes = ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'];
  } else if (p.sizeType === 'onesize' || p.category.includes('Bags') || p.category.includes('Luggage')) {
    sizes = ['One Size'];
  } else if (p.category.includes('Watches')) {
    sizes = ['40mm Case', '42mm Case'];
  } else if (p.category.includes('Jewellery')) {
    sizes = p.subcategory.includes('Rings') ? ['US 6', 'US 7', 'US 8', 'US 9'] : ['Standard Adjustable'];
  } else if (p.category.includes('Beauty')) {
    sizes = ['50ml Extrait', '100ml Flacon'];
  } else if (p.subcategory.includes('Trousers') || p.subcategory.includes('Jeans')) {
    sizes = ['30W / 32L', '32W / 32L', '34W / 34L', '36W / 34L'];
  } else if (p.subcategory.includes('Suits')) {
    sizes = ['38R', '40R', '42R', '44R'];
  }

  // Colors
  const colors = COLOR_PALETTES[index % COLOR_PALETTES.length];

  // Reviews
  const revStart = index % 3;
  const productReviews = [
    REVIEWS_POOL[revStart],
    REVIEWS_POOL[(revStart + 1) % REVIEWS_POOL.length],
    REVIEWS_POOL[(revStart + 2) % REVIEWS_POOL.length]
  ];

  return {
    id: p.id,
    name: p.name,
    brand: p.brand || 'Maison Confi Paris',
    category: p.category,
    subcategory: p.subcategory,
    price: p.price,
    previousPrice: p.previousPrice || Math.round(p.price * 1.25),
    discount: p.discount || Math.round((1 - p.price / (p.previousPrice || Math.round(p.price * 1.25))) * 100),
    isNew: !!p.isNew,
    isBestSeller: !!p.isBestSeller,
    isTrending: !!p.isTrending,
    isSale: !!p.isSale,
    stock: p.stock || (8 + (index % 18)),
    inStock: (p.stock || 10) > 0,
    rating: p.rating || (4.6 + (index % 5) * 0.1),
    reviewsCount: p.reviewsCount || (18 + (index * 7) % 85),
    reviews: productReviews,
    images: images,
    primaryImage: images[0],
    secondaryImage: images[1],
    colors: colors,
    sizes: sizes,
    description: p.description,
    specifications: p.specifications || [
      'Artisanal finishing in Parisian workshops',
      'Certified authentic luxury material composition',
      'Signed Maison Confi Paris authenticity seal'
    ],
    material: p.material || 'Premium Haute Couture Composite',
    care: p.care || 'Specialist dry clean only. Store in Confi Paris dust bag.',
    shippingInfo: p.shippingInfo || 'Complimentary express insured delivery (1-3 business days)',
    fitInfo: p.fitInfo || 'True to Parisian haute couture sizing.',
    modelInfo: p.modelInfo || 'Model is 180cm wearing Medium',
    sizeGuide: p.sizeGuide || 'Standard European & International Sizing Matrix',
    deliveryDays: '1-3 business days',
    returnPolicy: 'Complimentary 30-day return policy and concierge exchanges.'
  };
});

console.log(`Enriched ${enrichedProducts.length} products.`);

// Ensure js directory exists
if (!fs.existsSync(path.join(__dirname, '..', 'js'))) {
  fs.mkdirSync(path.join(__dirname, '..', 'js'));
}

const outputPath = path.join(__dirname, '..', 'js', 'products-data.js');
const fileContent = `/**
 * CONFI COLLECTION PARIS - Official Product Catalog Database
 * Total Unique Products: ${enrichedProducts.length}
 * Generated automatically from audited category datasets.
 */

window.CONFI_PRODUCTS = ${JSON.stringify(enrichedProducts, null, 2)};
if (typeof module !== 'undefined' && module.exports) {
  module.exports = window.CONFI_PRODUCTS;
}
`;

fs.writeFileSync(outputPath, fileContent, 'utf8');
console.log(`Saved product database to ${outputPath} (${(fileContent.length / 1024).toFixed(1)} KB)`);
