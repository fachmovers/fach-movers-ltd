import {
  BLOG_ARTICLES_PART_1,
  BLOG_CATEGORIES,
  type BlogArticle,
  type BlogCategory,
} from './blogDataPart1';

export type { BlogArticle, BlogCategory };
export { BLOG_CATEGORIES };

const BLOG_ARTICLES_PART_2: BlogArticle[] = [
  {
    slug: 'the-complete-apartment-moving-checklist',
    title: 'The Complete Apartment Moving Checklist for Kenyan Renters',
    categorySlug: 'house-relocation',
    categoryName: 'House Relocation',
    publishedDate: 'October 30, 2026',
    readTime: '6 min read',
    excerpt:
      'Everything renters need to coordinate—from deposit inspection photos and elevator padding to utility disconnection and move-in cleaning.',
    relatedServiceSlug: 'residential-moving',
    sections: [
      {
        heading: 'Before Loading Starts',
        paragraphs: [
          'Walk through the empty apartment with your caretaker and take timestamped photos of walls, taps, and cabinetry to safeguard your security deposit.',
        ],
        bullets: [
          'Confirm service lift reservation window with apartment caretaker',
          'Empty and unplug washing machine; lock drum transit bolts if retained',
          'Check balcony planters, shoe racks, and DSQ storage rooms',
        ],
      },
    ],
  },
  {
    slug: 'how-to-choose-reliable-furniture-movers-in-nairobi',
    title: 'How to Choose Reliable Furniture Movers in Nairobi',
    categorySlug: 'furniture-transportation',
    categoryName: 'Furniture Transportation',
    publishedDate: 'October 30, 2026',
    readTime: '5 min read',
    excerpt:
      'Avoid joint cracks and upholstery tears when transporting single heavy pieces, showroom orders, or hardwood heirlooms across Nairobi.',
    relatedServiceSlug: 'furniture-removal-transportation',
    sections: [
      {
        heading: 'Hydraulic Tailgates & E-Track Strapping',
        paragraphs: [
          'When lifting a 150 kg mahogany sideboard or double-door fridge, manual lifting off a high flatbed is where accidents happen. Choose a Nairobi furniture mover equipped with hydraulic tail-lifts and internal truck wall strapping rails.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-prepare-your-office-for-relocation',
    title: 'How to Prepare Your Office for Relocation: Staff & IT Checklist',
    categorySlug: 'office-moving',
    categoryName: 'Office Moving',
    publishedDate: 'October 30, 2026',
    readTime: '6 min read',
    excerpt:
      'Keep employees aligned and IT assets protected during an office move with clear staff crate instructions and cable-tagging standards.',
    relatedServiceSlug: 'office-corporate-relocation',
    sections: [
      {
        heading: '72-Hour Pre-Move Staff Brief',
        paragraphs: [
          'Ask each employee to clear personal desk items into a labeled crate, coil monitor power cables in a zip bag taped to the stand, and back up local workstation files before Friday 4 PM.',
        ],
        bullets: [
          'Assign one floor captain per department',
          'Seal HR and finance cabinets or transfer to tamper-evident archive bins',
          'Confirm internet fiber activation at the new building 48 hours prior',
        ],
      },
    ],
  },
  {
    slug: 'common-mistakes-hiring-moving-companies',
    title: '7 Common Mistakes People Make When Hiring Moving Companies',
    categorySlug: 'moving-tips',
    categoryName: 'Moving Tips',
    publishedDate: 'October 30, 2026',
    readTime: '6 min read',
    excerpt:
      'From booking purely on the lowest phone quote to forgetting floor-access details, avoid these seven expensive moving-day pitfalls.',
    relatedServiceSlug: 'residential-moving',
    sections: [
      {
        heading: 'Why Lowest Verbal Quotes Often Cost More',
        paragraphs: [
          'Unverified operators quote artificially low to win the call, then arrive with an undersized truck requiring two trips—or charge unplanned stair fees mid-load. Always lock a transparent, itemized quote covering distance, volume, and floor access.',
        ],
        bullets: [
          'Mistake 1: Skipping an inventory list or virtual survey',
          'Mistake 2: Booking end-of-month moves only 24 hours in advance',
          'Mistake 3: Using open trucks during rainy seasons',
          'Mistake 4: Failing to verify estate gate pass rules early',
        ],
      },
    ],
  },
  {
    slug: 'moving-house-in-kenya-step-by-step-guide',
    title: 'Moving House in Kenya: A Step-by-Step Guide from Quote to Unpack',
    categorySlug: 'house-relocation',
    categoryName: 'House Relocation',
    publishedDate: 'October 30, 2026',
    readTime: '7 min read',
    excerpt:
      'Follow the exact four-stage workflow—Instant Quote, Room Inventory, Sealed Dispatch, and Unpack Setup—for calm Kenyan home moves.',
    relatedServiceSlug: 'residential-moving',
    sections: [
      {
        heading: 'Stage 1 to 4 Overview',
        paragraphs: [
          'Modern relocations shouldn’t rely on guesswork. Start with an online itemized quote, pre-load major rooms into your digital packing checklist, coordinate a morning arrival window, and let our crew reassemble beds and clear used cartons before sign-off.',
        ],
      },
    ],
  },
  {
    slug: 'best-practices-fragile-and-valuable-items',
    title: 'Best Practices for Moving Fragile, Glass & High-Value Items',
    categorySlug: 'packing-storage',
    categoryName: 'Packing & Storage',
    publishedDate: 'October 30, 2026',
    readTime: '6 min read',
    excerpt:
      'How specialized crews crate OLED TVs, chandeliers, frameless mirrors, fine china, and upright pianos without micro-fractures.',
    relatedServiceSlug: 'specialised-moving-solutions',
    sections: [
      {
        heading: 'TVs, Mirrors & Artwork Always Travel Upright',
        paragraphs: [
          'Never lay a flat-screen television or large mirror flat on top of boxes—highway bumps flex the center of the glass. Use custom upright foam-lined crates strapped vertically against the truck bulkhead.',
        ],
      },
    ],
  },
  {
    slug: 'long-distance-moving-services-in-kenya-what-to-expect',
    title: 'Long-Distance Moving Services in Kenya: What to Expect',
    categorySlug: 'moving-across-kenya',
    categoryName: 'Moving Across Kenya',
    publishedDate: 'October 30, 2026',
    readTime: '6 min read',
    excerpt:
      'Understand transit schedules, cargo sealing, interim Embakasi storage, and cross-county delivery windows across Kenya.',
    relatedServiceSlug: 'long-distance-relocation',
    sections: [
      {
        heading: 'Dedicated Truck vs Consolidated Corridor Transit',
        paragraphs: [
          'Full 2-to-4 bedroom households typically book a dedicated enclosed truck with guaranteed next-day arrival. Smaller studio loads along Nairobi–Mombasa or Nairobi–Kisumu can save substantially via scheduled consolidated runs.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-compare-moving-company-quotations',
    title: 'How to Compare Moving Company Quotations Apples-to-Apples',
    categorySlug: 'moving-costs',
    categoryName: 'Moving Costs',
    publishedDate: 'October 30, 2026',
    readTime: '5 min read',
    excerpt:
      'Spot missing line items—like cartons, carpenter disassembly, stair handling, and transit cover—when reviewing competing quotes.',
    relatedServiceSlug: 'packing-unpacking',
    sections: [
      {
        heading: 'Five Line Items Every Valid Quote Must State',
        paragraphs: [
          'Two quotes can differ by KES 8,000 simply because one excludes packing materials and bed assembly. Always compare truck size, crew count, carton allowance, access fees, and goods-in-transit indemnity side by side.',
        ],
      },
    ],
  },
  {
    slug: 'moving-to-a-new-home-in-nairobi-essential-checklist',
    title: 'Moving to a New Home in Nairobi: Essential First-Week Checklist',
    categorySlug: 'nairobi-moving',
    categoryName: 'Nairobi Moving',
    publishedDate: 'October 30, 2026',
    readTime: '5 min read',
    excerpt:
      'Settling into Westlands, Kilimani, Karen, or Kitengela? Set up utilities, security biometrics, waste collection, and local services smoothly.',
    relatedServiceSlug: 'residential-moving',
    sections: [
      {
        heading: 'First 48 Hours in Your New Estate',
        paragraphs: [
          'Register household members and domestic staff at the estate gate office, test hot-water timers and inverter changeovers, and schedule carton debris sweep once unpacking finishes.',
        ],
      },
    ],
  },
  {
    slug: 'commercial-relocation-how-businesses-minimise-disruption',
    title: 'Commercial Relocation: How Kenyan Businesses Minimise Disruption',
    categorySlug: 'logistics',
    categoryName: 'Logistics',
    publishedDate: 'October 30, 2026',
    readTime: '6 min read',
    excerpt:
      'Lessons from retail chains, medical clinics, and corporate offices that moved premises overnight or over a weekend without halting revenue.',
    relatedServiceSlug: 'commercial-moving',
    sections: [
      {
        heading: 'Phased Migration & Off-Peak Execution',
        paragraphs: [
          'Decommission non-essential archives and storage bays mid-week, then shift active point-of-sale counters, medical equipment, and client-facing workstations over a scheduled Saturday night or Sunday dispatch window.',
        ],
      },
    ],
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  ...BLOG_ARTICLES_PART_1,
  ...BLOG_ARTICLES_PART_2,
];

export function getBlogArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((a) => a.slug === slug);
}

export function getBlogCategoryBySlug(slug: string): BlogCategory | undefined {
  return BLOG_CATEGORIES.find((c) => c.slug === slug);
}
