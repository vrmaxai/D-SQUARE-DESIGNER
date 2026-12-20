import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: D SQUARE DESIGNER, Rampura, Haripura, Surat)
   Verified Address: Shop 1, near India Petrol Pump, Pumping Station,
                     Rampura, Haripura, Surat, Gujarat 395003
   Verified Phones: +91 98252 52069, +91 98981 17069
   Rating: 5.0★ (3 Reviews) | Category: Men's Clothing Store (Rental & Selling)
   Gujarati Tagline from Board: "ભાડેથી મળશે" (Available on Rent!)
   Core Focus: 80% RENTAL (Wedding/Occasion outfits on rent) + 20% SELLING
   100% Verified Offerings from Official Signboard:
   1. Designer Suit (on rent & for sale)
   2. Sherwani (groom & wedding sherwanis on rent & for sale)
   3. Indo-Western (trendy reception/sangeet outfits on rent & for sale)
   4. Jodhpuri Suit (royal Jodhpuri sets on rent & for sale)
   5. Kurta (festive & wedding kurtas on rent & for sale)
   6. Pathani Suit (classic Pathani sets on rent & for sale)
   7. Children Wear (kids festive & wedding wear on rent & for sale)
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'D Square Designer team';
const SHOP_WORD = "designer men's & kids wedding wear rental and selling store";
const PRODUCT_WORD = 'a designer suit, sherwani, Indo-Western, Jodhpuri, kurta, Pathani or children wear on rent (or for purchase)';

// Verified Collection & Rental/Selling Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'sherwani|wedding sherwani|groom|dulha',                    w: 10, variants: [['Designer Sherwani on Rent', 5], ['Wedding Sherwani (Rent & Sale)', 4]] },
  { n: 'suit|suits|designer suit|blazer|tuxedo|3-piece',           w: 10, variants: [['Designer Suit on Rent', 5], ['Wedding & Reception Suit', 4]] },
  { n: 'indo western|indo-western|sangeet|reception',              w: 9,  variants: [['Indo-Western Outfit on Rent', 5], ['Designer Indo-Western Set', 4]] },
  { n: 'jodhpuri|jodhpuri suit|bandhgala|royal',                   w: 9,  variants: [['Royal Jodhpuri Suit on Rent', 5], ['Jodhpuri Suit (Rent & Buy)', 4]] },
  { n: 'kurta|pathani|festive|traditional|eid',                    w: 9,  variants: [['Kurta & Pathani Set on Rent', 5], ['Designer Pathani & Kurta', 4]] },
  { n: 'children|kids|kids wear|boy|boys|child',                   w: 8,  variants: [['Children Wear on Rent', 5], ['Kids Festive & Wedding Outfit', 4]] },
];

// Dedicated Local SEO Keywords covering Rampura, Haripura, Pumping Station, India Petrol Pump & Surat
const SEO_KEYWORDS = [
  'best sherwani on rent in Surat',
  'D Square Designer Rampura Surat',
  'designer suit on rent in Haripura Surat',
  'Indo Western on rent in Rampura Surat',
  'Jodhpuri suit on rent in Surat Gujarat',
  'kurta and pathani on rent in Surat',
  'children wear on rent in Haripura Surat',
  'mens wedding wear on rent in Surat 395003',
  'sherwani and suit shop near India Petrol Pump Surat',
  'best mens clothing rental in Rampura Surat',
  'groom wear rental store in Haripura Surat',
  'designer mens wear rent and sale in Surat',
  'wedding outfit rental near Pumping Station Rampura',
  'pathani suit on rent in Surat Gujarat',
  'top rated mens designer store in Surat',
  'affordable wedding wear on rent in Surat',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 80% Rental focused + 20% Selling
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Surat location: easy to spot at Shop 1 near India Petrol Pump / Pumping Station in Rampura, Haripura, Surat, Gujarat 395003',
    must: /surat|rampura|haripura|india petrol pump|pumping station|gujarat|395003|location|shop|store/i,
  },
  rental_service: {
    id: 'rental_service',
    text: 'easy, affordable rental service (available on rent / ભાડેથી મળશે): clean, well-maintained designer outfits on rent with hassle-free booking and return so you look royal without overspending',
    must: /rent|rental|on rent|hire|budget|clean|hygien|affordable|easy|booking|return/i,
  },
  sherwani: {
    id: 'sherwani',
    text: 'royal designer sherwanis on rent and sale: rich embroidery, neat fitting and grand wedding look for grooms and family',
    must: /sherwani|sherwanis|groom|wedding|royal|rent|fit/i,
  },
  designer_suit: {
    id: 'designer_suit',
    text: 'sharp designer suits on rent and sale: well-cut reception and party suits that give a crisp, confident fit',
    must: /suit|suits|designer suit|reception|party|fit|rent/i,
  },
  indo_western: {
    id: 'indo_western',
    text: 'trendy Indo-Western outfits on rent and sale: stylish modern cuts ideal for sangeet, cocktail and reception nights',
    must: /indo western|indo-western|sangeet|reception|stylish|trendy|rent/i,
  },
  jodhpuri: {
    id: 'jodhpuri',
    text: 'regal Jodhpuri suits on rent and sale: classic bandhgala-style elegance with sharp shoulder fitting for weddings and events',
    must: /jodhpuri|royal|bandhgala|wedding|fit|rent/i,
  },
  kurta_pathani: {
    id: 'kurta_pathani',
    text: 'stylish Kurta and Pathani sets on rent and sale: comfortable festive and wedding kurtas and sharp Pathani suits in rich shades',
    must: /kurta|pathani|festive|traditional|comfortable|rent/i,
  },
  children_wear: {
    id: 'children_wear',
    text: 'adorable children wear on rent and sale: smart designer wedding and festive outfits for kids with comfortable fitting',
    must: /children|kids|kid|boy|child|family|wedding|rent/i,
  },
  rent_and_buy: {
    id: 'rent_and_buy',
    text: 'both rental and selling options under one roof: super convenient because you can rent an outfit for one wedding or buy a fresh designer piece outright',
    must: /rent|rental|buy|purchase|sell|selling|both|option|options/i,
  },
  clean_fitting: {
    id: 'clean_fitting',
    text: 'fresh, clean outfits and spot-on fitting: every rented suit, sherwani or kurta feels neatly pressed, hygienic and tailored to fit right',
    must: /clean|fresh|hygien|pressed|fit|fitting|neat|maintain|condition/i,
  },
  staff_repeat: {
    id: 'staff_repeat',
    text: 'helpful staff and repeat-worthy Surat store: polite team helping pick the right wedding outfit quickly, glad to come back for future family events',
    must: /staff|team|helpful|polite|service|again|recommend|family|wedding/i,
  },
};

// Frontend d-square-designer-surat/app/page.js ke exact 13 synced chip labels
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall designer men’s & kids wedding wear rental and selling experience at D Square Designer in Rampura, Haripura, Surat',
    must: /rent|rental|sherwani|suit|indo western|indo-western|jodhpuri|kurta|pathani|children|kids|surat|rampura|haripura/i,
  },
  'On Rent (All Outfits)': {
    id: 'chip_on_rent',
    text: 'easy, affordable rental service for designer suits, sherwanis, Indo-Western, Jodhpuri, kurtas, Pathanis and children wear',
    must: /rent|rental|on rent|clean|fit|affordable|wedding/i,
    strictRule: 'Focus strongly on renting designer outfits (On Rent / rental convenience, clean condition, smart pricing, easy pickup/return).',
    personas: ['a wedding guest or groom in Surat who rented a clean, sharp designer outfit from D Square Designer at a very reasonable price'],
    buyerLines: ['You rented a designer outfit for a wedding function here.'],
    openers: ['start with renting a designer outfit from D Square Designer in Rampura Surat'],
    middleFlows: ['highlight the fresh clean condition, spot-on fitting and hassle-free rental process that saved buying an expensive one-time outfit'],
    seoKeywords: ['best mens clothing rental in Rampura Surat', 'groom wear rental store in Haripura Surat', 'D Square Designer Rampura Surat'],
  },
  'Designer Suits': {
    id: 'chip_suit',
    text: 'sharp designer suits available on rent and for sale for receptions and formal events',
    must: /suit|suits|designer suit|fit|reception|party/i,
    forbid: /pathani|children|kids wear/i,
    strictRule: 'Focus strictly on Designer Suits (on rent or for sale). Do NOT mention Pathani or children wear.',
    personas: ['a man in Surat who rented a sharp designer suit for a reception night and loved the clean fit and fresh look'],
    buyerLines: ['You rented a designer suit from D Square Designer here.'],
    openers: ['start with renting a designer suit at D Square Designer in Haripura Surat'],
    middleFlows: ['mention how crisp, neatly pressed and well-fitted the rented designer suit looked at the event'],
    seoKeywords: ['designer suit on rent in Haripura Surat', 'sherwani and suit shop near India Petrol Pump Surat', 'D Square Designer Rampura Surat'],
  },
  'Sherwani': {
    id: 'chip_sherwani',
    text: 'royal wedding sherwanis available on rent and for sale with rich embroidery and neat fit',
    must: /sherwani|sherwanis|groom|wedding|royal/i,
    forbid: /pathani|children|kids wear/i,
    strictRule: 'Focus strictly on Designer Sherwanis (on rent or for sale). Do NOT mention Pathani or children wear.',
    personas: ['a groom or family member in Surat who rented a royal sherwani from D Square Designer, proud of the look and great value'],
    buyerLines: ['You rented a wedding sherwani from D Square Designer here.'],
    openers: ['start with renting a wedding sherwani at D Square Designer in Rampura Surat'],
    middleFlows: ['highlight the rich embroidery, regal wedding look and spotless condition of the rented sherwani'],
    seoKeywords: ['best sherwani on rent in Surat', 'groom wear rental store in Haripura Surat', 'D Square Designer Rampura Surat'],
  },
  'Indo-Western': {
    id: 'chip_indo_western',
    text: 'trendy Indo-Western outfits on rent and for sale ideal for sangeet and reception nights',
    must: /indo western|indo-western|sangeet|reception|stylish|trendy/i,
    forbid: /pathani|children|kids wear/i,
    strictRule: 'Focus strictly on Indo-Western outfits (on rent or for sale). Do NOT mention Pathani or children wear.',
    personas: ['a young man in Surat who rented a stylish Indo-Western outfit for a sangeet / reception night and got tons of compliments'],
    buyerLines: ['You rented a trendy Indo-Western outfit here.'],
    openers: ['start with renting an Indo-Western outfit at D Square Designer in Surat'],
    middleFlows: ['highlight the modern sharp cut, comfortable fit and fresh wedding-ready style'],
    seoKeywords: ['Indo Western on rent in Rampura Surat', 'mens wedding wear on rent in Surat 395003', 'D Square Designer Rampura Surat'],
  },
  'Jodhpuri': {
    id: 'chip_jodhpuri',
    text: 'classic royal Jodhpuri suits on rent and for sale with sharp shoulder fitting',
    must: /jodhpuri|royal|bandhgala|fit|wedding/i,
    forbid: /pathani|children|kids wear/i,
    strictRule: 'Focus strictly on Jodhpuri suits (on rent or for sale). Do NOT mention Pathani or children wear.',
    personas: ['a wedding guest in Surat who rented a classic Jodhpuri suit and loved the regal fit and neat finish'],
    buyerLines: ['You rented a royal Jodhpuri suit from D Square Designer here.'],
    openers: ['start with renting a Jodhpuri suit at D Square Designer near India Petrol Pump Surat'],
    middleFlows: ['mention the royal collar look, crisp tailoring and clean ready-to-wear condition'],
    seoKeywords: ['Jodhpuri suit on rent in Surat Gujarat', 'D Square Designer Rampura Surat', 'best mens clothing rental in Rampura Surat'],
  },
  'Kurta': {
    id: 'chip_kurta',
    text: 'comfortable festive and wedding designer kurtas available on rent and for sale',
    must: /kurta|kurtas|festive|traditional|comfortable/i,
    forbid: /children|kids wear|jodhpuri/i,
    strictRule: 'Focus strictly on Designer Kurtas (on rent or for sale). Do NOT mention children wear or Jodhpuri.',
    personas: ['a customer in Haripura Surat who rented a smart festive kurta and loved the fabric feel and fresh colour'],
    buyerLines: ['You rented a festive designer kurta here.'],
    openers: ['start with getting a designer kurta on rent at D Square Designer in Surat'],
    middleFlows: ['mention the comfortable breathable fabric, nice shade and clean ready-to-wear finish'],
    seoKeywords: ['kurta and pathani on rent in Surat', 'D Square Designer Rampura Surat', 'affordable wedding wear on rent in Surat'],
  },
  'Pathani': {
    id: 'chip_pathani',
    text: 'classic sharp Pathani suits available on rent and for sale for weddings and festive occasions',
    must: /pathani|festive|traditional|sharp|fit/i,
    forbid: /children|kids wear|jodhpuri/i,
    strictRule: 'Focus strictly on Pathani suits (on rent or for sale). Do NOT mention children wear or Jodhpuri.',
    personas: ['a man in Surat who rented a crisp Pathani suit for a family celebration and loved the comfortable fit and smart look'],
    buyerLines: ['You rented a classic Pathani suit from D Square Designer here.'],
    openers: ['start with renting a Pathani suit at D Square Designer in Rampura Surat'],
    middleFlows: ['highlight the neat crisp fall, comfortable fabric and sharp festive look of the Pathani suit'],
    seoKeywords: ['pathani suit on rent in Surat Gujarat', 'kurta and pathani on rent in Surat', 'D Square Designer Rampura Surat'],
  },
  'Children Wear': {
    id: 'chip_children',
    text: 'adorable designer children wear on rent and for sale for family weddings and functions',
    must: /children|kids|kid|boy|child|wedding|festive/i,
    forbid: /pathani|jodhpuri|sherwani/i,
    strictRule: 'Focus strictly on Children Wear (on rent or for sale). Do NOT mention adult Pathani or Jodhpuri.',
    personas: ['a parent in Surat delighted to rent a smart, comfortable designer wedding outfit for their child at D Square Designer'],
    buyerLines: ['You rented designer children wear for a family wedding here.'],
    openers: ['start with renting children wear at D Square Designer in Haripura Surat'],
    middleFlows: ['mention how cute, clean and comfortable the kids outfit felt throughout the function'],
    seoKeywords: ['children wear on rent in Haripura Surat', 'D Square Designer Rampura Surat', 'affordable wedding wear on rent in Surat'],
  },
  'Rent & Buy Options': {
    id: 'chip_rent_buy',
    text: 'both rental and selling options available under one roof for flexible wedding shopping',
    must: /rent|rental|buy|purchase|sell|selling|both|option/i,
  },
  'Clean & Perfect Fit': {
    id: 'chip_clean_fit',
    text: 'clean, hygienic pressed outfits with spot-on fitting ready for wedding occasions',
    must: /clean|fresh|hygien|pressed|fit|fitting|neat|condition/i,
  },
  'Helpful Staff': {
    id: 'chip_staff',
    text: 'polite, helpful staff assisting with outfit selection and quick fitting',
    must: /staff|team|helpful|polite|service|guide|selection/i,
  },
  'Rampura Haripura Surat': {
    id: 'chip_location',
    text: 'easy-to-reach Shop 1 near India Petrol Pump, Pumping Station, Rampura, Haripura, Surat 395003',
    must: /surat|rampura|haripura|india petrol pump|pumping station|gujarat|395003|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'rental_service', 'sherwani', 'designer_suit', 'indo_western',
  'jodhpuri', 'kurta_pathani', 'children_wear', 'rent_and_buy',
  'clean_fitting', 'staff_repeat',
];

const RENTAL_PRIORITY_TOPICS = [
  'rental_service', 'sherwani', 'designer_suit', 'indo_western',
  'jodhpuri', 'kurta_pathani', 'children_wear', 'clean_fitting',
];

const SUPPORTING_TOPICS = [
  'location', 'rental_service', 'clean_fitting', 'staff_repeat',
];

const PERSONAS = [
  { id: 'surat_groom', cls: 'upper', text: 'a groom or family host in Surat who rented wedding sherwanis, Indo-Western and Jodhpuri outfits from D Square Designer, thrilled with the look and savings' },
  { id: 'rampura_local', cls: 'mass', text: 'a local resident from Rampura / Haripura Surat, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'party_renter', cls: 'middle', text: 'a man in Surat who rented a sharp designer suit or Pathani for a family function, pleased with the clean condition and easy booking' },
  { id: 'kids_parent', cls: 'middle', text: 'a parent who rented cute, comfortable designer children wear for a wedding alongside adult outfits, warm and appreciative tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense customer, few words, says only what mattered about clean rental outfits and good fit' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like rent, rental, sherwani, suit, Indo-Western, Jodhpuri, kurta, Pathani, children wear, fitting, clean',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with renting a sherwani, designer suit, Indo-Western, Jodhpuri, kurta, Pathani or children wear at D Square Designer in Surat',
  'start with visiting Shop 1 near India Petrol Pump in Rampura, Haripura, Surat',
  'start with how clean, fresh and smart-fitting the rented wedding outfit turned out',
  'start with how helpful it is that both rent and selling options are available under one roof',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention how clean, neatly pressed and well-fitted the rented sherwani, suit, Indo-Western or Jodhpuri outfit felt',
  'highlight the wide choice across adult kurta/Pathani sets and designer children wear available on rent and for sale',
  'describe how smooth and pocket-friendly the rental booking was compared to buying a heavy one-time outfit',
  'talk about the polite staff helping pick the right shade and fit near India Petrol Pump, Rampura, Haripura, Surat',
];

const ENDINGS = [
  'end with a small thanks to the D Square Designer team',
  'end by saying you would recommend D Square Designer to anyone in Surat looking for wedding outfits on rent',
  'end by saying your family will definitely visit again for the next function',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You rented a wedding sherwani and designer suit from D Square Designer here.',
  'You rented an Indo-Western and Jodhpuri outfit for a family wedding in Surat.',
  'You got a kurta, Pathani and children wear on rent for a celebration.',
  'You checked both their rental and selling collections near India Petrol Pump.',
];

const EXAMPLES = {
  ENGLISH: [
    'Loved the clean wedding sherwani on rent and sharp fit at D Square Designer in Surat.',
    'Rented a designer suit and Indo-Western outfit near India Petrol Pump Rampura, fresh condition and super reasonable.',
    'Visited D Square Designer in Haripura Rampura Surat to rent outfits for a family wedding and was really happy with the variety. They offer sherwanis, designer suits, Indo-Western, Jodhpuri, kurtas, Pathanis and even children wear both on rent and for sale. Every piece felt clean and neatly pressed, the fitting was spot on, and the staff helped us pick quickly.',
  ],
  HINGLISH: [
    'rampura surat me sherwani aur suit rent par lena kaafi aasan aur budget friendly raha.',
    'india petrol pump ke paas D Square Designer se Indo-Western aur Jodhpuri rent par liya tha, kapda ekdum clean tha aur fitting mast aayi.',
    'haripura rampura surat me shaadi ke liye D Square Designer gaye the aur yahan rent aur selling dono ke options dekh kar bahut achha laga. Sherwani, designer suit, Indo-Western, Jodhpuri, kurta, Pathani aur children wear sab rent par mil gaye. Sab outfits ekdum neat aur pressed the, staff helpful tha aur budget me royal look mil gaya.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + 80% Rental Weight + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the outfit rented/bought, cleanliness, fit and staff help.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience in Rampura Haripura Surat from picking the outfit to fit, hygiene and easy rental process.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering the wedding/event, exact outfit rented or bought, clean condition, fitting, staff help and recommendation in Surat.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  // 80% RENTAL focus · 20% Selling/Location/Repeat
  if (Math.random() < 0.8) {
    const pool = RENTAL_PRIORITY_TOPICS.filter((t) => !last.includes(t));
    return TOPICS[pick(pool.length ? pool : RENTAL_PRIORITY_TOPICS)];
  }
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'kapda', 'shaadi', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'd', 'square', 'designer', 'surat', 'rampura', 'haripura', 'gujarat',
  'india', 'petrol', 'pump', 'pumping', 'station', 'rent', 'rental', 'best', 'near', 'in', 'and', 'for', 'on',
]);

const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'D Square Designer').slice(0, 120);
  const category = String(body.category || "MEN'S & KIDS DESIGNER WEAR ON RENT & SALE IN SURAT").slice(0, 200);
  const description = String(
    body.description ||
      "5.0-star rated men's and children's designer wedding wear store at Shop 1, near India Petrol Pump, Pumping Station, Rampura, Haripura, Surat, Gujarat 395003, specializing in Designer Suits, Sherwanis, Indo-Western, Jodhpuri, Kurtas, Pathanis and Children Wear primarily on rent (ભાડેથી મળશે) as well as for sale."
  ).slice(0, 600);
  const city = String(body.city || 'Rampura, Haripura, Surat, Gujarat').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isStrictChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real shoppers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isStrictChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Surat / Gujarat shopper on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Rental/outfit/SEO words can stay in English. Never write a full English sentence. No Devanagari or Gujarati script.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT COLLECTION BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "D Square Designer" once naturally.` : '- Do not repeat the full store name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human shopper praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- BUSINESS ACCURACY: D Square Designer is primarily a RENTAL (and also selling) store for men's & kids' wedding/festive wear: Designer Suit, Sherwani, Indo-Western, Jodhpuri, Kurta, Pathani and Children Wear. NEVER mention women's sarees or lehengas.
- No fake facts: no other store names, no exact rupee rental/sale prices, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'D Square Designer'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F\u0A80-\u0AFF]/.test(review)) return { ok: false, error: 'Non-Latin script used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated item.' };
    if (/\b(saree|sarees|lehenga|lehengas|bridal makeup)\b/i.test(review)) {
      return { ok: false, error: "Mentioned women's wear at a men's & kids designer store." };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
