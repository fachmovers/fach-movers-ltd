import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { PropertySize, ServiceType } from '../types/moving';
import { CORE_SERVICES, getServiceBySlug } from '../data/servicesData';
import { formatKes } from '../lib/quoteEngine';

interface ServicesPageProps {
  serviceSlug?: string | null;
  onNavigatePath: (path: string) => void;
  onStartQuoteForService: (serviceType: ServiceType, propertySize: PropertySize) => void;
  onBookService: (serviceType: ServiceType, propertySize: PropertySize) => void;
}

export function ServicesPage({
  serviceSlug,
  onNavigatePath,
  onStartQuoteForService,
  onBookService,
}: ServicesPageProps) {
  const detail = serviceSlug ? getServiceBySlug(serviceSlug) : undefined;

  if (detail) {
    return (
      <div className="bg-slate-50 min-h-[calc(100vh-4rem)]">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
          <button
            type="button"
            onClick={() => onNavigatePath('/services')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Moving Services
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#B45309] mb-2">
                  {detail.code}. {detail.kicker}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  {detail.title}
                </h1>
                <p className="mt-4 text-base text-slate-600 leading-relaxed">
                  {detail.description}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 space-y-5">
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">Starting Rate</span>
                    <span className="mt-1 font-mono tabular-nums font-semibold text-slate-900 block">
                      {formatKes(detail.startingKes)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Crew Size</span>
                    <span className="mt-1 font-medium text-slate-900 block">
                      {detail.crewRange}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Fleet Spec</span>
                    <span className="mt-1 font-medium text-slate-900 block">
                      {detail.fleetSpec}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onStartQuoteForService(detail.quoteServiceType, detail.quotePropertySize)
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer"
                  >
                    Calculate Instant Quote
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onBookService(detail.quoteServiceType, detail.quotePropertySize)
                    }
                    className="px-5 py-3 text-sm font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors cursor-pointer"
                  >
                    Book This Division
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 min-h-[300px]">
              <img
                src={detail.imagePath}
                alt={detail.imageAlt}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top lg:h-full"
              />
            </div>
          </div>
        </section>

        {/* Deliverables */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
              Standard Operational Deliverables
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {detail.deliverables.map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Execution Workflow + FAQs */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
              Four-Stage Execution Workflow
            </h2>
            <div className="divide-y divide-slate-200">
              {detail.processSteps.map((st) => (
                <div key={st.step} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#B45309] pt-0.5">
                    {st.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{st.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
                Common Questions
              </h2>
              <div className="space-y-5">
                {detail.faqs.map((faq) => (
                  <div key={faq.q}>
                    <h3 className="text-xs font-semibold text-slate-900">{faq.q}</h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                Goods-in-Transit Cover Included
              </div>
              <button
                type="button"
                onClick={() => onNavigatePath('/pricing')}
                className="text-xs font-semibold text-slate-900 hover:text-[#102A5C] cursor-pointer"
              >
                View Full Rate Card
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Services Directory (/services)
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#B45309] mb-2">
            Eight Specialized Divisions
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Moving, Packing & Freight Divisions
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Explore every Fach Movers service across residential, corporate, furniture rigging, long-distance county corridors, and commercial freight.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CORE_SERVICES.map((svc) => (
            <article
              key={svc.slug}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-200">
                  <img
                    src={svc.imagePath}
                    alt={svc.imageAlt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs text-slate-500 mb-1.5">
                    {svc.code} · {svc.kicker}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {svc.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {svc.summary}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
                <span className="text-xs font-mono tabular-nums text-slate-700">
                  From {formatKes(svc.startingKes)}
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigatePath(`/services/${svc.slug}`)}
                    className="text-xs font-semibold text-slate-900 hover:text-[#102A5C] cursor-pointer"
                  >
                    Inspect Division
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onStartQuoteForService(svc.quoteServiceType, svc.quotePropertySize)
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] hover:text-[#D97706] cursor-pointer"
                  >
                    Quote <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
