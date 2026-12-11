import type { PropertySize, ServiceType } from '../types/moving';

export interface ServiceDetail {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  kicker: string;
  summary: string;
  description: string;
  imagePath: string;
  imageAlt: string;
  startingKes: number;
  crewRange: string;
  fleetSpec: string;
  quoteServiceType: ServiceType;
  quotePropertySize: PropertySize;
  deliverables: { title: string; detail: string }[];
  processSteps: { step: string; title: string; detail: string }[];
  faqs: { q: string; a: string }[];
}

export const CORE_SERVICES: ServiceDetail[] = [
  {
    slug: 'residential-moving',
    code: '01',
    title: 'Residential Moving Services',
    shortTitle: 'Residential Moving',
    kicker: 'Apartments · Maisonettes · Gated Villas',
    summary:
      'Complete white-glove household relocations across Nairobi, Mombasa, Kitengela, and all 47 Kenyan counties.',
    description:
      'Moving home should never mean broken glassware, scratched oak dining tables, or late trucks. Our vetted residential crews arrive with double-walled cartons, wardrobe boxes, quilted furniture blankets, and carpentry tools to pack, load, transport, and set up every room.',
    imagePath: '/assets/web/residential-wrap.webp',
    imageAlt: 'Fach Movers uniformed crew wrapping a residential sofa beside branded moving cartons',
    startingKes: 9500,
    crewRange: '3 – 8 uniformed movers',
    fleetSpec: '3-Ton to 10-Ton Enclosed Box Trucks',
    quoteServiceType: 'residential',
    quotePropertySize: '2_bedroom',
    deliverables: [
      {
        title: 'Quilted Blanket & Stretch Wrapping',
        detail: 'Every sofa, headboard, dining table, and fridge is padded before crossing any doorway.',
      },
      {
        title: 'Room-Coded Carton Labeling',
        detail: 'Kitchen, living room, and bedroom cartons are color-coded so unloading lands in the exact room.',
      },
      {
        title: 'Bed & Wardrobe Reassembly',
        detail: 'Our lead carpenter disassembles king/queen frames and re-levels them in your new bedrooms.',
      },
      {
        title: 'Lift & Stairwell Protection',
        detail: 'Corner guards and floor runners protect apartment lobbies and estate common areas.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Instant Quote or Video Survey', detail: 'Lock your rate online or walk us through via a 10-minute WhatsApp video tour.' },
      { step: '02', title: 'Pre-Move Carton Drop & Packing', detail: 'Crews pack kitchenware, closets, and wall art using clean double-walled cartons.' },
      { step: '03', title: 'Sealed Enclosed Transit', detail: 'Load is strapped into weather-tight rails inside our GPS-monitored box truck.' },
      { step: '04', title: 'Placement & Debris Sweep', detail: 'Furniture is placed to your floor plan, beds reassembled, and used wrap cleared.' },
    ],
    faqs: [
      {
        q: 'How early should I book a residential move in Nairobi or Mombasa?',
        a: 'End-of-month weekends (25th to 3rd) fill fast. Booking 5 to 7 days ahead secures your preferred morning slot, though we accommodate next-day express moves.',
      },
      {
        q: 'Do you supply packing boxes and bubble wrap?',
        a: 'Yes. White-Glove and Fragile-Crate packages include cartons, packing paper, tape, wardrobe hangers, and bubble cushioning.',
      },
    ],
  },
  {
    slug: 'office-corporate-relocation',
    code: '02',
    title: 'Office & Corporate Relocation',
    shortTitle: 'Office & Corporate',
    kicker: 'Commercial Towers · Co-Working · Enterprise Floors',
    summary:
      'Zero-downtime weekend and after-hours business migrations with IT crating and workstation indexing.',
    description:
      'Commercial downtime costs revenue. Fach Movers assigns a dedicated Move Project Manager to coordinate building management approvals, service-lift reservations, anti-static IT crating, and numbered workstation setup so your staff logs in seamlessly on Monday morning.',
    imagePath: '/assets/web/corporate-office.webp',
    imageAlt: 'Corporate office relocation with anti-static IT crates and rolling archive dollies',
    startingKes: 34000,
    crewRange: '6 – 16 commercial specialists',
    fleetSpec: '7-Ton Hydraulic Tailgate Fleet + IT Crates',
    quoteServiceType: 'corporate',
    quotePropertySize: 'small_office',
    deliverables: [
      {
        title: 'Anti-Static Monitor & Server Crating',
        detail: 'Monitors, docking stations, and UPS units travel in foam-lined ESD crates on rolling dollies.',
      },
      {
        title: 'Floor-Plan Desk & Archive Tagging',
        detail: 'Every desk, chair, and finance archive bin carries a zone-and-desk number matching your new layout.',
      },
      {
        title: 'Weekend & Night Shift Execution',
        detail: 'Friday 6 PM through Sunday execution eliminates weekday productivity loss.',
      },
      {
        title: 'Certificate of Transit Cover',
        detail: 'Up to KES 3M commercial goods-in-transit protection for corporate assets.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Site Audit & Lift Booking', detail: 'We inspect both buildings, measure boardroom tables, and coordinate loading bay permits.' },
      { step: '02', title: 'Crate Delivery & Staff Tagging', detail: 'Lockable plastic archive crates arrive 48 hours prior for confidential files.' },
      { step: '03', title: 'Phased IT & Furniture Shift', detail: 'IT hardware moves first in padded crates, followed by modular desks and seating.' },
      { step: '04', title: 'Monday-Ready Sign-Off', detail: 'Walk-through checklist signed with your operations lead before handover.' },
    ],
    faqs: [
      {
        q: 'Can you move our office over a single weekend in Westlands or Upper Hill?',
        a: 'Yes. Offices up to 60 workstations are routinely migrated between Friday evening and Sunday afternoon.',
      },
      {
        q: 'How are confidential finance and HR archives protected?',
        a: 'We supply tamper-evident numbered plastic crates sealed at origin and opened only by your designated department head.',
      },
    ],
  },
  {
    slug: 'furniture-removal-transportation',
    code: '03',
    title: 'Furniture Removal & Transportation',
    shortTitle: 'Furniture Transport',
    kicker: 'Single Pieces · Designer Showrooms · Solid Wood',
    summary:
      'Safe handling and hydraulic-ramp transport for heavy sofas, hardwood dining sets, pianos, and safes.',
    description:
      'Whether you purchased a solid mvule dining set, are transporting heirloom pieces between estates, or need showroom-to-client delivery, our rigging crew uses felt pads, corner protectors, and hydraulic tailgates to prevent joint stress or veneer scuffs.',
    imagePath: '/assets/web/street-dispatch.webp',
    imageAlt: 'Fach Movers crew loading a wrapped mattress and boxed furniture into an enclosed moving truck',
    startingKes: 9500,
    crewRange: '3 – 4 rigging specialists',
    fleetSpec: 'Hydraulic-Tailgate Enclosed Canter',
    quoteServiceType: 'residential',
    quotePropertySize: '1_bedroom',
    deliverables: [
      {
        title: 'Hydraulic Tailgate Lifting',
        detail: 'Heavy safes, marble tops, and upright pianos lift smoothly without risky manual drops.',
      },
      {
        title: 'Multi-Layer Corner Armor',
        detail: 'Cardboard edge guards and quilted blankets prevent bruising on narrow staircases.',
      },
      {
        title: 'Joinery Disassembly',
        detail: 'Sectional sofas, four-poster beds, and modular shelving are carefully unbolted and hardware-bagged.',
      },
      {
        title: 'Interior Placement',
        detail: 'Items are carried into your exact room and leveled on felt floor sliders.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Measure Doorways & Stairwells', detail: 'We verify turning radii for bulky sectionals and marble slabs.' },
      { step: '02', title: 'Blanket & Strap Lock', detail: 'Furniture is wrapped in heavy-duty quilted blankets before lifting.' },
      { step: '03', title: 'E-Track Truck Securing', detail: 'Load-locks hold every piece upright with zero shifting on speed bumps.' },
      { step: '04', title: 'Room Placement & Re-Leveling', detail: 'Reassembled and checked for door/drawer alignment.' },
    ],
    faqs: [
      {
        q: 'Can I book Fach Movers for just one or two heavy furniture pieces?',
        a: 'Yes. Select our Studio / Single-Load tier in the quote calculator for quick point-to-point furniture transport.',
      },
    ],
  },
  {
    slug: 'long-distance-relocation',
    code: '04',
    title: 'Long-Distance Inter-County Relocation',
    shortTitle: 'Long-Distance Kenya',
    kicker: 'Nairobi ↔ Mombasa · Kisumu · Eldoret · Nakuru · Meru · Malindi',
    summary:
      'Dedicated and consolidated highway moving corridors connecting Nairobi with all 47 Kenyan counties.',
    description:
      'Cross-country moves demand weather-sealed cargo bays, experienced highway drivers, and predictable corridor pricing (from ~KES 40,000 for 1BR, ~KES 70,000 for 2BR, and ~KES 90,000 for 3BR). From Nairobi to Mombasa, Kisumu, Eldoret, Nakuru, Naivasha, Meru, Kakamega, Kisii, Kilifi, and Malindi, your cargo is sealed at origin and tracked through your Customer Dashboard.',
    imagePath: '/assets/web/hero-fleet.webp',
    imageAlt: 'Fach Movers long-haul enclosed container truck with loading ramp and uniformed crew',
    startingKes: 36900,
    crewRange: '4 – 6 highway crew',
    fleetSpec: 'Long-Haul 5-Ton to 10-Ton Sealed Box Trucks',
    quoteServiceType: 'long_distance',
    quotePropertySize: '2_bedroom',
    deliverables: [
      {
        title: 'Security Seal & Manifest Log',
        detail: 'Cargo doors are locked with a numbered seal recorded on your digital booking dashboard.',
      },
      {
        title: 'Moisture & Dust-Proof Cargo Bays',
        detail: 'Crucial for coastal humidity in Mombasa/Kilifi and highland rain across Rift Valley.',
      },
      {
        title: 'Next-Day Nairobi ↔ Mombasa Service',
        detail: 'Load today in Nairobi and unload smoothly the next morning in Nyali, Kizingo, or Diani.',
      },
      {
        title: 'Flexible Embakasi Hold Option',
        detail: 'Need 3–14 days between lease handovers? Store cargo in our climate-monitored yard.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Highway Route & Volume Quote', detail: 'Real km distance pricing with zero hidden toll or fuel surprises.' },
      { step: '02', title: 'Day-One Full Pack & Seal', detail: 'Origin crew packs, catalogs, and seals the box truck before departure.' },
      { step: '03', title: 'Live Dashboard Transit Status', detail: 'Track dispatch milestones and crew contact details in your portal.' },
      { step: '04', title: 'Destination Unload & Setup', detail: 'Partner hub crew or full-route team unloads and reassembles everything.' },
    ],
    faqs: [
      {
        q: 'Do you charge extra for return mileage on Nairobi-to-Mombasa moves?',
        a: 'No surprise return fees. Because we maintain physical hubs in both Nairobi and Mombasa, our pricing already optimizes two-way corridor routing.',
      },
    ],
  },
  {
    slug: 'packing-unpacking',
    code: '05',
    title: 'Professional Packing & Unpacking Services',
    shortTitle: 'Packing & Unpacking',
    kicker: 'Double-Walled Cartons · Glass Crating · Wardrobe Boxes',
    summary:
      'Systematic room-by-room packing, fragile crating, and same-day unpacking with carton removal.',
    description:
      'Most moving damage happens inside poorly packed boxes. Our packing specialists use acid-free tissue for fine china, multi-layer bubble cushioning for electronics, upright wardrobe cartons for suits and dresses, and custom wooden crates for oversized mirrors or chandeliers.',
    imagePath: '/assets/web/crew-checklist.webp',
    imageAlt: 'Fach Movers crew lead reviewing labeled double-walled packing cartons with homeowners',
    startingKes: 6500,
    crewRange: '2 – 5 packing specialists',
    fleetSpec: 'Full Kit Van + Custom Crating Materials',
    quoteServiceType: 'residential',
    quotePropertySize: '2_bedroom',
    deliverables: [
      {
        title: 'Custom TV & Artwork Crates',
        detail: 'OLED/QLED screens up to 85 inches and framed oil paintings travel upright in cushioned sleeves.',
      },
      {
        title: 'Wardrobe Hanging Cartons',
        detail: 'Move clothes directly from closet rod to carton without folding or wrinkling.',
      },
      {
        title: 'Kitchen Dish-Pack Dividers',
        detail: 'Cellular dividers keep wine glasses, porcelain plates, and appliances separated.',
      },
      {
        title: 'Post-Unpack Carton Sweep',
        detail: 'We unbox essentials onto counters and remove collapsed cardboard so you live comfortably on night one.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Material Kit Sizing', detail: 'We calculate exact carton counts from your room count.' },
      { step: '02', title: 'Zone-by-Zone Packing', detail: 'Low-use storage packed first; kitchen and bedrooms packed neatly last.' },
      { step: '03', title: 'Digital Inventory Tagging', detail: 'Track carton progress directly inside your Customer Dashboard.' },
      { step: '04', title: 'Unpack & Recycle', detail: 'Clean unpacking and removal of all used wrapping materials.' },
    ],
    faqs: [
      {
        q: 'Can I book packing-only a day before my move?',
        a: 'Yes! Pre-move day packing is popular for 3-bedroom and 4+ bedroom villas so moving morning starts with loading right away.',
      },
    ],
  },
  {
    slug: 'logistics-transportation',
    code: '06',
    title: 'Logistics & Freight Transportation',
    shortTitle: 'Logistics & Freight',
    kicker: 'Supply Chain · Distribution · Last-Mile Fleet',
    summary:
      'Dedicated and scheduled commercial freight haulage across Nairobi, Mombasa Port corridors, and upcountry.',
    description:
      'Beyond household moves, Fach Movers & Logistics Ltd operates scheduled B2B distribution, warehouse-to-branch stock replenishment, and contract vehicle dispatch from our Airport North Embakasi yard and Mombasa hubs.',
    imagePath: '/assets/web/street-dispatch.webp',
    imageAlt: 'Fach Movers logistics crew loading commercial cartons onto an enclosed box truck',
    startingKes: 18500,
    crewRange: 'Driver + 2 – 4 loaders',
    fleetSpec: '3-Ton to 15-Ton Enclosed & Tail-Lift Trucks',
    quoteServiceType: 'commercial',
    quotePropertySize: 'small_office',
    deliverables: [
      {
        title: 'Dedicated Contract Trucks',
        detail: 'Daily, weekly, or per-trip enclosed fleet availability for retail and FMCG teams.',
      },
      {
        title: 'Waybill & Proof-of-Delivery',
        detail: 'Signed digital delivery manifests logged per drop-off hub.',
      },
      {
        title: 'Embakasi Staging & Cross-Dock',
        detail: 'Short-term pallet holding and consolidation near JKIA / Mombasa Road.',
      },
      {
        title: 'Tail-Lift Pallet Handling',
        detail: 'Pallet jacks and hydraulic lifts for non-dock retail storefronts.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Route & Tonnage Brief', detail: 'Specify pallet count, weight, and delivery windows.' },
      { step: '02', title: 'Yard Dispatch & Loading', detail: 'Supervised load securing at origin warehouse.' },
      { step: '03', title: 'Corridor Transit', detail: 'Real-time dispatch updates via our operations desk.' },
      { step: '04', title: 'Signed POD Handover', detail: 'Digital confirmation archived in your client portal.' },
    ],
    faqs: [
      {
        q: 'Do you support recurring weekly deliveries between Nairobi and Mombasa?',
        a: 'Yes. Commercial clients can schedule recurring weekly runs with consolidated rate cards.',
      },
    ],
  },
  {
    slug: 'commercial-moving',
    code: '07',
    title: 'Commercial & Retail Moving',
    shortTitle: 'Commercial Moving',
    kicker: 'Clinics · Restaurants · Retail Showrooms · NGOs',
    summary:
      'End-to-end relocation for retail stores, medical clinics, laboratories, hospitality venues, and NGO offices.',
    description:
      'Commercial spaces combine delicate equipment, display shelving, POS terminals, and inventory stock. Our commercial teams coordinate mall management permits, night loading windows, and careful re-staging at your new storefront.',
    imagePath: '/assets/web/corporate-office.webp',
    imageAlt: 'Commercial relocation crates organized inside a modern building',
    startingKes: 38000,
    crewRange: '6 – 12 commercial movers',
    fleetSpec: '7-Ton & 10-Ton Hydraulic Tailgate Fleet',
    quoteServiceType: 'commercial',
    quotePropertySize: 'enterprise_floor',
    deliverables: [
      {
        title: 'Mall & Tower Permit Alignment',
        detail: 'We handle after-hours security manifests and basement height clearances.',
      },
      {
        title: 'Fixture & Display Glass Crating',
        detail: 'Tempered glass counters, lighting rigs, and mannequins travel in custom-padded bays.',
      },
      {
        title: 'Medical & Lab Equipment Care',
        detail: 'Shock-absorbing air-ride pads and upright strapping for diagnostic devices.',
      },
      {
        title: 'Stock Room Binning',
        detail: 'Merchandise packed by SKU shelf order for fast re-merchandising.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Site Walkthrough & Permit Check', detail: 'Assess dock access, ceiling heights, and equipment sensitivity.' },
      { step: '02', title: 'Off-Peak Schedule Lock', detail: 'Night or weekend execution so customer foot traffic is untouched.' },
      { step: '03', title: 'Crated Transport', detail: 'Fixtures, stock, and POS units moved in segregated bays.' },
      { step: '04', title: 'Re-Staging', detail: 'Displays positioned according to your floor plan.' },
    ],
    faqs: [
      {
        q: 'Can you move mall retail shops after closing hours (9 PM – 5 AM)?',
        a: 'Yes. Overnight mall relocations across Nairobi and Mombasa are one of our core commercial specialties.',
      },
    ],
  },
  {
    slug: 'specialised-moving-solutions',
    code: '08',
    title: 'Specialised Moving Solutions',
    shortTitle: 'Specialised Rigging',
    kicker: 'Pianos · Safes · Fine Art · Climate Storage',
    summary:
      'Bespoke rigging, custom timber crating, and climate-controlled interim storage for high-value items.',
    description:
      'Standard movers turn away grand pianos, 400kg fireproof safes, marble dining slabs, and museum-grade art collections. Fach Movers deploys trained rigging technicians, hydraulic hoists, custom timber crates, and monitored Embakasi storage vaults.',
    imagePath: '/assets/web/hero-fleet.webp',
    imageAlt: 'Specialised Fach Movers rigging crew hoisting a timber crate onto an enclosed box truck ramp',
    startingKes: 22000,
    crewRange: '4 – 6 rigging technicians',
    fleetSpec: 'Hydraulic Tail-Lift + Custom Crating Support',
    quoteServiceType: 'commercial',
    quotePropertySize: '3_bedroom',
    deliverables: [
      {
        title: 'Custom Timber Crating',
        detail: 'ISPM-15 treated wooden crates built to exact dimensions for sculptures, chandeliers, and glass.',
      },
      {
        title: 'Heavy Safe & Piano Skids',
        detail: 'Heavy-duty stair climbers, piano boards, and neoprene floor protection.',
      },
      {
        title: 'Climate-Controlled Storage',
        detail: '24/7 guarded storage units in Nairobi Embakasi for gap days or overseas assignments.',
      },
      {
        title: 'Extended Transit Indemnity',
        detail: 'Optional high-value transit insurance up to KES 3,000,000+.',
      },
    ],
    processSteps: [
      { step: '01', title: 'Technical Rigging Assessment', detail: 'Weight, dimensions, and staircase/balcony clearance review.' },
      { step: '02', title: 'Bespoke Crate Fabrication', detail: 'Foam-lined crates built ahead of moving day.' },
      { step: '03', title: 'Controlled Lift & Transit', detail: 'Hydraulic ramp loading and air-cushioned securing.' },
      { step: '04', title: 'Uncrating & Final Placement', detail: 'Positioning and crate material removal.' },
    ],
    faqs: [
      {
        q: 'How long can items remain in your Embakasi storage facility?',
        a: 'Anywhere from 1 day during lease overlaps to 12+ months for diplomatic or corporate expatriate postings.',
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceDetail | undefined {
  return CORE_SERVICES.find((s) => s.slug === slug);
}
