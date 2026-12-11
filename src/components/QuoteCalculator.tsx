import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  ExtraServiceKey,
  PackingTier,
  PropertySize,
  QuoteBreakdown,
  QuoteInput,
  ServiceType,
} from '../types/moving';
import {
  calculateInstantQuote,
  EXTRA_SERVICES_META,
  formatKes,
  KENYA_CITIES,
  PACKING_TIER_META,
  PROPERTY_SIZE_META,
  SERVICE_TYPE_META,
} from '../lib/quoteEngine';
import { signInWithGoogle } from '../lib/firebase';
import { saveQuoteToFirestore } from '../lib/movingService';

interface QuoteCalculatorProps {
  quoteInput: QuoteInput;
  onChangeQuoteInput: (next: QuoteInput) => void;
  user: User | null;
  onProceedToBooking: (input: QuoteInput, breakdown: QuoteBreakdown) => void;
  onOpenDashboardQuotes: () => void;
}

export function QuoteCalculator({
  quoteInput,
  onChangeQuoteInput,
  user,
  onProceedToBooking,
  onOpenDashboardQuotes,
}: QuoteCalculatorProps) {
  const [saving, setSaving] = useState(false);
  const [savedRef, setSavedRef] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const breakdown = useMemo(() => calculateInstantQuote(quoteInput), [quoteInput]);

  const originCityObj = useMemo(
    () => KENYA_CITIES.find((c) => c.name === quoteInput.originCity) || KENYA_CITIES[0],
    [quoteInput.originCity]
  );

  const destCityObj = useMemo(
    () => KENYA_CITIES.find((c) => c.name === quoteInput.destinationCity) || KENYA_CITIES[0],
    [quoteInput.destinationCity]
  );

  const updateField = <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) => {
    setSavedRef(null);
    setSaveError(null);
    onChangeQuoteInput({ ...quoteInput, [key]: value });
  };

  const toggleExtraService = (key: ExtraServiceKey) => {
    setSavedRef(null);
    const exists = quoteInput.extraServices.includes(key);
    const nextExtras = exists
      ? quoteInput.extraServices.filter((item) => item !== key)
      : [...quoteInput.extraServices, key].slice(0, 8);
    onChangeQuoteInput({ ...quoteInput, extraServices: nextExtras });
  };

  const handleSaveQuote = async () => {
    setSaveError(null);
    setSaving(true);
    try {
      let currentUser = user;
      if (!currentUser) {
        const cred = await signInWithGoogle();
        currentUser = cred.user;
      }
      const refCode = await saveQuoteToFirestore(currentUser.uid, quoteInput, breakdown);
      setSavedRef(refCode);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save quote right now.';
      if (!msg.includes('popup-closed-by-user')) {
        setSaveError('Sign in with Google to save this itemized quote to your dashboard.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSavedRef(null);
    setSaveError(null);
    onChangeQuoteInput({
      serviceType: 'residential',
      propertySize: '2_bedroom',
      originCity: 'Nairobi',
      originArea: 'Westlands',
      destinationCity: 'Nairobi',
      destinationArea: 'Kilimani',
      originFloor: 2,
      destinationFloor: 1,
      hasElevatorOrigin: true,
      hasElevatorDest: false,
      packingTier: 'white_glove',
      storageDays: 0,
      extraServices: ['furniture_assembly'],
    });
  };

  const extrasTotal = quoteInput.extraServices.reduce((sum, key) => {
    const found = EXTRA_SERVICES_META.find((item) => item.key === key);
    return sum + (found ? found.priceKes : 0);
  }, 0);

  return (
    <section
      id="quote-calculator"
      className="py-20 bg-white border-y border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#B45309] mb-2">
              02. Transparent Kenya Rate Engine
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Instant Itemized Quote Calculator
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Configure your route, home or office volume, floor access, and packing protection for a binding-ready KES estimate in seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 self-start px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Estimate
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Configuration Column */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step A: Service Type */}
            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">
                1. Relocation Category
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(SERVICE_TYPE_META) as ServiceType[]).map((typeKey) => {
                  const meta = SERVICE_TYPE_META[typeKey];
                  const active = quoteInput.serviceType === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => {
                        const nextSize =
                          typeKey === 'corporate' && !quoteInput.propertySize.includes('office') && quoteInput.propertySize !== 'enterprise_floor'
                            ? 'small_office'
                            : typeKey === 'residential' && (quoteInput.propertySize === 'small_office' || quoteInput.propertySize === 'enterprise_floor')
                              ? '2_bedroom'
                              : quoteInput.propertySize;
                        onChangeQuoteInput({
                          ...quoteInput,
                          serviceType: typeKey,
                          propertySize: nextSize,
                        });
                        setSavedRef(null);
                      }}
                      className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white border-[#102A5C] ring-1 ring-[#102A5C]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {meta.label}
                        </span>
                        {active && <Check className="w-4 h-4 text-[#D97706] shrink-0" />}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                        {meta.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step B: Origin & Destination */}
            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  2. Pickup & Drop-off Route
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  Est. Highway Distance: {breakdown.distanceKm} km
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Pickup */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Origin City / County
                    <select
                      value={quoteInput.originCity}
                      onChange={(e) => {
                        const city = e.target.value;
                        const cityMeta = KENYA_CITIES.find((c) => c.name === city);
                        onChangeQuoteInput({
                          ...quoteInput,
                          originCity: city,
                          originArea: cityMeta?.sampleAreas[0] || 'Central',
                        });
                        setSavedRef(null);
                      }}
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#102A5C]"
                    >
                      {KENYA_CITIES.map((city) => (
                        <option key={city.name} value={city.name}>
                          {city.name} ({city.county})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">
                    Estate / Street / Building
                    <input
                      type="text"
                      maxLength={120}
                      value={quoteInput.originArea}
                      onChange={(e) => updateField('originArea', e.target.value)}
                      placeholder="e.g. Westlands, Brookside Drive"
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#102A5C]"
                    />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {originCityObj.sampleAreas.slice(0, 4).map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => updateField('originArea', area)}
                        className={`px-2 py-1 text-xs rounded border transition-colors cursor-pointer ${
                          quoteInput.originArea === area
                            ? 'bg-[#102A5C] text-white border-[#102A5C]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Drop-off */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Destination City / County
                    <select
                      value={quoteInput.destinationCity}
                      onChange={(e) => {
                        const city = e.target.value;
                        const cityMeta = KENYA_CITIES.find((c) => c.name === city);
                        onChangeQuoteInput({
                          ...quoteInput,
                          destinationCity: city,
                          destinationArea: cityMeta?.sampleAreas[0] || 'Central',
                        });
                        setSavedRef(null);
                      }}
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#102A5C]"
                    >
                      {KENYA_CITIES.map((city) => (
                        <option key={city.name} value={city.name}>
                          {city.name} ({city.county})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">
                    Estate / Street / Building
                    <input
                      type="text"
                      maxLength={120}
                      value={quoteInput.destinationArea}
                      onChange={(e) => updateField('destinationArea', e.target.value)}
                      placeholder="e.g. Kilimani, Argwings Kodhek"
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#102A5C]"
                    />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {destCityObj.sampleAreas.slice(0, 4).map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => updateField('destinationArea', area)}
                        className={`px-2 py-1 text-xs rounded border transition-colors cursor-pointer ${
                          quoteInput.destinationArea === area
                            ? 'bg-[#102A5C] text-white border-[#102A5C]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Step C: Property Volume & Floor Access */}
            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  3. Property Size & Inventory Volume
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(Object.keys(PROPERTY_SIZE_META) as PropertySize[]).map((sizeKey) => {
                    const meta = PROPERTY_SIZE_META[sizeKey];
                    const active = quoteInput.propertySize === sizeKey;
                    return (
                      <button
                        key={sizeKey}
                        type="button"
                        onClick={() => updateField('propertySize', sizeKey)}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#102A5C] text-white border-[#102A5C]'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-semibold">{meta.shortLabel}</div>
                        <div
                          className={`mt-1 text-[11px] font-mono tabular-nums ${
                            active ? 'text-[#FFB400]' : 'text-slate-500'
                          }`}
                        >
                          {meta.crew} crew
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Origin Floor Level
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-900">
                      {quoteInput.originFloor === 0 ? 'Ground' : `Floor ${quoteInput.originFloor}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease origin floor"
                      onClick={() =>
                        updateField('originFloor', Math.max(0, quoteInput.originFloor - 1))
                      }
                      className="w-10 h-10 flex items-center justify-center bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <Minus className="w-4 h-4 text-slate-700" />
                    </button>
                    <button
                      type="button"
                      aria-label="Increase origin floor"
                      onClick={() =>
                        updateField('originFloor', Math.min(35, quoteInput.originFloor + 1))
                      }
                      className="w-10 h-10 flex items-center justify-center bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-slate-700" />
                    </button>
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none ml-2">
                      <input
                        type="checkbox"
                        checked={quoteInput.hasElevatorOrigin}
                        onChange={(e) => updateField('hasElevatorOrigin', e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 accent-[#102A5C]"
                      />
                      Service Lift Available
                    </label>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Destination Floor Level
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-900">
                      {quoteInput.destinationFloor === 0
                        ? 'Ground'
                        : `Floor ${quoteInput.destinationFloor}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease destination floor"
                      onClick={() =>
                        updateField(
                          'destinationFloor',
                          Math.max(0, quoteInput.destinationFloor - 1)
                        )
                      }
                      className="w-10 h-10 flex items-center justify-center bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <Minus className="w-4 h-4 text-slate-700" />
                    </button>
                    <button
                      type="button"
                      aria-label="Increase destination floor"
                      onClick={() =>
                        updateField(
                          'destinationFloor',
                          Math.min(35, quoteInput.destinationFloor + 1)
                        )
                      }
                      className="w-10 h-10 flex items-center justify-center bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-slate-700" />
                    </button>
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none ml-2">
                      <input
                        type="checkbox"
                        checked={quoteInput.hasElevatorDest}
                        onChange={(e) => updateField('hasElevatorDest', e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 accent-[#102A5C]"
                      />
                      Service Lift Available
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Step D: Packing Tier & Optional Storage */}
            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  4. Packing & Protection Tier
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.keys(PACKING_TIER_META) as PackingTier[]).map((tierKey) => {
                    const meta = PACKING_TIER_META[tierKey];
                    const active = quoteInput.packingTier === tierKey;
                    return (
                      <button
                        key={tierKey}
                        type="button"
                        onClick={() => updateField('packingTier', tierKey)}
                        className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-white border-[#102A5C] ring-1 ring-[#102A5C]'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {meta.label}
                          </span>
                          {active && <Check className="w-4 h-4 text-[#D97706] shrink-0" />}
                        </div>
                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                          {meta.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold text-slate-800">
                    Add-On Rigging, Mounting & Care
                  </h4>
                  <span className="text-xs text-slate-500">Optional specialists</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EXTRA_SERVICES_META.map((extra) => {
                    const selected = quoteInput.extraServices.includes(extra.key);
                    return (
                      <button
                        key={extra.key}
                        type="button"
                        onClick={() => toggleExtraService(extra.key)}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-amber-50/80 border-[#D97706] text-slate-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="pr-2">
                          <div className="text-xs font-semibold">{extra.label}</div>
                          <div className="text-[11px] text-slate-500">{extra.note}</div>
                        </div>
                        <div className="text-xs font-mono tabular-nums font-medium shrink-0">
                          +{formatKes(extra.priceKes)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="storage-days-range"
                    className="text-xs font-semibold text-slate-800"
                  >
                    Temporary Embakasi Climate Storage
                  </label>
                  <span className="text-xs font-mono tabular-nums text-slate-900">
                    {quoteInput.storageDays === 0
                      ? 'Direct Same-Move Delivery'
                      : `${quoteInput.storageDays} days (${formatKes(breakdown.storageFeeKes)})`}
                  </span>
                </div>
                <input
                  id="storage-days-range"
                  type="range"
                  min={0}
                  max={60}
                  step={1}
                  value={quoteInput.storageDays}
                  onChange={(e) => updateField('storageDays', Number(e.target.value))}
                  className="w-full accent-[#102A5C] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Right Live Breakdown Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-[#0B1426] text-white rounded-xl p-6 sm:p-8 border border-[#16284A]">
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/15">
                <div>
                  <p className="text-xs font-medium text-[#FFB400]">
                    Live Itemized Estimate
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    {quoteInput.originCity} ({quoteInput.originArea || 'Central'}) →{' '}
                    {quoteInput.destinationCity} ({quoteInput.destinationArea || 'Central'})
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-300 whitespace-nowrap">
                  {breakdown.distanceKm} km
                </span>
              </div>

              {/* Fleet & Crew Allocation */}
              <div className="py-5 border-b border-slate-800 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Assigned Fleet</span>
                  <span className="mt-1 font-semibold text-white block">
                    {breakdown.recommendedTruck}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Crew & Duration</span>
                  <span className="mt-1 font-semibold text-white font-mono tabular-nums block">
                    {breakdown.recommendedCrew} movers · {breakdown.estimatedDurationHours}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Dispatch Hub</span>
                  <span className="mt-1 font-medium text-slate-200 block">
                    {breakdown.recommendedHub}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Protection Level</span>
                  <span className="mt-1 font-medium text-slate-200 block">
                    {PACKING_TIER_META[quoteInput.packingTier].label}
                  </span>
                </div>
              </div>

              {/* Line-by-line KES breakdown */}
              <dl className="py-5 space-y-3 text-sm border-b border-slate-800">
                <div className="flex items-center justify-between text-slate-300">
                  <dt>Base Crew & Enclosed Truck</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {formatKes(breakdown.baseFeeKes)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <dt>Highway Distance Freight ({breakdown.distanceKm} km)</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {formatKes(breakdown.distanceFeeKes)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <dt>Packing Materials & Labor</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {formatKes(breakdown.packingFeeKes)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <dt>Stair & Floor Access Handling</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {formatKes(breakdown.accessFeeKes)}
                  </dd>
                </div>
                {breakdown.storageFeeKes > 0 && (
                  <div className="flex items-center justify-between text-slate-300">
                    <dt>Climate Storage ({quoteInput.storageDays} days)</dt>
                    <dd className="font-mono tabular-nums text-white">
                      {formatKes(breakdown.storageFeeKes)}
                    </dd>
                  </div>
                )}
                {extrasTotal > 0 && (
                  <div className="flex items-center justify-between text-slate-300">
                    <dt>Selected Add-On Specialists ({quoteInput.extraServices.length})</dt>
                    <dd className="font-mono tabular-nums text-white">
                      {formatKes(extrasTotal)}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between text-slate-300">
                  <dt>Standard Goods-in-Transit Indemnity</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {formatKes(breakdown.insuranceFeeKes)}
                  </dd>
                </div>
              </dl>

              {/* Total */}
              <div className="py-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-slate-300">
                    Estimated Total
                  </span>
                  <span className="font-display text-3xl sm:text-4xl font-bold font-mono tabular-nums text-[#FFB400]">
                    {formatKes(breakdown.estimatedTotalKes)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Includes fuel, vetted crew, quilted blankets, and itemized labeling. Confirmed upon optional virtual or on-site survey.
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onProceedToBooking(quoteInput, breakdown)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Book Move at This Rate
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveQuote}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-[#102A5C] border border-[#1D3E7A] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <BookmarkCheck className="w-4 h-4" />
                  {saving
                    ? 'Saving Quote...'
                    : user
                      ? 'Save Quote to My Dashboard'
                      : 'Sign In & Save Quote'}
                </button>
              </div>

              {savedRef && (
                <div className="mt-4 p-3.5 rounded-lg bg-emerald-950/70 border border-emerald-700/60 text-xs text-emerald-200 flex items-center justify-between gap-3">
                  <div>
                    Saved under <span className="font-mono font-semibold">{savedRef}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenDashboardQuotes}
                    className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-2 cursor-pointer shrink-0"
                  >
                    View <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {saveError && (
                <p className="mt-3 text-xs text-[#FFB400]">{saveError}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
