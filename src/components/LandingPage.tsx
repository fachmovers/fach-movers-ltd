import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { QuoteBreakdown, QuoteInput, ServiceType } from '../types/moving';
import { HUB_DETAILS } from '../lib/quoteEngine';
import { QuoteCalculator } from './QuoteCalculator';

interface LandingPageProps {
  quoteInput: QuoteInput;
  onChangeQuoteInput: (next: QuoteInput) => void;
  user: User | null;
  onProceedToBooking: (input: QuoteInput, breakdown: QuoteBreakdown) => void;
  onOpenDashboard: () => void;
  onSelectServiceAndQuote: (serviceType: ServiceType) => void;
  onNavigatePath: (path: string) => void;
}

function ResilientPhoto({
  src,
  alt,
  className,
  fallbackTitle,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 flex flex-col items-center justify-center p-8 text-center ${className || ''}`}
      >
        <Truck className="w-10 h-10 text-[#FFB400] mb-3" />
        <span className="text-sm font-medium text-slate-200">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const CLIENT_OUTCOMES = [
  {
    quote:
      'We relocated our 3-bedroom residence from Lavington to Nyali over a single weekend. Every mirror, TV, and oak dining chair arrived in the exact condition it was wrapped.',
    author: 'Wanjiku Kamau',
    role: 'Homeowner · Lavington to Nyali, Mombasa',
    metric: '520 km · 0 damaged items',
  },
  {
    quote:
      'Fach Movers migrated 28 workstations and two server racks between Westlands and Upper Hill between Friday 6 PM and Sunday afternoon, allowing our team to log in Monday at 8 AM.',
    author: 'Brian Ochieng',
    role: 'Operations Director, Rift Valley FinTech Ltd · Nairobi',
    metric: '28 desks · 0 hrs business downtime',
  },
  {
    quote:
      'Their instant quote matched our final invoice to the shilling after the quick video walk-through, and the Embakasi crew handled our fourth-floor walk-up with zero fuss.',
    author: 'Amina Hassan',
    role: 'Branch Administrator, Coastal Medical Supplies · Mombasa',
    metric: '4th-floor walk-up · 5.5 hrs completion',
  },
];

export function LandingPage({
  quoteInput,
  onChangeQuoteInput,
  user,
  onProceedToBooking,
  onOpenDashboard,
  onSelectServiceAndQuote,
  onNavigatePath,
}: LandingPageProps) {
  const scrollToCalculator = () => {
    const el = document.getElementById('quote-calculator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="bg-[#0B1426] text-white border-b border-[#16284A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Proposition */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium text-[#FFB400] mb-4">
                  Nairobi · Mombasa · Kitengela · Licensed Kenyan Freight & Relocation Carrier
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
                  Relocation engineered for{' '}
                  <span className="text-[#FFB400]">zero damage and exact arrival.</span>
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Fach Movers & Logistics handles residential villas, corporate offices, and cross-county freight across Kenya using hydraulic-tailgate enclosed trucks, quilted blanket protection, and real-time move tracking.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToCalculator}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Calculate Instant Quote
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white border border-white/25 rounded-lg hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {user ? 'Open Customer Dashboard' : 'Track an Existing Move'}
                </button>
              </div>
            </div>

            {/* Right Media Carrier */}
            <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-white/15 min-h-[320px] lg:min-h-[460px]">
              <ResilientPhoto
                src="/assets/web/hero-fleet.webp"
                alt="Fach Movers uniformed crew hoisting a custom timber crate up the loading ramp of an enclosed box truck"
                fallbackTitle="Fach Movers Enclosed Fleet & Crew"
                priority
                className="w-full h-full object-cover object-center lg:h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1426]/90 via-[#0B1426]/30 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <p className="text-xs font-medium text-[#FFB400]">
                  Hydraulic-Tailgate Enclosed Fleet · GPS Tracked
                </p>
                <p className="mt-1 text-sm text-slate-200 max-w-md">
                  Weather-sealed box trucks with custom strapping rails, clean moving blankets, and vetted uniformed teams.
                </p>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Proof Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-white/15 bg-[#101E38] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-white/15">
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#FFB400]">
                12,400+
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Completed residential & corporate moves since 2018
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                4 Hubs
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Westlands, Embakasi, Mombasa & Kitengela dispatch yards
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#FFB400]">
                99.4%
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Zero-claim transit rate with full goods-in-transit cover
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                47 Counties
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Dedicated intra-city and long-distance highway coverage
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Core Capabilities (Asymmetric Bento Grid) */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#B45309] mb-2">
            01. Relocation Capabilities
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Structured moving divisions for every scale
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Every division operates with specialized rigging gear, itemized room labeling, and dedicated shift supervisors.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card 1: Residential (7 cols) */}
          <article className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden border-b border-slate-200">
              <ResilientPhoto
                src="/assets/web/residential-wrap.webp"
                alt="Fach Movers uniformed specialists in white gloves stretch-wrapping a living room sofa beside branded moving cartons"
                fallbackTitle="Residential & White-Glove Packing"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-2">
                  Apartments · Townhouses · Gated Villas
                </p>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  01. Residential & White-Glove Home Moves
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  Full-service packing with double-walled cartons, wardrobe hangers, quilted furniture blankets, bed disassembly/reassembly, and room-by-room placement at your new address.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigatePath('/services/residential-moving')}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Division Details
                </button>
                <button
                  type="button"
                  onClick={() => onSelectServiceAndQuote('residential')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-[#102A5C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Estimate Home Move
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>

          {/* Card 2: Corporate (5 cols) */}
          <article className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-200">
              <ResilientPhoto
                src="/assets/web/corporate-office.webp"
                alt="Corporate office relocation using anti-static IT crates and labeled archive bins"
                fallbackTitle="Corporate & IT Relocation"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-2">
                  Offices · Clinics · Commercial Floors
                </p>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  02. Corporate & IT Infrastructure Relocation
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  After-hours and weekend business migrations with anti-static monitor crates, server rack rigging, indexed archive bins, and floor-plan desk placement.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigatePath('/services/office-corporate-relocation')}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Division Details
                </button>
                <button
                  type="button"
                  onClick={() => onSelectServiceAndQuote('corporate')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-[#102A5C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Estimate Office Move
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>

          {/* Card 3: Long-Distance Kenya Freight (12 cols split) */}
          <article className="lg:col-span-12 bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 aspect-[16/9] lg:aspect-auto overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-200">
              <ResilientPhoto
                src="/assets/web/street-dispatch.webp"
                alt="Fach Movers crew in high-visibility vests loading wrapped furniture and cartons into an enclosed box truck in Kenya"
                fallbackTitle="Long-Distance Inter-County Transit"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-2">
                  Nairobi ↔ Mombasa · Kisumu · Eldoret · Nakuru · Meru · Malindi
                </p>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  03. Long-Distance Inter-County & Coastal Transit
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Dedicated single-client trucks or scheduled runs connecting Nairobi with Mombasa, Kisumu, Eldoret, Nakuru, Naivasha, Meru, Kakamega, Kisii, Kilifi, and Malindi. Every long-haul load is seal-numbered at origin and tracked in your customer dashboard until final sign-off.
                </p>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-100 text-xs text-slate-700">
                  <div>
                    <span className="font-semibold text-slate-900 block">
                      Weather-Sealed Cargo Bays
                    </span>
                    <span className="text-slate-500">
                      Protected against highway rain and coastal humidity
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900 block">
                      Embakasi Climate Storage
                    </span>
                    <span className="text-slate-500">
                      Optional 1 to 365-day holding between lease handovers
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigatePath('/services/long-distance-relocation')}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Division Details
                </button>
                <button
                  type="button"
                  onClick={() => onSelectServiceAndQuote('long_distance')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-[#102A5C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Calculate Highway Quote
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Section 02: Instant Quote Calculator */}
      <QuoteCalculator
        quoteInput={quoteInput}
        onChangeQuoteInput={onChangeQuoteInput}
        user={user}
        onProceedToBooking={onProceedToBooking}
        onOpenDashboardQuotes={onOpenDashboard}
      />

      {/* Section 03: Regional Dispatch Hubs & Verified Client Outcomes */}
      <section id="hubs" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Hubs */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#B45309] mb-2">
              03. Physical Dispatch Network
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Four regional yards across Kenya
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Our crews dispatch directly from regional hubs in Nairobi, Mombasa, and Kitengela to keep arrival times tight and avoid deadhead transit surcharges.
            </p>

            <div className="mt-6 space-y-3">
              {HUB_DETAILS.map((hub) => (
                <div
                  key={hub.name}
                  className="bg-white border border-slate-200 rounded-xl p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {hub.name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                        {hub.address}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {hub.coverage} · <span className="font-mono tabular-nums">{hub.dispatchHours}</span>
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 bg-[#0B1426] text-white rounded-xl p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#FFB400] font-medium">
                  24/7 Dispatch & Survey Desk
                </p>
                <p className="mt-1 text-base font-mono tabular-nums font-semibold">
                  +254 704 440 831
                </p>
                <p className="text-xs text-slate-400">info@fachmovers.com</p>
              </div>
              <Phone className="w-6 h-6 text-[#FFB400] shrink-0" />
            </div>
          </div>

          {/* Client Outcomes */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#B45309] mb-2">
              Verified Relocation Outcomes
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              How Kenyan households & teams move with Fach
            </h2>
            <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 bg-white">
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-200">
                <ResilientPhoto
                  src="/assets/web/crew-checklist.webp"
                  alt="Fach Movers crew lead reviewing the digital relocation inventory checklist with homeowners"
                  fallbackTitle="Crew Lead Inventory Verification"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="px-5 py-3 flex items-center justify-between gap-3 text-xs text-slate-600">
                <span className="font-medium text-slate-900">
                  Pre-Move & Post-Unload Inventory Sign-Off
                </span>
                <span className="font-mono text-[11px] text-[#B45309] font-medium shrink-0">
                  Zero-Dispute Handover
                </span>
              </div>
            </div>
            <div className="mt-4 space-y-4">
              {CLIENT_OUTCOMES.map((item) => (
                <blockquote
                  key={item.author}
                  className="bg-white border border-slate-200 rounded-xl p-6"
                >
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    "{item.quote}"
                  </p>
                  <footer className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">{item.author}</span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="text-slate-600">{item.role}</span>
                    </div>
                    <span className="font-mono tabular-nums font-medium text-emerald-700">
                      {item.metric}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>

            <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-slate-900 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Need a formal corporate procurement quote?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Save any calculation in your Customer Dashboard for instant PDF printouts and booking conversion.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                Customer Portal
              </button>
            </div>
          </div>
        </div>

        {/* Nationwide City Coverage Directory */}
        <div className="mt-14 pt-12 border-t border-slate-200">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#B45309] mb-1">
                Nationwide Service Coverage · All 47 Counties
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Dedicated Moving Routes Across Major Kenyan Cities
              </h2>
            </div>
            <a
              href="/best-movers-in-kenya"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePath('/best-movers-in-kenya');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102A5C] hover:text-[#B45309] shrink-0"
            >
              Why Fach Ranks #1 in Kenya
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { city: 'Nairobi Movers', sub: 'Westlands, Kilimani, Karen, Embakasi', path: '/movers-in-nairobi' },
              { city: 'Mombasa Movers', sub: 'Nyali, Kizingo, Tudor, Bamburi', path: '/movers-in-mombasa' },
              { city: 'Eldoret Movers', sub: 'Elgon View, Pioneer, Kapsoya, Annex', path: '/movers-in-eldoret' },
              { city: 'Kisumu Movers', sub: 'Milimani, Riat Hills, Mamboleo, CBD', path: '/movers-in-kisumu' },
              { city: 'Nakuru Movers', sub: 'Milimani, Section 58, Naka, London', path: '/movers-in-nakuru' },
              { city: 'Kitengela Movers', sub: 'Milimani, Acacia, Athi River, Syokimau', path: '/movers-in-kitengela' },
              { city: 'Thika & Ruiru Movers', sub: 'Section 9, Ngoingwa, Tatu City, Juja', path: '/movers-in-thika' },
              { city: 'Nanyuki & Mt. Kenya', sub: 'Muthaiga, Likii, Nyeri & Meru', path: '/movers-in-nanyuki' },
              { city: 'Naivasha Movers', sub: 'Moi South Lake, Kayole, Mirera', path: '/movers-in-naivasha' },
              { city: 'Machakos Movers', sub: 'Miwani, Mutituni, Kangundo Rd', path: '/movers-in-machakos' },
              { city: 'Kilifi & Malindi Movers', sub: 'Bofa Beach, Watamu, Casuarina', path: '/movers-in-kilifi' },
              { city: 'Inter-County Freight', sub: 'All 47 Counties · Sealed Highway Runs', path: '/long-distance-movers-kenya' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePath(item.path);
                }}
                className="bg-white border border-slate-200 hover:border-[#FFB400] rounded-xl p-4 transition-colors group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 group-hover:text-[#102A5C]">
                    {item.city}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#B45309] shrink-0" />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 truncate">{item.sub}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
