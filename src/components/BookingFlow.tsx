import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  DraftInventoryItem,
  HubName,
  PackingTier,
  PropertySize,
  QuoteInput,
  ServiceType,
  TimeWindow,
} from '../types/moving';
import {
  calculateInstantQuote,
  formatKes,
  getDefaultInventoryTemplate,
  HUB_DETAILS,
  KENYA_CITIES,
  PACKING_TIER_META,
  PROPERTY_SIZE_META,
  SERVICE_TYPE_META,
} from '../lib/quoteEngine';
import { signInWithGoogle } from '../lib/firebase';
import { createMoveBooking, ensureUserProfile } from '../lib/movingService';

interface BookingFlowProps {
  initialQuoteInput: QuoteInput;
  sourceQuoteId?: string | null;
  sourceQuoteRef?: string | null;
  user: User | null;
  onBackToHome: () => void;
  onBookingComplete: (bookingRef: string) => void;
}

const TIME_WINDOWS: TimeWindow[] = [
  '07:30 AM - 10:30 AM',
  '11:00 AM - 02:00 PM',
  '02:30 PM - 05:30 PM',
];

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

export function BookingFlow({
  initialQuoteInput,
  sourceQuoteId,
  sourceQuoteRef,
  user,
  onBackToHome,
  onBookingComplete,
}: BookingFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [quoteInput, setQuoteInput] = useState<QuoteInput>(initialQuoteInput);
  const breakdown = useMemo(() => calculateInstantQuote(quoteInput), [quoteInput]);

  const [hubAssigned, setHubAssigned] = useState<HubName>(breakdown.recommendedHub);
  const [moveDate, setMoveDate] = useState<string>(getTomorrowIsoDate());
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('07:30 AM - 10:30 AM');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');

  const [items, setItems] = useState<DraftInventoryItem[]>(() =>
    getDefaultInventoryTemplate(initialQuoteInput.propertySize)
  );
  const [newItemName, setNewItemName] = useState('');
  const [newItemRoom, setNewItemRoom] = useState('Living Room');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemFragile, setNewItemFragile] = useState(false);

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('+254 7');
  const [paymentMode, setPaymentMode] = useState<'survey_first' | 'deposit_lock'>('deposit_lock');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingRef: string;
    depositKes: number;
  } | null>(null);

  const addDraftItem = () => {
    const trimmed = newItemName.trim();
    if (!trimmed) return;
    setItems((prev) => [
      ...prev,
      {
        localId: `custom-${Date.now()}`,
        name: trimmed.slice(0, 100),
        room: newItemRoom.trim().slice(0, 60) || 'General',
        quantity: Math.min(200, Math.max(1, newItemQty)),
        fragile: newItemFragile,
      },
    ]);
    setNewItemName('');
    setNewItemQty(1);
    setNewItemFragile(false);
  };

  const removeDraftItem = (localId: string) => {
    setItems((prev) => prev.filter((item) => item.localId !== localId));
  };

  const validateStep1 = (): boolean => {
    if (quoteInput.originArea.trim().length < 2 || quoteInput.destinationArea.trim().length < 2) {
      setFormError('Please specify both pickup and destination estates or street names.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const validateStep2 = (): boolean => {
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(moveDate)) {
      setFormError('Please choose a valid moving date.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleConfirmBooking = async () => {
    setFormError(null);
    const cleanPhone = customerPhone.trim();
    if (cleanPhone.length < 7) {
      setFormError('Enter a valid Kenyan phone number (e.g. +254 712 345 678) so our dispatch lead can reach you.');
      return;
    }

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        const cred = await signInWithGoogle();
        activeUser = cred.user;
      }

      const finalName = customerName.trim() || activeUser.displayName || 'Fach Customer';
      const finalEmail = customerEmail.trim() || activeUser.email || 'customer@fachmovers.com';

      await ensureUserProfile(activeUser, hubAssigned);

      const depositPaidKes =
        paymentMode === 'deposit_lock'
          ? Math.round(breakdown.estimatedTotalKes * 0.2)
          : 0;

      const result = await createMoveBooking({
        uid: activeUser.uid,
        quoteId: sourceQuoteId || undefined,
        quoteRef: sourceQuoteRef || '',
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: cleanPhone,
        serviceType: quoteInput.serviceType,
        propertySize: quoteInput.propertySize,
        originCity: quoteInput.originCity,
        originArea: quoteInput.originArea,
        destinationCity: quoteInput.destinationCity,
        destinationArea: quoteInput.destinationArea,
        hubAssigned,
        moveDate,
        timeWindow,
        packingTier: quoteInput.packingTier,
        originFloor: quoteInput.originFloor,
        destinationFloor: quoteInput.destinationFloor,
        hasElevatorOrigin: quoteInput.hasElevatorOrigin,
        hasElevatorDest: quoteInput.hasElevatorDest,
        distanceKm: breakdown.distanceKm,
        estimatedTotalKes: breakdown.estimatedTotalKes,
        depositPaidKes,
        specialInstructions,
        initialItems: items,
      });

      setConfirmedBooking({
        bookingRef: result.bookingRef,
        depositKes: depositPaidKes,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to finalize booking.';
      if (!msg.includes('popup-closed-by-user')) {
        setFormError('Could not save your booking. Please confirm your Google sign-in and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
          <div className="flex items-center gap-3 text-emerald-700 mb-4">
            <CheckCircle2 className="w-7 h-7 shrink-0" />
            <span className="text-xs font-semibold">
              Reservation Recorded · {hubAssigned} Hub
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold text-slate-900">
            Your move is scheduled
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Reference <span className="font-mono font-semibold text-slate-900">{confirmedBooking.bookingRef}</span> is now active in your Customer Dashboard along with your room-by-room inventory checklist.
          </p>

          <dl className="mt-6 border-y border-slate-200 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Route</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {quoteInput.originCity} ({quoteInput.originArea}) → {quoteInput.destinationCity} ({quoteInput.destinationArea})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Move Date & Arrival</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-900">
                {moveDate} · {timeWindow}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Total Estimate</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                {formatKes(breakdown.estimatedTotalKes)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Slot Allocation</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-900">
                {confirmedBooking.depositKes > 0
                  ? `Priority Lock (${formatKes(confirmedBooking.depositKes)})`
                  : 'Survey Confirmation First'}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onBookingComplete(confirmedBooking.bookingRef)}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer"
            >
              Open Customer Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onBackToHome}
              className="px-4 py-3 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Fach Movers
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Schedule Your Relocation
            </h1>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1.5">
            {[
              { id: 1 as const, label: '01. Route' },
              { id: 2 as const, label: '02. Schedule' },
              { id: 3 as const, label: '03. Inventory' },
              { id: 4 as const, label: '04. Confirm' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id < step) setStep(s.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  step === s.id
                    ? 'bg-[#102A5C] text-white'
                    : step > s.id
                      ? 'text-slate-900 hover:bg-slate-100 cursor-pointer'
                      : 'text-slate-400 cursor-default'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Booking Step Panel */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {formError && (
              <div className="mb-6 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {formError}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Route, Volume & Dispatch Hub
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Confirm pickup and delivery neighborhoods so we assign the nearest fleet yard.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-xs font-semibold text-slate-700">
                    Relocation Type
                    <select
                      value={quoteInput.serviceType}
                      onChange={(e) =>
                        setQuoteInput({
                          ...quoteInput,
                          serviceType: e.target.value as ServiceType,
                        })
                      }
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    >
                      {(Object.keys(SERVICE_TYPE_META) as ServiceType[]).map((k) => (
                        <option key={k} value={k}>
                          {SERVICE_TYPE_META[k].label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate-700">
                    Property / Office Size
                    <select
                      value={quoteInput.propertySize}
                      onChange={(e) => {
                        const nextSize = e.target.value as PropertySize;
                        setQuoteInput({ ...quoteInput, propertySize: nextSize });
                      }}
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    >
                      {(Object.keys(PROPERTY_SIZE_META) as PropertySize[]).map((k) => (
                        <option key={k} value={k}>
                          {PROPERTY_SIZE_META[k].label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate-700">
                    Pickup City
                    <select
                      value={quoteInput.originCity}
                      onChange={(e) =>
                        setQuoteInput({ ...quoteInput, originCity: e.target.value })
                      }
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    >
                      {KENYA_CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate-700">
                    Pickup Street / Estate / Apartment
                    <input
                      type="text"
                      maxLength={160}
                      value={quoteInput.originArea}
                      onChange={(e) =>
                        setQuoteInput({ ...quoteInput, originArea: e.target.value })
                      }
                      placeholder="e.g. Westlands, General Mathenge Rd"
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    />
                  </label>

                  <label className="block text-xs font-semibold text-slate-700">
                    Destination City
                    <select
                      value={quoteInput.destinationCity}
                      onChange={(e) =>
                        setQuoteInput({ ...quoteInput, destinationCity: e.target.value })
                      }
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    >
                      {KENYA_CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-slate-700">
                    Destination Street / Estate / Building
                    <input
                      type="text"
                      maxLength={160}
                      value={quoteInput.destinationArea}
                      onChange={(e) =>
                        setQuoteInput({ ...quoteInput, destinationArea: e.target.value })
                      }
                      placeholder="e.g. Kilimani, Riara Road"
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    />
                  </label>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">
                    Preferred Dispatch Hub
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {HUB_DETAILS.map((hub) => (
                      <button
                        key={hub.name}
                        type="button"
                        onClick={() => setHubAssigned(hub.name)}
                        className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          hubAssigned === hub.name
                            ? 'border-[#102A5C] bg-blue-50/50 ring-1 ring-[#102A5C]'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-900">
                            {hub.name}
                          </span>
                          {hubAssigned === hub.name && (
                            <Check className="w-3.5 h-3.5 text-[#D97706]" />
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">{hub.address}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep1()) setStep(2);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer"
                  >
                    Continue to Schedule
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Move Date, Arrival Window & Packing
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Choose your dispatch window and note any gate codes or building loading rules.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-xs font-semibold text-slate-700">
                    Preferred Moving Date
                    <div className="relative mt-1.5">
                      <input
                        type="date"
                        min={getTomorrowIsoDate()}
                        value={moveDate}
                        onChange={(e) => setMoveDate(e.target.value)}
                        className="block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono"
                      />
                    </div>
                  </label>

                  <label className="block text-xs font-semibold text-slate-700">
                    Packing Protection Tier
                    <select
                      value={quoteInput.packingTier}
                      onChange={(e) =>
                        setQuoteInput({
                          ...quoteInput,
                          packingTier: e.target.value as PackingTier,
                        })
                      }
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    >
                      {(Object.keys(PACKING_TIER_META) as PackingTier[]).map((t) => (
                        <option key={t} value={t}>
                          {PACKING_TIER_META[t].label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">
                    Crew Arrival Window
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {TIME_WINDOWS.map((win) => (
                      <button
                        key={win}
                        type="button"
                        onClick={() => setTimeWindow(win)}
                        className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          timeWindow === win
                            ? 'border-[#102A5C] bg-[#102A5C] text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <Calendar className="w-4 h-4 mb-1.5 opacity-80" />
                        <div className="text-xs font-mono tabular-nums font-semibold">
                          {win}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block text-xs font-semibold text-slate-700">
                  Gate Access, Estate Rules & Special Handling Notes
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="e.g. Service elevator booked 8 AM – 1 PM; fragile glass dining table; basement clearance 3.2m."
                    className="mt-1.5 block w-full p-3 bg-white border border-slate-300 rounded-lg text-sm"
                  />
                </label>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep2()) setStep(3);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer"
                  >
                    Continue to Inventory
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Room-by-Room Packing Checklist
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Pre-load major furniture and fragile crates. You can update packing progress anytime from your dashboard.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setItems(getDefaultInventoryTemplate(quoteInput.propertySize))
                    }
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Reset to Typical Checklist
                  </button>
                </div>

                {/* Add Item Row */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <input
                    type="text"
                    maxLength={100}
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Item (e.g. Dining Table)"
                    className="sm:col-span-5 h-10 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={newItemRoom}
                    onChange={(e) => setNewItemRoom(e.target.value)}
                    placeholder="Room"
                    className="sm:col-span-3 h-10 px-3 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(Number(e.target.value) || 1)}
                    aria-label="Quantity"
                    className="sm:col-span-2 h-10 px-3 bg-white border border-slate-300 rounded-lg text-xs font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={addDraftItem}
                    className="sm:col-span-2 h-10 inline-flex items-center justify-center gap-1 bg-[#102A5C] text-white text-xs font-semibold rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                  <label className="sm:col-span-12 flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={newItemFragile}
                      onChange={(e) => setNewItemFragile(e.target.checked)}
                      className="w-4 h-4 accent-[#102A5C]"
                    />
                    Mark as fragile (requires bubble-crating & top-load placement)
                  </label>
                </div>

                {/* Items List */}
                {items.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-slate-300 rounded-lg text-xs text-slate-500">
                    No inventory items added yet. Add items above or continue to let our survey coordinator catalog on site.
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                    {items.map((item) => (
                      <div
                        key={item.localId}
                        className="px-4 py-3 flex items-center justify-between gap-4 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="text-slate-400 mx-2">·</span>
                          <span className="text-slate-600">{item.room}</span>
                          {item.fragile && (
                            <>
                              <span className="text-slate-400 mx-2">·</span>
                              <span className="font-medium text-[#B45309]">Fragile</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="font-mono tabular-nums text-slate-700">
                            ×{item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeDraftItem(item.localId)}
                            className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer"
                  >
                    Continue to Confirmation
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Contact Details & Dispatch Lock
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {user
                      ? `Signed in as ${user.email}. Confirm your Kenyan mobile contact to finalize.`
                      : 'We will prompt a quick Google sign-in on confirmation so your booking syncs to your private Customer Dashboard.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-xs font-semibold text-slate-700">
                    Contact Name
                    <input
                      type="text"
                      maxLength={120}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name"
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">
                    Kenyan Mobile / WhatsApp Number
                    <input
                      type="tel"
                      maxLength={32}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+254 712 345 678"
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono"
                    />
                  </label>
                  <label className="sm:col-span-2 block text-xs font-semibold text-slate-700">
                    Email for Waybill & Receipt
                    <input
                      type="email"
                      maxLength={160}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@company.co.ke"
                      className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                    />
                  </label>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">
                    Reservation Option
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('deposit_lock')}
                      className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                        paymentMode === 'deposit_lock'
                          ? 'border-[#102A5C] bg-blue-50/50 ring-1 ring-[#102A5C]'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          Priority Crew Slot Lock (20% Deposit)
                        </span>
                        {paymentMode === 'deposit_lock' && (
                          <Check className="w-4 h-4 text-[#D97706]" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                        {formatKes(Math.round(breakdown.estimatedTotalKes * 0.2))} booking lock · Confirmed immediately
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMode('survey_first')}
                      className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                        paymentMode === 'survey_first'
                          ? 'border-[#102A5C] bg-blue-50/50 ring-1 ring-[#102A5C]'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          Book Virtual / On-Site Survey First
                        </span>
                        {paymentMode === 'survey_first' && (
                          <Check className="w-4 h-4 text-[#D97706]" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                        KES 0 due now · Finalize after walk-through
                      </p>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmBooking}
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {submitting
                      ? 'Confirming Reservation...'
                      : user
                        ? 'Confirm Move Booking'
                        : 'Sign In with Google & Confirm Booking'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Summary Rail */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5 lg:sticky lg:top-24">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs font-medium text-[#B45309]">Booking Summary</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {PROPERTY_SIZE_META[quoteInput.propertySize].label}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {SERVICE_TYPE_META[quoteInput.serviceType].label}
              </p>
            </div>

            <dl className="space-y-3 text-xs border-b border-slate-200 pb-4">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Route</dt>
                <dd className="text-right font-medium text-slate-900">
                  {quoteInput.originCity} → {quoteInput.destinationCity}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Distance</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {breakdown.distanceKm} km
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Dispatch Yard</dt>
                <dd className="font-medium text-slate-900">{hubAssigned}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Date & Slot</dt>
                <dd className="text-right font-mono tabular-nums text-slate-900">
                  {moveDate}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Fleet & Crew</dt>
                <dd className="text-right font-medium text-slate-900">
                  {breakdown.recommendedCrew} movers · {breakdown.recommendedTruck}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Checklist Items</dt>
                <dd className="font-mono tabular-nums text-slate-900 flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-slate-400" />
                  {items.length} entries
                </dd>
              </div>
            </dl>

            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Estimated Total
                </span>
                <span className="font-display text-2xl font-bold font-mono tabular-nums text-slate-900">
                  {formatKes(breakdown.estimatedTotalKes)}
                </span>
              </div>
              {sourceQuoteRef && (
                <p className="mt-1.5 text-[11px] font-mono text-slate-500">
                  Linked Quote: {sourceQuoteRef}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
