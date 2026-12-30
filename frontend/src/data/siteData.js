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
    id: 'standard',
    name: 'Standard',
    price: 1799,
    blurb: 'A solid, honest start for your first home — everything essential, built properly.',
    features: [
      'Vasthu-based floor plan',
      'Standard structural design',
      'Quality cement, steel & bricks',
      'Basic electrical & plumbing',
      'Standard flooring & paint finish',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 1999,
    blurb: 'Better finishes and a richer elevation, for families who want a little more.',
    features: [
      'Everything in Standard',
      'Enhanced front elevation design',
      'Upgraded flooring & sanitary fittings',
      'False-ceiling ready living spaces',
      'Premium paint & woodwork finish',
    ],
  },
  {
    id: 'premium-plus',
    name: 'Premium Plus',
    price: 2199,
    popular: true,
    blurb: 'Our most-loved balance of looks, comfort and long-term value.',
    features: [
      'Everything in Premium',
      'Designer elevation with cladding accents',
      'Modular-kitchen ready layout',
      'Branded fittings & accessories',
      'Extra care on waterproofing & curing',
    ],
  },
  {
    id: 'luxury',
    name: 'Luxury',
    price: 2850,
    blurb: 'For a home that makes a statement — premium materials, inside and out.',
    features: [
      'Everything in Premium Plus',
      'Signature elevation & landscape planning',
      'Premium stone, wood & glass finishes',
      'Home-automation ready wiring',
      'Dedicated supervision at every stage',
    ],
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
    text: 'Four clear packages from ₹1,799/sq.ft. You know your rate before construction begins.',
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
