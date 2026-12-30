// ─────────────────────────────────────────────────────────────
// EDIT CLIENT DETAILS HERE — this is the single source of truth
// for the whole website (phone, packages, services, address).
// ─────────────────────────────────────────────────────────────

export const client = {
  name: 'S.M Engineering & Construction',
  shortName: 'SM Construction',
  alsoKnownAs: 'SM Construction & Real Estate',
  proprietor: 'R. Siva',
  qualification: 'DME',
  taglineTamil: 'கனவு இல்லம் மெய்ப்பட வேண்டும்!',
  taglineEnglish: 'May your dream home come true.',
  phones: ['98425 35297', '94445 04297'],
  phoneHref: '+919842535297',
  whatsapp: '919842535297',
  email: 'sivark2010@gmail.com',
  website: 'www.smengineeringtkm.com',
  // Transliterated from the Tamil address on the client banner.
  // Please confirm the exact spelling with the client before launch.
  address: 'Bharathiyar Street, Kothimangalam, Thirukazhukundram Bypass – 603 109',
  area: 'Thirukazhukundram',
  mapUrl: 'https://maps.app.goo.gl/PXJs6GivmrGF7NgF8?g_st=aw',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=S.M+Engineering+%26+Construction,+Bharathiyar+Street,+Kothimangalam,+Thirukazhukundram+Bypass+603109&t=&z=16&ie=UTF8&iwloc=&output=embed',
};

export const packages = [
  {
    id: 'basic',
    name: 'Basic',
    badge: 'Entry Level',
    originalPrice: 2099,
    saveLabel: 'Save ₹100',
    price: 1999,
    blurb: 'A budget-friendly package with no compromise on quality, covering all construction essentials with ISI-certified brands.',
    features: [
      'Any ISI-certified steel & cement brands',
      'M20 RCC design mix · 9.5 ft ceiling height · Upto 2 ft basement',
      "2'×2' floor tiles ₹45/sqft · Parking ₹35/sqft",
      'Basic Ready-made Teak main door · Aluminium 2-track windows',
      '2-coat ISI emulsion interior & exterior paint',
      'Any ISI switches & wires · PVC bathroom door',
    ],
    brands: ['TMT', 'ARUN', 'NEXIS', 'MAHA'],
  },
  {
    id: 'standard',
    name: 'Standard',
    badge: 'Best Value',
    originalPrice: 2499,
    saveLabel: 'Save ₹200',
    price: 2299,
    blurb: 'Our best-selling package with upgraded brands, Dr. Fixit waterproofing, UPVC windows, and a 1000L Sintex overhead tank included.',
    features: [
      'ARS Steel · Zuari / Chettinad cement · Upto 3 ft basement',
      'Dr. Fixit / Fosroc / Bostik waterproofing',
      "4'×2' floor tiles ₹50/sqft · Malaysian Teak main door",
      'UPVC 2-track sliding windows · Basic WPC bathroom door',
      'Asian Tractor Emulsion interior · Asian Ace exterior paint',
      'Anchor Roma switches · Orbit wires · 1000L Sintex tank · MS Railing',
    ],
    brands: ['ARS', 'Dr. Fixit', 'Anchor Roma', 'Orbit'],
  },
  {
    id: 'premium',
    name: 'Premium',
    badge: 'Most Popular',
    originalPrice: 2849,
    saveLabel: 'Save ₹200',
    price: 2649,
    popular: true,
    blurb: 'A premium package with 10 ft ceilings, granite staircases, Legrand switches, Finolex FRLS wires, and a 2000L Sintex tank with SS railing.',
    features: [
      'Isteel · Ramco / Dalmia cement · M20 RCC mix · Upto 4 ft basement',
      'Dr. Fixit / Fosroc waterproofing · 10 ft ceiling height',
      "5'×2'8\" tiles ₹90/sqft · Granite staircase ₹140/sqft",
      'First Quality Teak main door · UPVC 3-track + mesh windows',
      'Parryware fittings upto ₹30,000 · Legrand switches',
      'Finolex FRLS wires · Asian Premium Emulsion interior paint',
      '2000L Sintex tank · SS Railing · Soil testing included',
    ],
    brands: ['Isteel', 'Ramco', 'Parryware', 'Legrand'],
  },
  {
    id: 'luxury',
    name: 'Luxury',
    badge: 'Top Tier',
    originalPrice: 3199,
    saveLabel: 'Save ₹200',
    price: 2999,
    blurb: 'Our finest package — M25 RCC, 6×4 premium tiles, Jaquar fittings, Asian Royal Matt paint, Ultima Protek exterior, and SS glass balcony railing.',
    features: [
      'Tata Tiscon / JSW steel · UltraTech / Ramco cement · M25 RCC',
      'Dr. Fixit / Fosroc waterproofing · 10 ft ceiling · Upto 4.5 ft basement',
      "6'×4' tiles ₹150/sqft · Granite staircase ₹170/sqft",
      "First Quality Teak 3'5\"×8' door · UPVC 3-track + mesh 6'×4' windows",
      'Jaquar CP fittings upto ₹45,000 · GM switches · Finolex FRLSH wires',
      'Asian Royal Matt Emulsion interior · Ultima Protek exterior paint',
      '3000L Sintex tank · SS staircase & balcony glass railing',
      'Sunken flooring included at no extra cost',
    ],
    brands: ['Tata Tiscon', 'UltraTech', 'Jaquar', 'Asian Paints'],
  },
];

export const services = [
  {
    icon: '✎',
    title: 'Architectural Design',
    text: 'Plans drawn around how your family actually lives — light, air, storage and space used well, not wasted.',
  },
  {
    icon: '⌂',
    title: 'Construction',
    text: 'Residential and commercial buildings, contracted and built by one responsible team from foundation to finish.',
  },
  {
    icon: '⟳',
    title: 'Renovation',
    text: 'Old house, new life. We repair, extend and refresh existing buildings without losing their soul.',
  },
  {
    icon: '☸',
    title: 'Vasthu Planning',
    text: 'Homes planned the Vasthu way, according to your wishes — as our banner promises, in Tamil and in practice.',
  },
  {
    icon: '⬢',
    title: 'Building Promoting',
    text: 'From plot to project: guidance on developing, promoting and presenting your building the right way.',
  },
  {
    icon: '❖',
    title: 'Building Designing',
    text: 'Elevations and interiors that look warm and human — colours, textures and details chosen with you, not for you.',
  },
];

export const processSteps = [
  {
    title: 'Meet & listen',
    text: 'Call or visit us in Thirukazhukundram. Tell us about your plot, your family and the home in your head.',
  },
  {
    title: 'Design & Vasthu',
    text: 'We draw the plan and elevation around Vasthu principles and your daily life, and revise it with you.',
  },
  {
    title: 'Clear estimate',
    text: 'Pick a package per square foot. You see the number before we lift a single brick — no surprises later.',
  },
  {
    title: 'Construction',
    text: 'One team builds it, stage by stage, and keeps you updated as your walls rise.',
  },
  {
    title: 'Handover',
    text: 'We walk through the finished home together, hand over the keys, and stay a phone call away.',
  },
];

export const trustPoints = [
  {
    title: 'Vasthu-first planning',
    text: 'Every plan starts with Vasthu and your wishes — the promise on our banner, kept on every site.',
  },
  {
    title: 'Transparent ₹/sq.ft packages',
    text: 'Four clear packages from ₹1,999/sq.ft. You know your rate before construction begins.',
  },
  {
    title: 'One point of responsibility',
    text: 'Design, Vasthu, contracting and finishing under one roof — R. Siva, DME, personally accountable.',
  },
  {
    title: 'Residential & commercial',
    text: 'Homes, shops and commercial buildings — all types, as the banner says.',
  },
];
