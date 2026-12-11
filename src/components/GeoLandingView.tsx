import { ArrowRight, CheckCircle2, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { GeoLandingPage } from '../data/geoPagesData';
import type { PropertySize, ServiceType } from '../types/moving';

interface GeoLandingViewProps {
  page: GeoLandingPage;
  onStartQuote: (preset: {
    originCity: string;
    originArea: string;
    destinationCity: string;
    destinationArea: string;
    serviceType: ServiceType;
    propertySize: PropertySize;
  }) => void;
  onBookNow: (preset: {
    originCity: string;
    originArea: string;
    destinationCity: string;
    destinationArea: string;
    serviceType: ServiceType;
    propertySize: PropertySize;
  }) => void;
  onNavigatePath: (path: string) => void;
}

export function GeoLandingView({
  page,
  onStartQuote,
  onBookNow,
  onNavigatePath,
}: GeoLandingViewProps) {
  const preset = {
    originCity: page.originCity,
    originArea: page.originArea,
    destinationCity: page.destinationCity,
    destinationArea: page.destinationArea,
    serviceType: page.defaultServiceType,
    propertySize: page.defaultPropertySize,
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)]">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#B45309] mb-2">
                {page.regionLabel} · Dispatch Hub: {page.hubAssigned}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                {page.headline}
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
                {page.intro}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartQuote(preset)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
              >
                Calculate Instant {page.originCity} Quote
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onBookNow(preset)}
                className="px-5 py-3 text-sm font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] cursor-pointer"
              >
                Book Crew Now
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B1426] text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#FFB400] mb-3">
                <MapPin className="w-4 h-4" />
                Active Estates & Corridors Covered
              </div>
              <h2 className="font-display text-xl font-bold">
                {page.title} Dispatch Zones
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-200">
                {page.neighborhoods.map((area) => (
                  <div key={area} className="truncate">
                    · {area}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-200 font-mono tabular-nums">
                <Phone className="w-4 h-4 text-[#FFB400]" />
                +254 704 440 831
              </div>
              <span className="text-slate-400">info@fachmovers.com</span>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {page.highlights.map((h) => (
            <div
              key={h.title}
              className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-3.5"
            >
              <CheckCircle2 className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{h.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{h.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rates + FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Starting Rates for {page.title}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                  <th className="py-3 px-5">Move Size</th>
                  <th className="py-3 px-5">Crew & Truck</th>
                  <th className="py-3 px-5 text-right">Starting Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {page.startingRates.map((r) => (
                  <tr key={r.size}>
                    <td className="py-3.5 px-5 font-semibold text-slate-900">{r.size}</td>
                    <td className="py-3.5 px-5 text-slate-600">{r.crew}</td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {r.rateKes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
              Regional FAQs
            </h2>
            <div className="space-y-4">
              {page.faqs.map((faq) => (
                <div key={faq.q}>
                  <h3 className="text-xs font-semibold text-slate-900">{faq.q}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Insured & Vetted Crew
            </span>
            <button
              type="button"
              onClick={() => onNavigatePath('/blog')}
              className="font-semibold text-slate-900 hover:text-[#102A5C] cursor-pointer"
            >
              Read Relocation Guides
            </button>
          </div>
        </div>
      </section>

      {/* Kenyan City Cross-Navigation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-xs font-semibold text-slate-900 mb-3">
            Explore Fach Movers Across Other Kenyan Cities
          </h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {[
              { label: 'Best Movers in Kenya', path: '/best-movers-in-kenya' },
              { label: 'Nairobi', path: '/movers-in-nairobi' },
              { label: 'Mombasa', path: '/movers-in-mombasa' },
              { label: 'Eldoret', path: '/movers-in-eldoret' },
              { label: 'Kisumu', path: '/movers-in-kisumu' },
              { label: 'Nakuru', path: '/movers-in-nakuru' },
              { label: 'Kitengela', path: '/movers-in-kitengela' },
              { label: 'Thika & Ruiru', path: '/movers-in-thika' },
              { label: 'Naivasha', path: '/movers-in-naivasha' },
              { label: 'Nanyuki & Nyeri', path: '/movers-in-nanyuki' },
              { label: 'Machakos', path: '/movers-in-machakos' },
              { label: 'Kilifi & Malindi', path: '/movers-in-kilifi' },
            ]
              .filter((c) => c.path !== `/${page.slug}`)
              .map((c) => (
                <a
                  key={c.path}
                  href={c.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath(c.path);
                  }}
                  className="text-[#102A5C] hover:text-[#B45309] font-medium underline-offset-2 hover:underline"
                >
                  {c.label}
                </a>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
