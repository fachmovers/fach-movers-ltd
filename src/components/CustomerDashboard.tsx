import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  BookingInventoryItem,
  BookingStatus,
  HubName,
  MoveBooking,
  SavedQuote,
  TimeWindow,
  UserProfile,
} from '../types/moving';
import { formatKes, HUB_DETAILS, PROPERTY_SIZE_META, SERVICE_TYPE_META } from '../lib/quoteEngine';
import { signInWithGoogle, signInWithGoogleRedirect, signOutUser } from '../lib/firebase';
import {
  addInventoryItem,
  adminUpdateDispatch,
  cancelBooking,
  deleteInventoryItem,
  deleteSavedQuote,
  ensureUserProfile,
  isAdminUser,
  rescheduleBooking,
  subscribeAllBookingsAdmin,
  subscribeBookingInventory,
  subscribeUserBookings,
  subscribeUserQuotes,
  toggleInventoryItemPacked,
  updateUserProfile,
} from '../lib/movingService';

type DashboardTab = 'overview' | 'bookings' | 'inventory' | 'quotes' | 'account' | 'dispatch';

interface CustomerDashboardProps {
  user: User | null;
  authReady: boolean;
  onStartNewBooking: () => void;
  onConvertQuoteToBooking: (quote: SavedQuote) => void;
  onOpenCalculator: () => void;
  onOpenAdminPortal?: () => void;
  initialHighlightRef?: string | null;
}

const BOOKING_STEPS: { key: BookingStatus; label: string }[] = [
  { key: 'pending_survey', label: 'Survey Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'crew_assigned', label: 'Crew Assigned' },
  { key: 'packing', label: 'Packing' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'completed', label: 'Completed' },
];

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending_survey: 'Survey Pending',
  confirmed: 'Confirmed',
  crew_assigned: 'Crew Assigned',
  packing: 'Packing Active',
  in_transit: 'In Transit',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const TIME_WINDOWS: TimeWindow[] = [
  '07:30 AM - 10:30 AM',
  '11:00 AM - 02:00 PM',
  '02:30 PM - 05:30 PM',
];

export function CustomerDashboard({
  user,
  authReady,
  onStartNewBooking,
  onConvertQuoteToBooking,
  onOpenCalculator,
  onOpenAdminPortal,
  initialHighlightRef,
}: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [bookings, setBookings] = useState<MoveBooking[]>([]);
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [adminBookings, setAdminBookings] = useState<MoveBooking[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [suggestRedirect, setSuggestRedirect] = useState(false);

  // Selection & Filters
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');

  // Inventory Subcollection
  const [inventoryItems, setInventoryItems] = useState<BookingInventoryItem[]>([]);
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'unpacked' | 'fragile'>('all');
  const [newItemName, setNewItemName] = useState('');
  const [newItemRoom, setNewItemRoom] = useState('Living Room');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemFragile, setNewItemFragile] = useState(false);

  // Reschedule modal/drawer state
  const [editingBooking, setEditingBooking] = useState<MoveBooking | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editWindow, setEditWindow] = useState<TimeWindow>('07:30 AM - 10:30 AM');
  const [editPhone, setEditPhone] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Account form state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileHub, setProfileHub] = useState<HubName>('Nairobi Westlands');
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  // Admin dispatch edit state
  const [dispatchStatus, setDispatchStatus] = useState<Record<string, BookingStatus>>({});
  const [dispatchCrew, setDispatchCrew] = useState<Record<string, string>>({});
  const [dispatchPlate, setDispatchPlate] = useState<Record<string, string>>({});
  const [dispatchHub, setDispatchHub] = useState<Record<string, HubName>>({});
  const [dispatchSavedId, setDispatchSavedId] = useState<string | null>(null);

  const isAdmin = isAdminUser(user);
  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid || !user) {
      setLoadingData(false);
      setBookings([]);
      setQuotes([]);
      setAdminBookings([]);
      return;
    }

    setLoadingData(true);
    ensureUserProfile(user).then((p) => {
      if (p) {
        setProfile(p);
        setProfileName(p.displayName);
        setProfilePhone(p.phone);
        setProfileHub(p.preferredHub);
      }
    });

    const unsubBookings = subscribeUserBookings(uid, (data) => {
      setBookings(data);
      setLoadingData(false);
    });

    const unsubQuotes = subscribeUserQuotes(uid, (data) => {
      setQuotes(data);
    });

    let unsubAdmin: (() => void) | undefined;
    if (isAdmin) {
      unsubAdmin = subscribeAllBookingsAdmin((data) => {
        setAdminBookings(data);
      });
    }

    return () => {
      unsubBookings();
      unsubQuotes();
      if (unsubAdmin) unsubAdmin();
    };
  }, [authReady, uid, isAdmin, user]);

  // Select default booking when bookings load or highlight ref changes
  useEffect(() => {
    if (bookings.length === 0) {
      setSelectedBookingId('');
      return;
    }
    if (initialHighlightRef) {
      const matched = bookings.find((b) => b.bookingRef === initialHighlightRef);
      if (matched) {
        setSelectedBookingId(matched.id);
        return;
      }
    }
    if (!selectedBookingId || !bookings.some((b) => b.id === selectedBookingId)) {
      const active = bookings.find((b) => b.status !== 'cancelled' && b.status !== 'completed');
      setSelectedBookingId(active ? active.id : bookings[0].id);
    }
  }, [bookings, initialHighlightRef, selectedBookingId]);

  // Subscribe to inventory items for selected booking
  useEffect(() => {
    if (!authReady || !uid || !selectedBookingId) {
      setInventoryItems([]);
      return;
    }
    const unsub = subscribeBookingInventory(selectedBookingId, (items) => {
      setInventoryItems(items);
    });
    return () => unsub();
  }, [authReady, uid, selectedBookingId]);

  const activeBookings = useMemo(
    () => bookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled'),
    [bookings]
  );

  const featuredBooking = useMemo(() => {
    if (bookings.length === 0) return null;
    return bookings.find((b) => b.id === selectedBookingId) || activeBookings[0] || bookings[0];
  }, [bookings, selectedBookingId, activeBookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (bookingFilter === 'active' && (b.status === 'completed' || b.status === 'cancelled')) {
        return false;
      }
      if (bookingFilter === 'completed' && b.status !== 'completed') return false;
      if (bookingFilter === 'cancelled' && b.status !== 'cancelled') return false;

      if (bookingSearch.trim()) {
        const q = bookingSearch.toLowerCase();
        return (
          b.bookingRef.toLowerCase().includes(q) ||
          b.originCity.toLowerCase().includes(q) ||
          b.destinationCity.toLowerCase().includes(q) ||
          b.originArea.toLowerCase().includes(q) ||
          b.destinationArea.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, bookingFilter, bookingSearch]);

  const filteredInventory = useMemo(() => {
    return inventoryItems.filter((item) => {
      if (inventoryFilter === 'unpacked') return !item.packed;
      if (inventoryFilter === 'fragile') return item.fragile;
      return true;
    });
  }, [inventoryItems, inventoryFilter]);

  const packedCount = useMemo(
    () => inventoryItems.filter((i) => i.packed).length,
    [inventoryItems]
  );

  const openReschedule = (booking: MoveBooking) => {
    setEditingBooking(booking);
    setEditDate(booking.moveDate);
    setEditWindow(booking.timeWindow);
    setEditPhone(booking.customerPhone);
    setEditNotes(booking.specialInstructions);
  };

  const handleSaveReschedule = async () => {
    if (!editingBooking) return;
    setSavingEdit(true);
    try {
      await rescheduleBooking(editingBooking.id, {
        moveDate: editDate,
        timeWindow: editWindow,
        customerPhone: editPhone,
        specialInstructions: editNotes,
      });
      setEditingBooking(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddInventoryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !selectedBookingId || !newItemName.trim()) return;
    await addInventoryItem(selectedBookingId, uid, {
      name: newItemName,
      room: newItemRoom || 'General',
      quantity: newItemQty,
      fragile: newItemFragile,
    });
    setNewItemName('');
    setNewItemQty(1);
    setNewItemFragile(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    await updateUserProfile(uid, {
      displayName: profileName,
      phone: profilePhone,
      preferredHub: profileHub,
    });
    setProfileSavedMsg('Preferences updated.');
    setTimeout(() => setProfileSavedMsg(null), 3000);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    setSuggestRedirect(false);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const msg = `${code} ${err instanceof Error ? err.message : ''}`.toLowerCase();
      if (msg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (msg.includes('popup-blocked') || msg.includes('popup-closed-by-user')) {
        setAuthError('Google sign-in popup was blocked or closed. Try "Use Redirect Sign-In" below.');
        setSuggestRedirect(true);
      } else {
        setAuthError('Google sign-in could not complete. Try "Use Redirect Sign-In" below.');
        setSuggestRedirect(true);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogleRedirect();
    } catch {
      setAuthError('Unable to start redirect sign-in. Verify domain authorization in Firebase Console.');
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <div className="h-5 w-40 bg-slate-200 rounded animate-pulse" />
          <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-10 w-full bg-slate-200 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
          <p className="text-xs font-medium text-[#B45309] mb-2">
            Fach Movers Customer Portal
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Track your move, saved quotes & packing list
          </h1>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Sign in with your Google account to view live truck assignments, reschedule move dates, manage room-by-room inventory checklists, or convert saved quotes into confirmed bookings.
          </p>

          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer disabled:opacity-60"
            >
              {signingIn ? 'Opening Google Sign-In...' : 'Sign In with Google'}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={signingIn}
              onClick={handleRedirectSignIn}
              className="px-4 py-3 text-xs font-semibold text-[#102A5C] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              Use Redirect Sign-In
            </button>
            <button
              type="button"
              onClick={onOpenCalculator}
              className="px-4 py-3 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Calculate a Quote First
            </button>
          </div>
          {authError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 space-y-1.5">
              <p>{authError}</p>
              {suggestRedirect && (
                <button
                  type="button"
                  onClick={handleRedirectSignIn}
                  className="font-semibold text-[#102A5C] underline cursor-pointer"
                >
                  Try Redirect Sign-In Now
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const tabTitleMap: Record<DashboardTab, string> = {
    overview: 'Overview',
    bookings: 'My Bookings',
    inventory: 'Packing Checklist',
    quotes: 'Saved Quotes',
    account: 'Profile & Hub',
    dispatch: 'Operations Dispatch',
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar Navigation (240px desktop) */}
      <aside className="lg:w-60 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
        <div className="p-4 lg:p-5">
          <div className="pb-4 mb-4 border-b border-slate-100 hidden lg:block">
            <div className="text-xs font-semibold text-slate-900 truncate">
              {profile?.displayName || user.displayName || 'Customer'}
            </div>
            <div className="text-xs text-slate-500 truncate">{user.email}</div>
          </div>

          <nav
            aria-label="Dashboard sections"
            className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0"
          >
            {[
              { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
              { id: 'bookings' as const, label: 'My Bookings', icon: Truck },
              { id: 'inventory' as const, label: 'Packing List', icon: PackageCheck },
              { id: 'quotes' as const, label: 'Saved Quotes', icon: Bookmark },
              { id: 'account' as const, label: 'Profile & Hub', icon: Settings },
              ...(isAdmin
                ? [{ id: 'dispatch' as const, label: 'Dispatch Console', icon: Shield }]
                : []),
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#102A5C] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => signOutUser()}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="flex-1 min-w-0">
        {/* Top Contextual Bar */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Customer Portal</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-slate-900">{tabTitleMap[activeTab]}</span>
          </div>

          <div className="flex items-center gap-2.5">
            {isAdmin && onOpenAdminPortal && (
              <button
                type="button"
                onClick={onOpenAdminPortal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                Open Admin Portal
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCalculator}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Quote
            </button>
            <button
              type="button"
              onClick={onStartNewBooking}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Move Booking
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-8 max-w-6xl space-y-8">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-5">
                  <span className="text-xs text-slate-500">Active Moves</span>
                  <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {activeBookings.length}
                  </div>
                </div>
                <div className="p-5">
                  <span className="text-xs text-slate-500">Saved Quotes</span>
                  <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {quotes.length}
                  </div>
                </div>
                <div className="p-5">
                  <span className="text-xs text-slate-500">Next Dispatch Date</span>
                  <div className="mt-1 font-display text-xl font-bold font-mono tabular-nums text-slate-900">
                    {featuredBooking ? featuredBooking.moveDate : '—'}
                  </div>
                </div>
                <div className="p-5">
                  <span className="text-xs text-slate-500">Checklist Progress</span>
                  <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {inventoryItems.length > 0
                      ? `${packedCount}/${inventoryItems.length}`
                      : '0/0'}
                  </div>
                </div>
              </div>

              {loadingData ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
                  <div className="h-5 w-48 bg-slate-200 rounded animate-pulse" />
                  <div className="h-24 w-full bg-slate-100 rounded animate-pulse" />
                </div>
              ) : !featuredBooking ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <Truck className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    No active move bookings yet
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                    Calculate an instant KES quote or schedule a residential or corporate move to track your crew, truck plate, and packing checklist here.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={onStartNewBooking}
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                    >
                      Schedule Your First Move
                    </button>
                    <button
                      type="button"
                      onClick={onOpenCalculator}
                      className="px-5 py-2.5 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Open Quote Calculator
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900">
                          {featuredBooking.bookingRef}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{SERVICE_TYPE_META[featuredBooking.serviceType].label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{featuredBooking.hubAssigned} Hub</span>
                      </div>
                      <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-slate-900">
                        {featuredBooking.originCity} ({featuredBooking.originArea}) →{' '}
                        {featuredBooking.destinationCity} ({featuredBooking.destinationArea})
                      </h2>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-xs text-slate-500 block">Status</span>
                      <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            featuredBooking.status === 'cancelled'
                              ? 'text-red-600'
                              : featuredBooking.status === 'completed'
                                ? 'text-emerald-600'
                                : 'text-[#D97706]'
                          }`}
                        />
                        {STATUS_LABELS[featuredBooking.status]}
                      </span>
                    </div>
                  </div>

                  {/* Live Move Stepper */}
                  {featuredBooking.status !== 'cancelled' && (
                    <div>
                      <span className="text-xs font-semibold text-slate-700 block mb-3">
                        Relocation Milestone Progress
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                        {BOOKING_STEPS.map((stepObj, idx) => {
                          const currentIdx = BOOKING_STEPS.findIndex(
                            (s) => s.key === featuredBooking.status
                          );
                          const done = idx <= currentIdx;
                          return (
                            <div
                              key={stepObj.key}
                              className={`p-3 rounded-lg border text-xs ${
                                done
                                  ? 'bg-[#102A5C] text-white border-[#102A5C]'
                                  : 'bg-slate-50 text-slate-500 border-slate-200'
                              }`}
                            >
                              <div className="font-mono tabular-nums text-[11px] opacity-75">
                                0{idx + 1}
                              </div>
                              <div className="mt-1 font-medium">{stepObj.label}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Operational Dispatch Details */}
                  <dl className="grid grid-cols-1 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 text-xs">
                    <div>
                      <dt className="text-slate-500">Scheduled Date & Window</dt>
                      <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
                        {featuredBooking.moveDate}
                      </dd>
                      <dd className="text-slate-600 font-mono tabular-nums">
                        {featuredBooking.timeWindow}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Assigned Crew Lead</dt>
                      <dd className="mt-1 font-semibold text-slate-900">
                        {featuredBooking.crewLeadName || 'Assigning 24 hrs prior'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Enclosed Truck Plate</dt>
                      <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
                        {featuredBooking.vehiclePlate || 'Pending dispatch'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Estimated Total / Deposit</dt>
                      <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
                        {formatKes(featuredBooking.estimatedTotalKes)}
                      </dd>
                      <dd className="text-slate-500 font-mono tabular-nums">
                        Paid: {formatKes(featuredBooking.depositPaidKes)}
                      </dd>
                    </div>
                  </dl>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('inventory')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        Manage Packing Checklist ({inventoryItems.length})
                      </button>
                      {['pending_survey', 'confirmed', 'crew_assigned'].includes(
                        featuredBooking.status
                      ) && (
                        <button
                          type="button"
                          onClick={() => openReschedule(featuredBooking)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <CalendarClock className="w-3.5 h-3.5" />
                          Reschedule / Edit Notes
                        </button>
                      )}
                    </div>

                    {['pending_survey', 'confirmed'].includes(featuredBooking.status) && (
                      <button
                        type="button"
                        onClick={() => cancelBooking(featuredBooking.id)}
                        className="text-xs font-medium text-red-700 hover:text-red-800 cursor-pointer"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* BOOKINGS TAB */}
          {activeTab === 'bookings' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search reference, city, or estate..."
                    className="w-full h-10 pl-9 pr-3 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#102A5C]"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
                  {(['all', 'active', 'completed', 'cancelled'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBookingFilter(f)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer transition-colors ${
                        bookingFilter === f
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">
                  No bookings match this filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                        <th className="py-3 px-4">Reference</th>
                        <th className="py-3 px-4">Route</th>
                        <th className="py-3 px-4">Move Date</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {filteredBookings.map((b) => (
                        <tr
                          key={b.id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                            {b.bookingRef}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            <div className="font-medium text-slate-900">
                              {b.originCity} → {b.destinationCity}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {b.originArea} to {b.destinationArea}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {b.moveDate}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-800">
                            {STATUS_LABELS[b.status]}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {formatKes(b.estimatedTotalKes)}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBookingId(b.id);
                                setActiveTab('overview');
                              }}
                              className="font-semibold text-slate-900 hover:text-[#B45309] cursor-pointer"
                            >
                              Track
                            </button>
                            {['pending_survey', 'confirmed', 'crew_assigned'].includes(b.status) && (
                              <button
                                type="button"
                                onClick={() => openReschedule(b)}
                                className="font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                Reschedule
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* INVENTORY CHECKLIST TAB */}
          {activeTab === 'inventory' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Room-by-Room Packing Checklist
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Check off packed cartons and flag fragile pieces for your moving crew.
                  </p>
                </div>

                {bookings.length > 0 && (
                  <select
                    value={selectedBookingId}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                    aria-label="Select booking for inventory"
                    className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900"
                  >
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingRef} · {b.originCity} → {b.destinationCity}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {!selectedBookingId ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Create a move booking first to manage its itemized packing checklist.
                </div>
              ) : (
                <>
                  {/* Add Item Form */}
                  <form
                    onSubmit={handleAddInventoryItem}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-4 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="Item description (e.g. Espresso Machine)"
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
                      className="sm:col-span-2 h-10 px-3 bg-white border border-slate-300 rounded-lg text-xs font-mono tabular-nums"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 h-10 bg-[#102A5C] text-white text-xs font-semibold rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                    >
                      Add Item
                    </button>
                    <label className="sm:col-span-12 flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={newItemFragile}
                        onChange={(e) => setNewItemFragile(e.target.checked)}
                        className="w-4 h-4 accent-[#102A5C]"
                      />
                      Mark fragile
                    </label>
                  </form>

                  {/* Filter + Completion Progress */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {(['all', 'unpacked', 'fragile'] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setInventoryFilter(f)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer ${
                            inventoryFilter === f
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>

                    <div className="text-xs font-mono tabular-nums text-slate-700">
                      {packedCount} of {inventoryItems.length} packed (
                      {inventoryItems.length > 0
                        ? Math.round((packedCount / inventoryItems.length) * 100)
                        : 0}
                      %)
                    </div>
                  </div>

                  {filteredInventory.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
                      No inventory entries match this view.
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                      {filteredInventory.map((item) => (
                        <div
                          key={item.id}
                          className="px-4 py-3 flex items-center justify-between gap-4 text-xs"
                        >
                          <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={item.packed}
                              onChange={(e) =>
                                toggleInventoryItemPacked(
                                  selectedBookingId,
                                  item.id,
                                  e.target.checked
                                )
                              }
                              className="w-4 h-4 accent-[#102A5C] shrink-0"
                            />
                            <div className="truncate">
                              <span
                                className={`font-semibold ${
                                  item.packed
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-900'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="text-slate-400 mx-2">·</span>
                              <span className="text-slate-500">{item.room}</span>
                              {item.fragile && (
                                <>
                                  <span className="text-slate-400 mx-2">·</span>
                                  <span className="font-medium text-[#B45309]">Fragile</span>
                                </>
                              )}
                            </div>
                          </label>

                          <div className="flex items-center gap-4 shrink-0">
                            <span className="font-mono tabular-nums text-slate-700">
                              ×{item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Delete ${item.name}`}
                              onClick={() =>
                                deleteInventoryItem(selectedBookingId, item.id)
                              }
                              className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* SAVED QUOTES TAB */}
          {activeTab === 'quotes' && (
            <div className="space-y-4">
              {quotes.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <Bookmark className="w-7 h-7 text-slate-400 mx-auto mb-3" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    No saved quotes yet
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600">
                    Use the Instant Quote Calculator to estimate a move and save it here for comparison or booking.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenCalculator}
                    className="mt-5 px-4 py-2.5 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                  >
                    Open Quote Calculator
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quotes.map((q) => (
                    <div
                      key={q.id}
                      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-900">
                            {q.referenceCode}
                          </span>
                          <span className="capitalize">Status: {q.status}</span>
                        </div>
                        <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                          {q.originCity} ({q.originArea}) → {q.destinationCity} ({q.destinationArea})
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {PROPERTY_SIZE_META[q.propertySize].label} ·{' '}
                          <span className="font-mono tabular-nums">{q.distanceKm} km</span>
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span className="font-display text-xl font-bold font-mono tabular-nums text-slate-900">
                          {formatKes(q.estimatedTotalKes)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Delete quote ${q.referenceCode}`}
                            onClick={() => deleteSavedQuote(q.id)}
                            className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onConvertQuoteToBooking(q)}
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer whitespace-nowrap"
                          >
                            Book This Quote
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ACCOUNT & PREFERENCES TAB */}
          {activeTab === 'account' && (
            <div className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Customer Profile & Default Hub
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Pre-fill your contact phone and preferred Kenyan hub for faster move reservations.
              </p>

              <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="mt-1.5 block w-full h-11 px-3 border border-slate-300 rounded-lg text-sm"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Mobile / WhatsApp Number
                  <input
                    type="tel"
                    maxLength={32}
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="+254 712 345 678"
                    className="mt-1.5 block w-full h-11 px-3 border border-slate-300 rounded-lg text-sm font-mono"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Preferred Dispatch Hub
                  <select
                    value={profileHub}
                    onChange={(e) => setProfileHub(e.target.value as HubName)}
                    className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                  >
                    {HUB_DETAILS.map((h) => (
                      <option key={h.name} value={h.name}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="pt-3 flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                  >
                    Save Preferences
                  </button>
                  {profileSavedMsg && (
                    <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      {profileSavedMsg}
                    </span>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* OPERATIONS DISPATCH TAB (ADMIN ONLY) */}
          {activeTab === 'dispatch' && isAdmin && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Operations Dispatch Console
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Assign crew leads, vehicle registration plates, and advance active relocation statuses.
                  </p>
                </div>
                {onOpenAdminPortal && (
                  <button
                    type="button"
                    onClick={onOpenAdminPortal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] cursor-pointer"
                  >
                    Full Admin Orders Portal
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {adminBookings.length === 0 ? (
                <p className="text-xs text-slate-500 py-6">No bookings recorded yet.</p>
              ) : (
                <div className="space-y-4">
                  {adminBookings.map((bk) => {
                    const statusVal = dispatchStatus[bk.id] ?? bk.status;
                    const crewVal = dispatchCrew[bk.id] ?? bk.crewLeadName;
                    const plateVal = dispatchPlate[bk.id] ?? bk.vehiclePlate;
                    const hubVal = dispatchHub[bk.id] ?? bk.hubAssigned;

                    return (
                      <div
                        key={bk.id}
                        className="border border-slate-200 rounded-lg p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-mono font-semibold text-slate-900">
                              {bk.bookingRef}
                            </span>
                            <span className="text-slate-400 mx-2">·</span>
                            <span className="font-medium text-slate-800">
                              {bk.customerName} ({bk.customerPhone})
                            </span>
                          </div>
                          <span className="font-mono tabular-nums text-slate-600">
                            {bk.moveDate} · {formatKes(bk.estimatedTotalKes)}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600">
                          {bk.originCity} ({bk.originArea}) → {bk.destinationCity} ({bk.destinationArea})
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2">
                          <select
                            value={statusVal}
                            onChange={(e) =>
                              setDispatchStatus((prev) => ({
                                ...prev,
                                [bk.id]: e.target.value as BookingStatus,
                              }))
                            }
                            className="h-9 px-2.5 border border-slate-300 rounded text-xs bg-white"
                          >
                            {(Object.keys(STATUS_LABELS) as BookingStatus[]).map((st) => (
                              <option key={st} value={st}>
                                {STATUS_LABELS[st]}
                              </option>
                            ))}
                          </select>

                          <select
                            value={hubVal}
                            onChange={(e) =>
                              setDispatchHub((prev) => ({
                                ...prev,
                                [bk.id]: e.target.value as HubName,
                              }))
                            }
                            className="h-9 px-2.5 border border-slate-300 rounded text-xs bg-white"
                          >
                            {HUB_DETAILS.map((h) => (
                              <option key={h.name} value={h.name}>
                                {h.name}
                              </option>
                            ))}
                          </select>

                          <input
                            type="text"
                            maxLength={80}
                            value={crewVal}
                            onChange={(e) =>
                              setDispatchCrew((prev) => ({ ...prev, [bk.id]: e.target.value }))
                            }
                            placeholder="Crew Lead (e.g. Joseph Mwangi)"
                            className="h-9 px-2.5 border border-slate-300 rounded text-xs"
                          />

                          <input
                            type="text"
                            maxLength={24}
                            value={plateVal}
                            onChange={(e) =>
                              setDispatchPlate((prev) => ({ ...prev, [bk.id]: e.target.value }))
                            }
                            placeholder="Truck Plate (e.g. KDG 743X)"
                            className="h-9 px-2.5 border border-slate-300 rounded text-xs font-mono"
                          />

                          <button
                            type="button"
                            onClick={async () => {
                              await adminUpdateDispatch(bk.id, {
                                status: statusVal,
                                crewLeadName: crewVal,
                                vehiclePlate: plateVal,
                                hubAssigned: hubVal,
                              });
                              setDispatchSavedId(bk.id);
                              setTimeout(() => setDispatchSavedId(null), 2500);
                            }}
                            className="h-9 px-3 bg-[#102A5C] text-white text-xs font-semibold rounded hover:bg-[#0B1E44] cursor-pointer"
                          >
                            {dispatchSavedId === bk.id ? 'Updated' : 'Save Dispatch'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Reschedule / Edit Notes Modal */}
      {editingBooking && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Reschedule {editingBooking.bookingRef}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingBooking(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block text-xs font-semibold text-slate-700">
              Moving Date
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="mt-1 block w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Arrival Window
              <select
                value={editWindow}
                onChange={(e) => setEditWindow(e.target.value as TimeWindow)}
                className="mt-1 block w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
              >
                {TIME_WINDOWS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Contact Phone
              <input
                type="tel"
                maxLength={32}
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="mt-1 block w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Access & Handling Notes
              <textarea
                rows={3}
                maxLength={600}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="mt-1 block w-full p-3 border border-slate-300 rounded-lg text-sm"
              />
            </label>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingEdit}
                onClick={handleSaveReschedule}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer disabled:opacity-60"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
