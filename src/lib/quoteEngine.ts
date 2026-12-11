import type {
  DraftInventoryItem,
  ExtraServiceKey,
  HubName,
  PackingTier,
  PropertySize,
  QuoteBreakdown,
  QuoteInput,
  ServiceType,
} from '../types/moving';

export interface CityInfo {
  name: string;
  county: string;
  lat: number;
  lon: number;
  defaultHub: HubName;
  sampleAreas: string[];
}

export const KENYA_CITIES: CityInfo[] = [
  {
    name: 'Nairobi',
    county: 'Nairobi County',
    lat: -1.2921,
    lon: 36.8219,
    defaultHub: 'Nairobi Westlands',
    sampleAreas: ['Westlands', 'Kilimani', 'Karen', 'Kileleshwa', 'Lavington', 'South C', 'Embakasi'],
  },
  {
    name: 'Kitengela',
    county: 'Kajiado County',
    lat: -1.4754,
    lon: 36.9602,
    defaultHub: 'Kitengela',
    sampleAreas: ['Old Naivas', 'Milimani', 'Yukos', 'Acacia', 'New Valley'],
  },
  {
    name: 'Mombasa',
    county: 'Mombasa County',
    lat: -4.0435,
    lon: 39.6682,
    defaultHub: 'Mombasa',
    sampleAreas: ['Nyali', 'CBD / Moi Ave', 'Kizingo', 'Bamburi', 'Shanzu', 'Tudor'],
  },
  {
    name: 'Nakuru',
    county: 'Nakuru County',
    lat: -0.3031,
    lon: 36.08,
    defaultHub: 'Nairobi Westlands',
    sampleAreas: ['Milimani', 'Section 58', 'Naka', 'London', 'CBD'],
  },
  {
    name: 'Naivasha',
    county: 'Nakuru County',
    lat: -0.7172,
    lon: 36.431,
    defaultHub: 'Nairobi Westlands',
    sampleAreas: ['Moi South Lake', 'Kayole', 'CBD', 'Mirera'],
  },
  {
    name: 'Thika',
    county: 'Kiambu County',
    lat: -1.0332,
    lon: 37.0693,
    defaultHub: 'Nairobi Embakasi',
    sampleAreas: ['Section 9', 'Ngoingwa', 'Landless', 'Makongeni'],
  },
  {
    name: 'Machakos',
    county: 'Machakos County',
    lat: -1.5177,
    lon: 37.2634,
    defaultHub: 'Kitengela',
    sampleAreas: ['Miwani', 'Mutituni', 'Syokimau Border', 'Town Centre'],
  },
  {
    name: 'Kisumu',
    county: 'Kisumu County',
    lat: -0.0917,
    lon: 34.768,
    defaultHub: 'Nairobi Westlands',
    sampleAreas: ['Milimani', 'Tom Mboya', 'Riat Hills', 'Mamboleo'],
  },
  {
    name: 'Eldoret',
    county: 'Uasin Gishu County',
    lat: 0.5143,
    lon: 35.2698,
    defaultHub: 'Nairobi Westlands',
    sampleAreas: ['Elgon View', 'Pioneer', 'Kapsoya', 'Annex'],
  },
  {
    name: 'Nanyuki',
    county: 'Laikipia County',
    lat: 0.0062,
    lon: 37.074,
    defaultHub: 'Nairobi Embakasi',
    sampleAreas: ['Muthaiga', 'Likii', 'CBD', 'Thingithu'],
  },
  {
    name: 'Kilifi',
    county: 'Kilifi County',
    lat: -3.6305,
    lon: 39.8499,
    defaultHub: 'Mombasa',
    sampleAreas: ['Bofa Beach', 'Mnarani', 'Town Centre'],
  },
  {
    name: 'Malindi',
    county: 'Kilifi County',
    lat: -3.2192,
    lon: 40.1169,
    defaultHub: 'Mombasa',
    sampleAreas: ['Casuarina', 'Silversands', 'CBD'],
  },
  {
    name: 'Meru',
    county: 'Meru County',
    lat: 0.0463,
    lon: 37.6559,
    defaultHub: 'Nairobi Embakasi',
    sampleAreas: ['Milimani', 'Makutano', 'Meru Town', 'Kinoru', 'Gitoro'],
  },
  {
    name: 'Kakamega',
    county: 'Kakamega County',
    lat: 0.2827,
    lon: 34.7519,
    defaultHub: 'Nairobi Westlands',
    sampleAreas: ['Milimani', 'Lurambi', 'Kakamega Town', 'Amalemba', 'Sichirayi'],
  },
  {
    name: 'Kisii',
    county: 'Kisii County',
    lat: -0.6817,
    lon: 34.7667,
    defaultHub: 'Nairobi Westlands',
    sampleAreas: ['Milimani', 'Kisii CBD', 'Nyanchwa', 'Mwembe', 'Daraja Mbili'],
  },
];

export const SERVICE_TYPE_META: Record<
  ServiceType,
  { label: string; summary: string; multiplier: number }
> = {
  residential: {
    label: 'Residential Home Move',
    summary: 'Apartments, townhouses, maisonettes, and gated villas',
    multiplier: 1.0,
  },
  corporate: {
    label: 'Corporate & Office Relocation',
    summary: 'Weekend or after-hours business & IT infrastructure moves',
    multiplier: 1.18,
  },
  long_distance: {
    label: 'Long-Distance Inter-County',
    summary: 'Dedicated highway transit connecting all 47 Kenyan counties',
    multiplier: 1.06,
  },
  commercial: {
    label: 'Commercial & Retail Freight',
    summary: 'Showrooms, warehouse stock, clinic equipment, and fixtures',
    multiplier: 1.22,
  },
};

export const PROPERTY_SIZE_META: Record<
  PropertySize,
  {
    label: string;
    shortLabel: string;
    baseFeeKes: number;
    truck: string;
    crew: number;
    durationHours: string;
    basePackingKes: number;
  }
> = {
  bedsitter: {
    label: 'Studio / Bedsitter',
    shortLabel: 'Studio',
    baseFeeKes: 9500,
    truck: '3-Ton Closed Canter',
    crew: 3,
    durationHours: '3 – 4 hrs',
    basePackingKes: 3000,
  },
  '1_bedroom': {
    label: '1 Bedroom Apartment',
    shortLabel: '1 BR',
    baseFeeKes: 15500,
    truck: '4-Ton Enclosed Box Truck',
    crew: 4,
    durationHours: '4 – 5 hrs',
    basePackingKes: 4800,
  },
  '2_bedroom': {
    label: '2 Bedroom Apartment',
    shortLabel: '2 BR',
    baseFeeKes: 24500,
    truck: '5-Ton Enclosed Box Truck',
    crew: 5,
    durationHours: '5 – 6 hrs',
    basePackingKes: 7500,
  },
  '3_bedroom': {
    label: '3 Bedroom Residence',
    shortLabel: '3 BR',
    baseFeeKes: 35000,
    truck: '7-Ton Hydraulic Tailgate Truck',
    crew: 6,
    durationHours: '6 – 8 hrs',
    basePackingKes: 11000,
  },
  '4_plus_villa': {
    label: '4+ Bedroom Villa / Maisonette',
    shortLabel: '4+ BR Villa',
    baseFeeKes: 52000,
    truck: '10-Ton Tandem Fleet + Support Van',
    crew: 8,
    durationHours: '8 – 10 hrs',
    basePackingKes: 16500,
  },
  small_office: {
    label: 'Small Office (1–15 Workstations)',
    shortLabel: 'Small Office',
    baseFeeKes: 34000,
    truck: '7-Ton Enclosed Truck + IT Crates',
    crew: 6,
    durationHours: '5 – 7 hrs',
    basePackingKes: 10500,
  },
  enterprise_floor: {
    label: 'Enterprise Office Floor (16+ Desks)',
    shortLabel: 'Enterprise',
    baseFeeKes: 78000,
    truck: 'Dual 10-Ton Fleet + Server Rigging',
    crew: 12,
    durationHours: '10 – 14 hrs',
    basePackingKes: 24000,
  },
};

export const PACKING_TIER_META: Record<
  PackingTier,
  { label: string; description: string; factor: number }
> = {
  standard: {
    label: 'Standard Protection',
    description: 'Quilted moving blankets, stretch-wrap, and careful loading/placement.',
    factor: 0.45,
  },
  fragile_only: {
    label: 'Fragile & Electronics Crate',
    description: 'Standard blankets plus custom bubble-crating for TVs, glass, and artwork.',
    factor: 0.85,
  },
  white_glove: {
    label: 'White-Glove Full Pack & Unpack',
    description: 'Complete carton supply, room-by-room packing, wardrobe boxes, and unpacking.',
    factor: 1.45,
  },
};

export const EXTRA_SERVICES_META: {
  key: ExtraServiceKey;
  label: string;
  priceKes: number;
  note: string;
}[] = [
  {
    key: 'furniture_assembly',
    label: 'Bed & Wardrobe Reassembly',
    priceKes: 4500,
    note: 'Carpenter tools included',
  },
  {
    key: 'tv_mounting',
    label: 'TV Unmount & Remount',
    priceKes: 3500,
    note: 'Up to 2 screens',
  },
  {
    key: 'appliance_disconnect',
    label: 'Washer / Fridge Prep',
    priceKes: 2800,
    note: 'Safe drain & bracket lock',
  },
  {
    key: 'express_unpacking',
    label: 'Same-Day Debris Removal',
    priceKes: 3200,
    note: 'Used carton sweep',
  },
  {
    key: 'piano_safe_handling',
    label: 'Heavy Safe / Piano Rigging',
    priceKes: 12500,
    note: 'Hydraulic ramp & straps',
  },
  {
    key: 'post_move_cleaning',
    label: 'Post-Move Deep Clean',
    priceKes: 8500,
    note: 'Origin handover standard',
  },
  {
    key: 'transit_insurance_plus',
    label: 'Comprehensive Transit Cover',
    priceKes: 6500,
    note: 'Up to KES 3M coverage',
  },
];

export const HUB_DETAILS: {
  name: HubName;
  address: string;
  coverage: string;
  dispatchHours: string;
}[] = [
  {
    name: 'Nairobi Westlands',
    address: 'Western Heights, Karuna Rd, Westlands',
    coverage: 'Westlands, Karen, Kilimani, Kileleshwa, Rift Valley Corridor',
    dispatchHours: 'Mon–Sun · 06:30 – 20:00',
  },
  {
    name: 'Nairobi Embakasi',
    address: 'Airport North Logistics Yard, Embakasi',
    coverage: 'CBD, Industrial Area, Thika Road, Eastern & Central Routes',
    dispatchHours: 'Mon–Sun · 06:00 – 21:00',
  },
  {
    name: 'Mombasa',
    address: 'Ivory & Kigress Buildings, Mombasa CBD',
    coverage: 'Nyali, Kizingo, Bamburi, Kilifi, Malindi, Mombasa–Nairobi Freight',
    dispatchHours: 'Mon–Sun · 06:30 – 19:30',
  },
  {
    name: 'Kitengela',
    address: 'Old Naivas Complex, Namanga Rd, Kitengela',
    coverage: 'Kitengela, Athi River, Syokimau, Machakos, Namanga Corridor',
    dispatchHours: 'Mon–Sun · 07:00 – 19:00',
  },
];

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function estimateKenyaHighwayDistanceKm(originCity: string, destinationCity: string): number {
  if (originCity === destinationCity) {
    return 14; // Intra-city metro haul average
  }
  const orig = KENYA_CITIES.find((c) => c.name === originCity);
  const dest = KENYA_CITIES.find((c) => c.name === destinationCity);
  if (!orig || !dest) return 45;

  const R = 6371;
  const dLat = toRadians(dest.lat - orig.lat);
  const dLon = toRadians(dest.lon - orig.lon);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(orig.lat)) *
      Math.cos(toRadians(dest.lat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightKm = R * c;
  // Kenyan road winding factor ~1.22x
  return Math.max(12, Math.round(straightKm * 1.22));
}

export function recommendHubForOrigin(originCity: string, originArea: string): HubName {
  const areaLower = originArea.toLowerCase();
  if (
    originCity === 'Nairobi' &&
    (areaLower.includes('embakasi') ||
      areaLower.includes('south') ||
      areaLower.includes('donholm') ||
      areaLower.includes('industrial') ||
      areaLower.includes('syokimau'))
  ) {
    return 'Nairobi Embakasi';
  }
  const match = KENYA_CITIES.find((c) => c.name === originCity);
  return match ? match.defaultHub : 'Nairobi Westlands';
}

export function calculateInstantQuote(input: QuoteInput): QuoteBreakdown {
  const sizeMeta = PROPERTY_SIZE_META[input.propertySize];
  const serviceMeta = SERVICE_TYPE_META[input.serviceType];
  const packingMeta = PACKING_TIER_META[input.packingTier];

  const distanceKm = estimateKenyaHighwayDistanceKm(input.originCity, input.destinationCity);
  const baseFeeKes = Math.round((sizeMeta.baseFeeKes * serviceMeta.multiplier) / 100) * 100;

  // First 15km included in base dispatch.
  // Metro/short-haul (< 75km) scales linearly; inter-county corridors (>= 75km)
  // use a dedicated highway mobilization floor + tapered per-km rate so routes such
  // as Nairobi -> Naivasha, Nakuru, Meru, Kisii, Eldoret, Kisumu, Kakamega, Mombasa,
  // Kilifi & Malindi align around ~40k (1BR), ~70k (2BR), and ~90k (3BR).
  const chargeableKm = Math.max(0, distanceKm - 15);
  let distanceFeeKes = 0;

  if (distanceKm >= 75 && input.originCity !== input.destinationCity) {
    const extraHighwayKm = distanceKm - 75;
    const corridorTierMap: Record<PropertySize, { base: number; perKm: number }> = {
      bedsitter: { base: 13500, perKm: 10 },
      '1_bedroom': { base: 17800, perKm: 12 },
      '2_bedroom': { base: 35500, perKm: 18 },
      '3_bedroom': { base: 42000, perKm: 20 },
      '4_plus_villa': { base: 54000, perKm: 26 },
      small_office: { base: 42000, perKm: 20 },
      enterprise_floor: { base: 68000, perKm: 32 },
    };
    const tier = corridorTierMap[input.propertySize];
    distanceFeeKes = Math.round((tier.base + extraHighwayKm * tier.perKm) / 100) * 100;
  } else {
    const perKmRate =
      input.propertySize === '4_plus_villa' || input.propertySize === 'enterprise_floor'
        ? 145
        : input.propertySize === '3_bedroom' || input.propertySize === 'small_office'
          ? 125
          : 95;
    distanceFeeKes = Math.round((chargeableKm * perKmRate) / 100) * 100;
  }

  const packingFeeKes = Math.round((sizeMeta.basePackingKes * packingMeta.factor) / 100) * 100;

  // Stair access fees when floor > 0 and no elevator
  const originStairCost = !input.hasElevatorOrigin && input.originFloor > 0 ? input.originFloor * 1200 : 0;
  const destStairCost = !input.hasElevatorDest && input.destinationFloor > 0 ? input.destinationFloor * 1200 : 0;
  const accessFeeKes = originStairCost + destStairCost;

  // Climate-controlled storage at Embakasi yard (KES 650/day)
  const storageFeeKes = input.storageDays > 0 ? Math.round(input.storageDays * 650) : 0;

  // Add-on services
  const extrasTotal = input.extraServices.reduce((sum, key) => {
    const found = EXTRA_SERVICES_META.find((item) => item.key === key);
    return sum + (found ? found.priceKes : 0);
  }, 0);

  // Basic transit indemnity (1.5% of base) + optional Plus cover already in extras
  const insuranceFeeKes = Math.round((baseFeeKes * 0.02) / 100) * 100;

  const estimatedTotalKes =
    baseFeeKes +
    distanceFeeKes +
    packingFeeKes +
    accessFeeKes +
    storageFeeKes +
    insuranceFeeKes +
    extrasTotal;

  return {
    distanceKm,
    baseFeeKes,
    distanceFeeKes,
    packingFeeKes,
    accessFeeKes,
    storageFeeKes,
    insuranceFeeKes,
    estimatedTotalKes,
    recommendedTruck: sizeMeta.truck,
    recommendedCrew: sizeMeta.crew,
    estimatedDurationHours:
      distanceKm > 120
        ? `${Math.max(1, Math.round(distanceKm / 65))} – ${Math.max(2, Math.round(distanceKm / 55) + 4)} hrs`
        : sizeMeta.durationHours,
    recommendedHub: recommendHubForOrigin(input.originCity, input.originArea),
  };
}

export function formatKes(amount: number): string {
  return `KES ${Math.round(amount).toLocaleString('en-KE')}`;
}

export function generateReferenceCode(prefix: 'FCH-Q' | 'FM'): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${suffix}`;
}

export function getDefaultInventoryTemplate(propertySize: PropertySize): DraftInventoryItem[] {
  const common: DraftInventoryItem[] = [
    { localId: 'def-1', name: '3-Seater Sofa & Cushions', room: 'Living Room', quantity: 1, fragile: false },
    { localId: 'def-2', name: 'Smart TV (Boxed & Crated)', room: 'Living Room', quantity: 1, fragile: true },
    { localId: 'def-3', name: 'Double-Door Refrigerator', room: 'Kitchen', quantity: 1, fragile: true },
    { localId: 'def-4', name: 'Kitchen Glassware & Cookware Cartons', room: 'Kitchen', quantity: 4, fragile: true },
    { localId: 'def-5', name: 'Queen Bed Frame & Mattress', room: 'Master Bedroom', quantity: 1, fragile: false },
  ];

  if (propertySize === 'small_office' || propertySize === 'enterprise_floor') {
    return [
      { localId: 'off-1', name: 'Workstation Desks & Pedestals', room: 'Main Floor', quantity: 10, fragile: false },
      { localId: 'off-2', name: 'Monitors & Docking Stations (Anti-Static)', room: 'IT & Hardware', quantity: 12, fragile: true },
      { localId: 'off-3', name: 'Ergonomic Task Chairs', room: 'Main Floor', quantity: 10, fragile: false },
      { localId: 'off-4', name: 'Labeled Archive & Finance Bins', room: 'Records Room', quantity: 14, fragile: false },
      { localId: 'off-5', name: 'Conference Table & Boardroom Glass', room: 'Boardroom', quantity: 1, fragile: true },
    ];
  }

  if (propertySize === '3_bedroom' || propertySize === '4_plus_villa') {
    return [
      ...common,
      { localId: 'def-6', name: '6-Seater Dining Table & Chairs', room: 'Dining', quantity: 1, fragile: false },
      { localId: 'def-7', name: 'Wardrobe Hanging Boxes', room: 'Bedrooms', quantity: 6, fragile: false },
      { localId: 'def-8', name: 'Framed Mirrors & Wall Art', room: 'Hallway', quantity: 4, fragile: true },
    ];
  }

  return common;
}
