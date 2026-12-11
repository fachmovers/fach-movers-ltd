import type { HubName, PropertySize, ServiceType } from '../types/moving';

export interface GeoLandingPage {
  slug: string;
  regionLabel: string;
  title: string;
  metaDescription: string;
  headline: string;
  intro: string;
  hubAssigned: HubName;
  originCity: string;
  originArea: string;
  destinationCity: string;
  destinationArea: string;
  defaultServiceType: ServiceType;
  defaultPropertySize: PropertySize;
  neighborhoods: string[];
  highlights: { title: string; detail: string }[];
  startingRates: { size: string; crew: string; rateKes: string }[];
  faqs: { q: string; a: string }[];
}

const NAIROBI_AREAS = [
  'Westlands',
  'Kilimani',
  'Kileleshwa',
  'Karen',
  'Lavington',
  'Runda',
  'Gigiri',
  'South C & South B',
  'Langata',
  'Upper Hill',
  'Embakasi & Syokimau',
  'Ruaka & Kiambu Rd',
];

const MOMBASA_AREAS = [
  'Nyali',
  'Kizingo',
  'Mombasa CBD',
  'Bamburi',
  'Shanzu',
  'Tudor',
  'Likoni',
  'Mtwapa',
  'Kilifi & Watamu Corridor',
  'Diani / Ukunda',
];

const KITENGELA_AREAS = [
  'Old Naivas',
  'Milimani Kitengela',
  'Yukos',
  'Acacia Estate',
  'New Valley',
  'Chuna Estate',
  'Athi River',
  'Mlolongo',
  'Syokimau',
  'Isinya Corridor',
];

const KENYA_CORRIDORS = [
  'Nairobi Metro',
  'Mombasa & Coast',
  'Kitengela & Kajiado',
  'Nakuru & Naivasha',
  'Kisumu & Lake Region',
  'Eldoret & Uasin Gishu',
  'Thika & Kiambu',
  'Nanyuki & Mount Kenya',
  'Machakos & Eastern',
];

function makeGeoPage(
  slug: string,
  config: Partial<GeoLandingPage> & {
    title: string;
    headline: string;
    intro: string;
    regionLabel: string;
  }
): GeoLandingPage {
  return {
    slug,
    regionLabel: config.regionLabel,
    title: config.title,
    metaDescription:
      config.metaDescription ||
      `${config.title} by Fach Movers & Logistics Ltd. Transparent KES rates, enclosed trucks, quilted wrapping, and online move tracking.`,
    headline: config.headline,
    intro: config.intro,
    hubAssigned: config.hubAssigned || 'Nairobi Westlands',
    originCity: config.originCity || 'Nairobi',
    originArea: config.originArea || 'Westlands',
    destinationCity: config.destinationCity || 'Nairobi',
    destinationArea: config.destinationArea || 'Kilimani',
    defaultServiceType: config.defaultServiceType || 'residential',
    defaultPropertySize: config.defaultPropertySize || '2_bedroom',
    neighborhoods: config.neighborhoods || NAIROBI_AREAS,
    highlights: config.highlights || [
      {
        title: 'Local Hub Dispatch — Zero Deadhead Surprises',
        detail:
          'Crews dispatch directly from our nearby physical yard, keeping arrival times punctual and pricing transparent.',
      },
      {
        title: 'White-Glove Quilted Protection',
        detail:
          'Every sofa, glass cabinet, fridge, and television is wrapped in quilted blankets and bubble cushioning before leaving your door.',
      },
      {
        title: 'Enclosed Weather-Sealed Fleet',
        detail:
          'Closed box trucks with E-track strapping and hydraulic tailgates protect belongings against rain, dust, and road vibration.',
      },
      {
        title: 'Live Customer Move Dashboard',
        detail:
          'Track assigned crew lead, truck registration, and your room-by-room packing checklist online in real time.',
      },
    ],
    startingRates: config.startingRates || [
      { size: 'Studio / Bedsitter', crew: '3 Movers · 3-Ton Truck', rateKes: 'KES 9,500' },
      { size: '1 Bedroom Apartment', crew: '4 Movers · 4-Ton Truck', rateKes: 'KES 15,500' },
      { size: '2 Bedroom Residence', crew: '5 Movers · 5-Ton Truck', rateKes: 'KES 24,500' },
      { size: '3 Bedroom / Maisonette', crew: '6 Movers · 7-Ton Truck', rateKes: 'KES 35,000' },
      { size: '4+ Bedroom Villa', crew: '8 Movers · 10-Ton Fleet', rateKes: 'KES 52,000' },
    ],
    faqs: config.faqs || [
      {
        q: 'How is the moving price calculated?',
        a: 'Pricing is based on property volume, highway distance between pickup and drop-off, floor/lift access, and your chosen packing tier. Use our Instant Quote Calculator for an exact itemized KES figure.',
      },
      {
        q: 'Are your movers vetted permanent staff?',
        a: 'Yes. Every Fach Movers crew member is background-checked, uniformed, and trained in furniture joinery and fragile crating.',
      },
      {
        q: 'Can I reschedule if my landlord handover date shifts?',
        a: 'Yes. Log in to your Customer Dashboard anytime before packing day to adjust your date or arrival window with no penalty.',
      },
    ],
  };
}

export const GEO_LANDING_PAGES: GeoLandingPage[] = [
  // General Kenya Cluster
  makeGeoPage('best-movers-in-kenya', {
    regionLabel: 'Kenya Nationwide · 47 Counties',
    title: 'Best Movers in Kenya',
    headline: 'Trusted Kenyan movers engineered for punctual, zero-damage relocations.',
    intro:
      'With physical dispatch hubs in Nairobi (Westlands & Embakasi), Mombasa, and Kitengela, Fach Movers & Logistics delivers 99.4% claim-free household, office, and long-distance moves across Kenya.',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('movers-in-kenya', {
    regionLabel: 'Kenya Nationwide · 47 Counties',
    title: 'Movers in Kenya',
    headline: 'Full-service residential and commercial movers across Kenya.',
    intro:
      'Whether relocating within Nairobi estates, shifting along the Mombasa coast, or moving cross-county to Nakuru, Kisumu, or Eldoret, our enclosed trucks and trained crews handle every detail.',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('moving-companies-in-kenya', {
    regionLabel: 'Kenya Relocation Standard',
    title: 'Moving Companies in Kenya',
    headline: 'Why households & enterprises choose Fach among moving companies in Kenya.',
    intro:
      'Skip vague verbal quotes and open pick-ups. Fach Movers pairs transparent instant KES pricing with weather-sealed hydraulic trucks, quilted wrapping, and a live customer dashboard.',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('professional-movers-kenya', {
    regionLabel: 'Certified Moving Crew',
    title: 'Professional Movers Kenya',
    headline: 'Uniformed, background-vetted professional movers in Kenya.',
    intro:
      'Every relocation is led by a senior shift supervisor equipped with carpentry tools, quilted furniture blankets, double-walled cartons, and digital room checklists.',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('relocation-services-kenya', {
    regionLabel: 'End-to-End Relocation',
    title: 'Relocation Services Kenya',
    headline: 'Complete home, corporate, and diplomatic relocation services in Kenya.',
    intro:
      'From pre-move virtual surveys and custom fragile crating to TV mounting, post-move cleaning, and Embakasi climate storage, manage your entire transition in one place.',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('affordable-movers-in-kenya', {
    regionLabel: 'Transparent KES Pricing',
    title: 'Affordable Movers in Kenya',
    headline: 'Transparent, itemized moving rates with zero hidden fees.',
    intro:
      'Compare Standard Protection, Fragile-Only Crating, and White-Glove Full Pack packages upfront using our Instant Quote Calculator—tailored to your exact budget and volume.',
    neighborhoods: KENYA_CORRIDORS,
    defaultPropertySize: '1_bedroom',
  }),

  // Nairobi Cluster
  makeGeoPage('movers-in-nairobi', {
    regionLabel: 'Nairobi Metro · Westlands & Embakasi Hubs',
    title: 'Movers in Nairobi',
    headline: 'Reliable Nairobi movers operating from Westlands & Embakasi yards.',
    intro:
      'Navigating Nairobi estate gate rules, apartment service lifts, and peak traffic requires local expertise. Our dual Nairobi yards dispatch rapidly to Westlands, Kilimani, Karen, Kileleshwa, South C, and Thika Road.',
    hubAssigned: 'Nairobi Westlands',
    neighborhoods: NAIROBI_AREAS,
  }),
  makeGeoPage('best-movers-in-nairobi', {
    regionLabel: 'Nairobi Metro · Westlands & Embakasi Hubs',
    title: 'Best Movers in Nairobi',
    headline: 'Top-rated residential and corporate movers across Nairobi County.',
    intro:
      'Thousands of completed Nairobi moves with punctual 7:30 AM dispatch windows, hydraulic-tailgate trucks, and itemized room-by-room placement.',
    hubAssigned: 'Nairobi Westlands',
    neighborhoods: NAIROBI_AREAS,
  }),
  makeGeoPage('house-movers-in-nairobi', {
    regionLabel: 'Nairobi Residential Division',
    title: 'House Movers in Nairobi',
    headline: 'Stress-free house movers for Nairobi apartments, townhouses, and villas.',
    intro:
      'From 1-bedroom Kilimani apartments to 5-bedroom Karen and Runda residences, our house moving teams pack, wrap, disassemble beds, transport, and set up your home in a single coordinated day.',
    hubAssigned: 'Nairobi Westlands',
    originArea: 'Kilimani',
    destinationArea: 'Lavington',
    neighborhoods: NAIROBI_AREAS,
  }),
  makeGeoPage('office-movers-in-nairobi', {
    regionLabel: 'Nairobi Corporate Division',
    title: 'Office Movers in Nairobi',
    headline: 'Zero-downtime office movers for Westlands, Upper Hill & Nairobi CBD.',
    intro:
      'Weekend and night commercial migrations with anti-static IT crates, server rack rigging, building-management coordination, and Monday-ready desk placement.',
    hubAssigned: 'Nairobi Westlands',
    originArea: 'Upper Hill',
    destinationArea: 'Westlands',
    defaultServiceType: 'corporate',
    defaultPropertySize: 'small_office',
    neighborhoods: ['Westlands', 'Upper Hill', 'Nairobi CBD', 'Kilimani', 'Parklands', 'Industrial Area', 'Gigiri', 'Karen Office Parks'],
    startingRates: [
      { size: 'Startup Suite (1–8 Desks)', crew: '4 Movers · 4-Ton Truck', rateKes: 'KES 22,500' },
      { size: 'Small Office (1–15 Desks)', crew: '6 Movers · 7-Ton Truck + IT Crates', rateKes: 'KES 34,000' },
      { size: 'Mid-Size Floor (16–35 Desks)', crew: '10 Movers · 10-Ton Fleet', rateKes: 'KES 64,000' },
      { size: 'Enterprise HQ (40+ Desks)', crew: '12+ Movers · Dual 10-Ton Fleet', rateKes: 'KES 78,000+' },
    ],
  }),
  makeGeoPage('furniture-movers-in-nairobi', {
    regionLabel: 'Nairobi Specialised Rigging',
    title: 'Furniture Movers in Nairobi',
    headline: 'Dedicated furniture movers in Nairobi with quilted protection & hydraulic lifts.',
    intro:
      'Moving hardwood dining sets, L-shaped sofas, wardrobes, or retail showroom stock across Nairobi? Our padded trucks and joinery team prevent scratches and joint damage.',
    hubAssigned: 'Nairobi Westlands',
    defaultPropertySize: '1_bedroom',
    neighborhoods: NAIROBI_AREAS,
  }),
  makeGeoPage('residential-moving-nairobi', {
    regionLabel: 'Nairobi Residential Division',
    title: 'Residential Moving Nairobi',
    headline: 'White-glove residential moving across every Nairobi neighborhood.',
    intro:
      'Complete packing cartons, wardrobe boxes, bed reassembly, and TV remounting managed cleanly from your Customer Dashboard.',
    hubAssigned: 'Nairobi Westlands',
    neighborhoods: NAIROBI_AREAS,
  }),
  makeGeoPage('commercial-movers-nairobi', {
    regionLabel: 'Nairobi Commercial Logistics',
    title: 'Commercial Movers Nairobi',
    headline: 'Commercial, retail, and clinic movers in Nairobi.',
    intro:
      'Specialized after-hours moves for malls, medical practices, NGOs, and commercial warehouses across Nairobi and Industrial Area.',
    hubAssigned: 'Nairobi Embakasi',
    originArea: 'Industrial Area',
    destinationArea: 'Westlands',
    defaultServiceType: 'commercial',
    defaultPropertySize: 'enterprise_floor',
    neighborhoods: ['Industrial Area', 'Westlands', 'Upper Hill', 'Nairobi CBD', 'Embakasi', 'Mombasa Road', 'Karen'],
  }),
  makeGeoPage('packing-services-nairobi', {
    regionLabel: 'Nairobi Packing Specialists',
    title: 'Packing Services Nairobi',
    headline: 'Professional home & office packing services in Nairobi.',
    intro:
      'Double-walled kraft boxes, fragile glass dish-packs, bubble crating for 65"+ TVs, and same-day unpacking across Nairobi.',
    hubAssigned: 'Nairobi Westlands',
    neighborhoods: NAIROBI_AREAS,
  }),

  // Mombasa Cluster
  makeGeoPage('movers-in-mombasa', {
    regionLabel: 'Mombasa Hub · Ivory & Kigress Buildings',
    title: 'Movers in Mombasa',
    headline: 'Coastal moving specialists based right in Mombasa CBD & Nyali.',
    intro:
      'Operating from our Ivory & Kigress Buildings hub, Fach Movers handles local Nyali, Kizingo, Bamburi, and Shanzu moves plus daily long-distance Nairobi ↔ Mombasa relocations.',
    hubAssigned: 'Mombasa',
    originCity: 'Mombasa',
    originArea: 'Nyali',
    destinationCity: 'Mombasa',
    destinationArea: 'Kizingo',
    neighborhoods: MOMBASA_AREAS,
  }),
  makeGeoPage('house-movers-mombasa', {
    regionLabel: 'Mombasa Residential Division',
    title: 'House Movers Mombasa',
    headline: 'Moisture-protected house movers across Mombasa, Nyali, Kilifi & Diani.',
    intro:
      'Coastal heat and humidity require sealed box trucks and dry wrapping. Our Mombasa teams handle apartment, beachfront villa, and upcountry-bound household moves effortlessly.',
    hubAssigned: 'Mombasa',
    originCity: 'Mombasa',
    originArea: 'Nyali',
    destinationCity: 'Mombasa',
    destinationArea: 'Bamburi',
    neighborhoods: MOMBASA_AREAS,
  }),
  makeGeoPage('office-relocation-mombasa', {
    regionLabel: 'Mombasa Corporate Division',
    title: 'Office Relocation Mombasa',
    headline: 'Corporate, shipping-agency, and NGO office relocation in Mombasa.',
    intro:
      'Scheduled weekend relocations across Mombasa CBD, Moi Avenue, Nyali business centers, and Changamwe logistics offices.',
    hubAssigned: 'Mombasa',
    originCity: 'Mombasa',
    originArea: 'CBD / Moi Ave',
    destinationCity: 'Mombasa',
    destinationArea: 'Nyali',
    defaultServiceType: 'corporate',
    defaultPropertySize: 'small_office',
    neighborhoods: MOMBASA_AREAS,
  }),
  makeGeoPage('furniture-transportation-mombasa', {
    regionLabel: 'Mombasa Freight & Coastal Transit',
    title: 'Furniture Transportation Mombasa',
    headline: 'Protected furniture transport within Mombasa and upcountry to Nairobi.',
    intro:
      'Carved Swahili mvule beds, coastal resort furnishings, and home furniture wrapped in breathable protective blankets for safe island-to-mainland and highway transit.',
    hubAssigned: 'Mombasa',
    originCity: 'Mombasa',
    originArea: 'Tudor',
    destinationCity: 'Nairobi',
    destinationArea: 'Karen',
    defaultServiceType: 'long_distance',
    neighborhoods: MOMBASA_AREAS,
  }),

  // Kitengela Cluster
  makeGeoPage('movers-in-kitengela', {
    regionLabel: 'Kitengela Hub · Old Naivas Complex',
    title: 'Movers in Kitengela',
    headline: 'Dedicated Kitengela, Athi River & Syokimau moving hub.',
    intro:
      'Based at Old Naivas along Namanga Road, our Kitengela dispatch team serves Milimani, Yukos, Acacia, Chuna, and Athi River without Nairobi deadhead fees.',
    hubAssigned: 'Kitengela',
    originCity: 'Kitengela',
    originArea: 'Milimani',
    destinationCity: 'Nairobi',
    destinationArea: 'South C',
    neighborhoods: KITENGELA_AREAS,
  }),
  makeGeoPage('house-movers-kitengela', {
    regionLabel: 'Kitengela Residential Division',
    title: 'House Movers Kitengela',
    headline: 'Reliable maisonette and bungalow house movers in Kitengela.',
    intro:
      'Moving into a new Milimani or Acacia family home? Our Kitengela crew arrives with heavy-duty ramps, wrapping blankets, and full bed/wardrobe assembly.',
    hubAssigned: 'Kitengela',
    originCity: 'Kitengela',
    originArea: 'Acacia',
    destinationCity: 'Kitengela',
    destinationArea: 'Milimani',
    defaultPropertySize: '3_bedroom',
    neighborhoods: KITENGELA_AREAS,
  }),
  makeGeoPage('relocation-services-kitengela', {
    regionLabel: 'Kitengela & Kajiado Corridor',
    title: 'Relocation Services Kitengela',
    headline: 'Complete home and business relocation across Kitengela & Namanga Road.',
    intro:
      'Local estate moves, Nairobi commutes, and cross-county relocations coordinated smoothly from our Kitengela hub.',
    hubAssigned: 'Kitengela',
    originCity: 'Kitengela',
    originArea: 'Old Naivas',
    destinationCity: 'Machakos',
    destinationArea: 'Syokimau Border',
    neighborhoods: KITENGELA_AREAS,
  }),

  // Residential Cluster
  makeGeoPage('house-moving-services-kenya', {
    regionLabel: 'Residential Division · Kenya',
    title: 'House Moving Services Kenya',
    headline: 'Complete house moving services tailored for Kenyan homes.',
    intro:
      'Every room packed, labeled, transported in enclosed trucks, and set up according to your floor plan.',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('home-relocation-services-kenya', {
    regionLabel: 'Residential Division · Kenya',
    title: 'Home Relocation Services Kenya',
    headline: 'Seamless family home relocations across Kenya.',
    intro:
      'Full white-glove packing, child-safe carton organization, appliance prep, and optional post-move deep cleaning.',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('apartment-movers-kenya', {
    regionLabel: 'High-Rise & Estate Specialists',
    title: 'Apartment Movers Kenya',
    headline: 'Experienced high-rise apartment movers for lifts and walk-up stairs.',
    intro:
      'We handle estate management clearances, service-elevator padding, and tight stairwells across Nairobi, Mombasa, and Nakuru.',
    defaultPropertySize: '1_bedroom',
    neighborhoods: NAIROBI_AREAS,
  }),
  makeGeoPage('household-goods-transportation-kenya', {
    regionLabel: 'Household Freight',
    title: 'Household Goods Transportation Kenya',
    headline: 'Safe household goods transportation between any two Kenyan towns.',
    intro:
      'Enclosed trucks, E-track tie-downs, and full itemized inventory tracking inside your Customer Portal.',
    defaultServiceType: 'long_distance',
    neighborhoods: KENYA_CORRIDORS,
  }),

  // Corporate Cluster
  makeGeoPage('office-relocation-kenya', {
    regionLabel: 'Corporate Division · Kenya',
    title: 'Office Relocation Kenya',
    headline: 'Structured corporate office relocations across Kenya.',
    intro:
      'Dedicated move coordinators, anti-static IT crating, and zero-downtime weekend shifts.',
    defaultServiceType: 'corporate',
    defaultPropertySize: 'small_office',
    neighborhoods: ['Westlands', 'Upper Hill', 'Nairobi CBD', 'Mombasa CBD', 'Nyali', 'Nakuru CBD', 'Kisumu Milimani', 'Eldoret CBD'],
  }),
  makeGeoPage('corporate-movers-kenya', {
    regionLabel: 'Enterprise Relocations',
    title: 'Corporate Movers Kenya',
    headline: 'Enterprise-grade corporate movers for banks, NGOs, and tech teams.',
    intro:
      'Full asset tagging, secure archive crates, server transport, and KES 3M+ commercial transit cover.',
    defaultServiceType: 'corporate',
    defaultPropertySize: 'enterprise_floor',
    neighborhoods: ['Westlands', 'Upper Hill', 'Gigiri', 'Nairobi CBD', 'Mombasa CBD', 'Kisumu', 'Eldoret'],
  }),
  makeGeoPage('commercial-moving-services-kenya', {
    regionLabel: 'Commercial Logistics',
    title: 'Commercial Moving Services Kenya',
    headline: 'Commercial moving for retail chains, clinics, and warehouses.',
    intro:
      'After-hours storefront relocations, shelving dismantling, and medical equipment rigging.',
    defaultServiceType: 'commercial',
    defaultPropertySize: 'enterprise_floor',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('business-relocation-kenya', {
    regionLabel: 'Business Continuity',
    title: 'Business Relocation Kenya',
    headline: 'Move your business premises without losing a single workday.',
    intro:
      'Scheduled Friday-evening to Sunday-afternoon migrations with desk-numbered placement.',
    defaultServiceType: 'corporate',
    defaultPropertySize: 'small_office',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('office-furniture-removal-kenya', {
    regionLabel: 'Commercial Rigging',
    title: 'Office Furniture Removal Kenya',
    headline: 'Modular workstation disassembly, removal, and re-installation.',
    intro:
      'Trained office fit-out crews disassemble boardroom tables, acoustic pods, and multi-desk clusters cleanly.',
    defaultServiceType: 'corporate',
    defaultPropertySize: 'small_office',
    neighborhoods: NAIROBI_AREAS,
  }),

  // Logistics Cluster
  makeGeoPage('furniture-transportation-kenya', {
    regionLabel: 'Specialised Freight',
    title: 'Furniture Transportation Kenya',
    headline: 'Protected furniture transportation across all Kenyan highways.',
    intro:
      'Blanket-wrapped, E-track strapped transport for residential and showroom furniture nationwide.',
    defaultServiceType: 'long_distance',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('long-distance-movers-kenya', {
    regionLabel: 'Inter-County Express',
    title: 'Long-Distance Movers Kenya',
    headline: 'Cross-county long-distance movers serving Nairobi, Coast, Rift, Central & Western Kenya.',
    intro:
      'Direct truck allocation serving Nairobi to Mombasa, Kisumu, Eldoret, Nakuru, Naivasha, Meru, Kakamega, Kisii, Kilifi, and Malindi with numbered cargo seals and live dashboard status.',
    defaultServiceType: 'long_distance',
    originCity: 'Nairobi',
    destinationCity: 'Mombasa',
    destinationArea: 'Nyali',
    defaultPropertySize: '2_bedroom',
    neighborhoods: KENYA_CORRIDORS,
    startingRates: [
      { size: 'Studio / Bedsitter (Inter-County)', crew: '3 Movers · 3-Ton Truck', rateKes: 'KES 25,400 – 29,800' },
      { size: '1 Bedroom (Nairobi ↔ Upcountry / Coast)', crew: '4 Movers · 4-Ton Truck', rateKes: 'KES 36,900 – 42,200' },
      { size: '2 Bedroom (Nairobi ↔ Upcountry / Coast)', crew: '5 Movers · 5-Ton Truck', rateKes: 'KES 65,700 – 73,700' },
      { size: '3 Bedroom (Nairobi ↔ Upcountry / Coast)', crew: '6 Movers · 7-Ton Truck', rateKes: 'KES 85,200 – 94,000' },
      { size: '4+ Bedroom Villa (Inter-County)', crew: '8 Movers · 10-Ton Fleet', rateKes: 'KES 118,100+' },
    ],
  }),
  makeGeoPage('logistics-and-transportation-kenya', {
    regionLabel: 'Supply Chain & Fleet',
    title: 'Logistics & Transportation Kenya',
    headline: 'Reliable enclosed freight and B2B distribution logistics in Kenya.',
    intro:
      'Contract fleet dispatch from Embakasi, Mombasa, and Kitengela with proof-of-delivery tracking.',
    defaultServiceType: 'commercial',
    defaultPropertySize: 'enterprise_floor',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('goods-transportation-kenya', {
    regionLabel: 'Cargo & Parcel Freight',
    title: 'Goods Transportation Kenya',
    headline: 'Secure commercial and household goods transportation in Kenya.',
    intro:
      'Weather-tight box trucks with hydraulic tailgates for damage-free highway cargo haulage.',
    defaultServiceType: 'commercial',
    neighborhoods: KENYA_CORRIDORS,
  }),
  makeGeoPage('packing-and-unpacking-services-kenya', {
    regionLabel: 'White-Glove Packing',
    title: 'Packing & Unpacking Services Kenya',
    headline: 'Full-service packing, fragile crating, and unpacking across Kenya.',
    intro:
      'Double-walled cartons, wardrobe hangers, bubble wrap, and same-day cardboard removal.',
    defaultServiceType: 'residential',
    neighborhoods: KENYA_CORRIDORS,
  }),

  // Best Movers Mombasa + Rift Valley, Western, Central & Coast City Cluster
  makeGeoPage('best-movers-in-mombasa', {
    regionLabel: 'Mombasa & North/South Coast · Local Physical Hub',
    title: 'Best Movers in Mombasa',
    headline: 'Best residential, coastal villa & corporate movers in Mombasa.',
    intro:
      'Rated among the top moving companies in Mombasa, Fach Movers dispatches directly from Ivory & Kigress Buildings across Nyali, Kizingo, Tudor, Bamburi, Shanzu, Diani, and the Mombasa–Nairobi corridor.',
    hubAssigned: 'Mombasa',
    originCity: 'Mombasa',
    originArea: 'Nyali',
    destinationCity: 'Mombasa',
    destinationArea: 'Kizingo',
    neighborhoods: MOMBASA_AREAS,
  }),
  makeGeoPage('movers-in-eldoret', {
    regionLabel: 'Eldoret & Uasin Gishu County · North Rift Corridor',
    title: 'Best Movers in Eldoret',
    headline: 'Top-rated residential, university & corporate movers in Eldoret.',
    intro:
      'Looking for the best movers in Eldoret? Fach Movers & Logistics executes local Uasin Gishu home moves and scheduled Nairobi ↔ Eldoret highway relocations across Elgon View, Pioneer, Kapsoya, Annex, West Indies, and Langas.',
    hubAssigned: 'Nairobi Westlands',
    originCity: 'Eldoret',
    originArea: 'Elgon View',
    destinationCity: 'Nairobi',
    destinationArea: 'Westlands',
    defaultServiceType: 'long_distance',
    defaultPropertySize: '3_bedroom',
    neighborhoods: ['Elgon View', 'Pioneer', 'Kapsoya', 'Annex', 'West Indies', 'Langas', 'Eldoret CBD', 'Kimumu', 'Moiben Corridor'],
  }),
  makeGeoPage('movers-in-kisumu', {
    regionLabel: 'Kisumu County & Lake Victoria Region · Western Kenya',
    title: 'Best Movers in Kisumu',
    headline: 'Trusted household, NGO & commercial movers in Kisumu.',
    intro:
      'Fach Movers ranks among the leading movers in Kisumu—serving Milimani, Riat Hills, Tom Mboya, Mamboleo, Lolwe, and Kisumu CBD with moisture-sealed enclosed box trucks and direct Kisumu ↔ Nairobi runs.',
    hubAssigned: 'Nairobi Westlands',
    originCity: 'Kisumu',
    originArea: 'Milimani',
    destinationCity: 'Nairobi',
    destinationArea: 'Kilimani',
    defaultServiceType: 'long_distance',
    defaultPropertySize: '3_bedroom',
    neighborhoods: ['Milimani', 'Riat Hills', 'Tom Mboya Estate', 'Mamboleo', 'Lolwe', 'Kisumu CBD', 'Polyview', 'Kondele', 'Kibos'],
  }),
  makeGeoPage('movers-in-nakuru', {
    regionLabel: 'Nakuru County · Central Rift Valley',
    title: 'Best Movers in Nakuru',
    headline: 'Reliable house, office & inter-county movers in Nakuru.',
    intro:
      'From Milimani and Section 58 villas to Naka and London apartments, Fach Movers provides instant KES pricing, quilted furniture wrapping, and same-day Nakuru ↔ Nairobi relocations.',
    hubAssigned: 'Nairobi Westlands',
    originCity: 'Nakuru',
    originArea: 'Milimani',
    destinationCity: 'Nakuru',
    destinationArea: 'Section 58',
    defaultServiceType: 'residential',
    defaultPropertySize: '2_bedroom',
    neighborhoods: ['Milimani', 'Section 58', 'Naka', 'London', 'Freehold', 'Nakuru CBD', 'Lanet', 'Kiamunyi', 'Ngata'],
  }),
  makeGeoPage('movers-in-thika', {
    regionLabel: 'Thika, Ruiru & Kiambu Corridor · Embakasi Dispatch',
    title: 'Best Movers in Thika & Ruiru',
    headline: 'Fast enclosed moving trucks across Thika, Ruiru & Kiambu County.',
    intro:
      'Serving Section 9, Ngoingwa, Landless, Makongeni, Tatu City, and Juja with vetted uniformed crews, hydraulic tailgates, and transparent KES rates.',
    hubAssigned: 'Nairobi Embakasi',
    originCity: 'Thika',
    originArea: 'Section 9',
    destinationCity: 'Nairobi',
    destinationArea: 'Westlands',
    defaultServiceType: 'residential',
    defaultPropertySize: '2_bedroom',
    neighborhoods: ['Section 9', 'Ngoingwa', 'Landless', 'Makongeni', 'Tatu City', 'Ruiru', 'Juja', 'Thika CBD'],
  }),
  makeGeoPage('movers-in-naivasha', {
    regionLabel: 'Naivasha & Lake Corridor · Rift Valley',
    title: 'Movers in Naivasha',
    headline: 'Protected household & hospitality relocations in Naivasha.',
    intro:
      'Dedicated residential, lakeside estate, and commercial relocations across Moi South Lake, Kayole, Mirera, and Naivasha CBD.',
    hubAssigned: 'Nairobi Westlands',
    originCity: 'Naivasha',
    originArea: 'Moi South Lake',
    destinationCity: 'Nairobi',
    destinationArea: 'Karen',
    defaultServiceType: 'long_distance',
    defaultPropertySize: '2_bedroom',
    neighborhoods: ['Moi South Lake', 'Naivasha CBD', 'Kayole', 'Mirera', 'Karagita', 'Kinamba'],
  }),
  makeGeoPage('movers-in-nanyuki', {
    regionLabel: 'Nanyuki, Laikipia & Mount Kenya Region',
    title: 'Best Movers in Nanyuki & Nyeri',
    headline: 'Trusted highland & ranch residential movers in Nanyuki & Mt. Kenya.',
    intro:
      'Specialised weather-sealed moves connecting Nairobi to Nanyuki, Muthaiga Estate, Likii, Nyeri, and Meru with full quilted protection and custom timber crating.',
    hubAssigned: 'Nairobi Embakasi',
    originCity: 'Nanyuki',
    originArea: 'Muthaiga',
    destinationCity: 'Nairobi',
    destinationArea: 'Runda',
    defaultServiceType: 'long_distance',
    defaultPropertySize: '3_bedroom',
    neighborhoods: ['Muthaiga Nanyuki', 'Likii', 'Nanyuki CBD', 'Thingithu', 'Timau', 'Nyeri', 'Naro Moru'],
  }),
  makeGeoPage('movers-in-machakos', {
    regionLabel: 'Machakos & Eastern Kenya Corridor · Kitengela Hub',
    title: 'Movers in Machakos',
    headline: 'Dependable household & office movers serving Machakos County.',
    intro:
      'Dispatched from our nearby Kitengela & Embakasi hubs to Miwani, Mutituni, Syokimau, and Machakos Town with zero hidden deadhead fees.',
    hubAssigned: 'Kitengela',
    originCity: 'Machakos',
    originArea: 'Miwani',
    destinationCity: 'Nairobi',
    destinationArea: 'South C',
    defaultServiceType: 'residential',
    defaultPropertySize: '2_bedroom',
    neighborhoods: ['Miwani', 'Mutituni', 'Machakos CBD', 'Syokimau', 'Mlolongo', 'Athi River', 'Kangundo Road'],
  }),
  makeGeoPage('movers-in-kilifi', {
    regionLabel: 'Kilifi, Watamu & Malindi · Mombasa Coastal Hub',
    title: 'Best Movers in Kilifi & Malindi',
    headline: 'Coastal villa & resort moving specialists in Kilifi, Watamu & Malindi.',
    intro:
      'Humidity-sealed enclosed trucks and trained coastal crews handling Bofa Beach, Mnarani, Watamu, and Casuarina moves as well as Nairobi ↔ Kilifi long-haul transfers.',
    hubAssigned: 'Mombasa',
    originCity: 'Kilifi',
    originArea: 'Bofa Beach',
    destinationCity: 'Mombasa',
    destinationArea: 'Nyali',
    defaultServiceType: 'long_distance',
    defaultPropertySize: '3_bedroom',
    neighborhoods: ['Bofa Beach', 'Mnarani', 'Kilifi CBD', 'Watamu', 'Casuarina Malindi', 'Silversands', 'Vipingo'],
  }),
];

export function getGeoPageBySlug(slug: string): GeoLandingPage | undefined {
  return GEO_LANDING_PAGES.find((p) => p.slug === slug);
}
