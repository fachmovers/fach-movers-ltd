import { ArrowRight, Check } from 'lucide-react';
import type { PropertySize, ServiceType } from '../types/moving';
import {
  formatKes,
  PACKING_TIER_META,
  PROPERTY_SIZE_META,
} from '../lib/quoteEngine';

interface PricingPageProps {
  onOpenCalculator: (size?: PropertySize, service?: ServiceType) => void;
  onBookDirect: (size?: PropertySize, service?: ServiceType) => void;
}

const LONG_DISTANCE_CORRIDORS = [
  { route: 'Nairobi ↔ Naivasha', km: '90 km', sample2Br: 'KES 31,500', sample3Br: 'KES 44,500' },
  { route: 'Nairobi ↔ Nakuru', km: '160 km', sample2Br: 'KES 38,500', sample3Br: 'KES 53,000' },
  { route: 'Nairobi ↔ Nanyuki', km: '195 km', sample2Br: 'KES 41,500', sample3Br: 'KES 57,500' },
  { route: 'Nairobi ↔ Eldoret', km: '310 km', sample2Br: 'KES 52,500', sample3Br: 'KES 72,000' },
  { route: 'Nairobi ↔ Kisumu', km: '345 km', sample2Br: 'KES 56,000', sample3Br: 'KES 76,500' },
  { route: 'Nairobi ↔ Mombasa', km: '485 km', sample2Br: 'KES 69,500', sample3Br: 'KES 94,000' },
];

export function PricingPage({ onOpenCalculator, onBookDirect }: PricingPageProps) {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#B45309] mb-2">
              Transparent Rate Card · 2026
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Clear Kenyan Moving & Relocation Pricing
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Every Fach Movers quotation breaks down fleet tonnage, distance freight, packing materials, and floor access cleanly in Kenyan Shillings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCalculator()}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer self-start shrink-0"
          >
            Open Interactive Calculator
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Standard Intra-City Rate Table */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Intra-City Dispatch Rates (Nairobi, Mombasa & Kitengela)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Base rates include fuel within 15 km, enclosed truck allocation, quilted blankets, and permanent crew.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3.5 px-6">Property / Office Volume</th>
                  <th className="py-3.5 px-6">Allocated Fleet</th>
                  <th className="py-3.5 px-6">Crew & Duration</th>
                  <th className="py-3.5 px-6 text-right">Base Dispatch (KES)</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {(Object.keys(PROPERTY_SIZE_META) as PropertySize[]).map((sizeKey) => {
                  const meta = PROPERTY_SIZE_META[sizeKey];
                  const svc: ServiceType =
                    sizeKey === 'small_office' || sizeKey === 'enterprise_floor'
                      ? 'corporate'
                      : 'residential';
                  return (
                    <tr key={sizeKey} className="hover:bg-slate-50">
                      <td className="py-4 px-6 font-semibold text-slate-900">{meta.label}</td>
                      <td className="py-4 px-6 text-slate-600">{meta.truck}</td>
                      <td className="py-4 px-6 font-mono tabular-nums text-slate-600">
                        {meta.crew} crew · {meta.durationHours}
                      </td>
                      <td className="py-4 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {formatKes(meta.baseFeeKes)}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          onClick={() => onOpenCalculator(sizeKey, svc)}
                          className="font-semibold text-[#B45309] hover:text-[#D97706] cursor-pointer"
                        >
                          Customize
                        </button>
                        <button
                          type="button"
                          onClick={() => onBookDirect(sizeKey, svc)}
                          className="font-semibold text-slate-900 hover:underline cursor-pointer"
                        >
                          Book
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Packing Tiers Comparison */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(
            [
              {
                tier: 'standard' as const,
                audience: 'For self-packed cartons',
                bullets: [
                  'Quilted furniture blankets & stretch wrap',
                  'Loading, E-track strapping & room placement',
                  'Bed frame disassembly & reassembly',
                  '2% standard goods-in-transit indemnity',
                ],
              },
              {
                tier: 'fragile_only' as const,
                audience: 'For glass, art & electronics protection',
                bullets: [
                  'Everything in Standard Protection',
                  'Custom bubble & foam sleeves for TVs & mirrors',
                  'Cellular dish-packs for kitchen glassware',
                  'Anti-static sleeves for monitors & workstations',
                ],
              },
              {
                tier: 'white_glove' as const,
                audience: 'For hands-free full pack & unpack',
                bullets: [
                  'Double-walled kraft boxes supplied & packed',
                  'Wardrobe hanging cartons for closets',
                  'Full room-by-room unpacking onto surfaces',
                  'Same-day collapsed carton & wrap removal',
                ],
              },
            ]
          ).map((plan) => (
            <div
              key={plan.tier}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-[#B45309] font-medium">{plan.audience}</p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {PACKING_TIER_META[plan.tier].label}
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {PACKING_TIER_META[plan.tier].description}
                </p>
                <ul className="mt-5 pt-5 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
                  {plan.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenCalculator('2_bedroom', 'residential')}
                className="mt-6 w-full py-2.5 text-xs font-semibold text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Calculate with This Tier
              </button>
            </div>
          ))}
        </section>

        {/* Inter-County Highway Benchmarks */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Long-Distance Inter-County Highway Estimates
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Sample all-inclusive estimates including Standard Protection and highway distance freight.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3 px-6">Corridor</th>
                  <th className="py-3 px-6">Highway Distance</th>
                  <th className="py-3 px-6 text-right">2-Bedroom Estimate</th>
                  <th className="py-3 px-6 text-right">3-Bedroom Estimate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {LONG_DISTANCE_CORRIDORS.map((row) => (
                  <tr key={row.route} className="hover:bg-slate-50">
                    <td className="py-3.5 px-6 font-semibold text-slate-900">{row.route}</td>
                    <td className="py-3.5 px-6 font-mono tabular-nums text-slate-600">{row.km}</td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums text-slate-900">
                      {row.sample2Br}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {row.sample3Br}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
