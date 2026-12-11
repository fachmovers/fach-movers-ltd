import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MailCheck,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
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
} from '../types/moving';
import {
  ADMIN_EMAIL,
  attachPasswordToCurrentUser,
  claimAccountWithEmail,
  FIREBASE_PROJECT_ID,
  refreshCurrentUser,
  sendAdminPasswordReset,
  sendVerificationEmail,
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleRedirect,
  signOutUser,
} from '../lib/firebase';
import {
  adminUpdateDispatch,
  isAdminEmail,
  isAdminUser,
  subscribeAllBookingsAdmin,
  subscribeAllQuotesAdmin,
  subscribeBookingInventory,
} from '../lib/movingService';
import {
  formatKes,
  HUB_DETAILS,
  PACKING_TIER_META,
  PROPERTY_SIZE_META,
  SERVICE_TYPE_META,
} from '../lib/quoteEngine';

interface AdminPortalProps {
  user: User | null;
  authReady: boolean;
  onNavigatePath: (path: string) => void;
  onRefreshAuth?: () => Promise<void>;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending_survey: 'Pending Survey',
  confirmed: 'Confirmed',
  crew_assigned: 'Crew Assigned',
  packing: 'Packing',
  in_transit: 'In Transit',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_TEXT_CLASS: Record<BookingStatus, string> = {
  pending_survey: 'text-[#B45309]',
  confirmed: 'text-[#102A5C]',
  crew_assigned: 'text-[#102A5C]',
  packing: 'text-[#B45309]',
  in_transit: 'text-[#0B1426]',
  completed: 'text-emerald-700',
  cancelled: 'text-red-700',
};

type AdminSection = 'orders' | 'quotes';
type AuthMode = 'signin' | 'claim';

interface AuthErrorDiagnosis {
  message: string;
  suggestRedirect?: boolean;
  suggestEnableEmail?: boolean;
  suggestAuthorizeDomain?: boolean;
}

function diagnoseFirebaseAuthError(err: unknown): AuthErrorDiagnosis {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const rawMessage = err instanceof Error ? err.message : String(err || '');
  const combined = `${code} ${rawMessage}`.toLowerCase();
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

  if (combined.includes('unauthorized-domain')) {
    return {
      message: `Domain "${hostname}" is not authorized for Firebase sign-in yet. Add "${hostname}" in Firebase Console under Authentication → Settings → Authorized domains, or sign in with Email & Password once enabled.`,
      suggestAuthorizeDomain: true,
    };
  }
  if (combined.includes('operation-not-allowed')) {
    return {
      message: `Email/Password sign-in is currently disabled in Firebase Console (project ${FIREBASE_PROJECT_ID}). Enable the Email/Password provider under Authentication → Sign-in method, or use Sign In with Google.`,
      suggestEnableEmail: true,
    };
  }
  if (combined.includes('popup-blocked') || combined.includes('cancelled-popup-request')) {
    return {
      message: 'Your browser blocked the Google sign-in popup window. Click "Use Redirect Sign-In" below to complete authentication.',
      suggestRedirect: true,
    };
  }
  if (combined.includes('popup-closed-by-user')) {
    return {
      message: 'Google sign-in window closed before finishing. Click Sign In again or try Redirect Sign-In.',
      suggestRedirect: true,
    };
  }
  if (combined.includes('email-already-in-use')) {
    return {
      message: `${ADMIN_EMAIL} already has an account. Switch to "Sign In with Password" (or click Forgot Password), or sign in with Google and link a password inside the portal.`,
    };
  }
  if (
    combined.includes('invalid-credential') ||
    combined.includes('wrong-password') ||
    combined.includes('user-not-found')
  ) {
    return {
      message:
        'Email or password did not match. If you have not set a password yet, switch to "Claim Admin Account" or click "Forgot Password?" to receive a setup link.',
    };
  }
  if (combined.includes('weak-password')) {
    return {
      message: 'Please choose a stronger password (at least 8 characters including letters and numbers).',
    };
  }
  if (combined.includes('requires-recent-login')) {
    return {
      message: 'For security, please sign out and sign back in right before setting your password.',
    };
  }
  if (combined.includes('too-many-requests')) {
    return {
      message: 'Too many sign-in attempts. Please wait a minute and try again, or use Google Sign-In.',
    };
  }
  return {
    message: rawMessage || 'Authentication could not complete. Please verify your details and try again.',
  };
}

export function AdminPortal({ user, authReady, onNavigatePath, onRefreshAuth }: AdminPortalProps) {
  const matchesAdminEmail = isAdminEmail(user);
  const isAdmin = isAdminUser(user);

  const [section, setSection] = useState<AdminSection>('orders');
  const [bookings, setBookings] = useState<MoveBooking[]>([]);
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [hubFilter, setHubFilter] = useState<'all' | HubName>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedInventory, setSelectedInventory] = useState<BookingInventoryItem[]>([]);

  // Inspector form state
  const [editStatus, setEditStatus] = useState<BookingStatus>('pending_survey');
  const [editHub, setEditHub] = useState<HubName>('Nairobi Westlands');
  const [editCrew, setEditCrew] = useState('');
  const [editPlate, setEditPlate] = useState('');
  const [editDeposit, setEditDeposit] = useState<number>(0);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Auth & account claim state
  const [signingIn, setSigningIn] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [authEmail, setAuthEmail] = useState(ADMIN_EMAIL);
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authDiagnosis, setAuthDiagnosis] = useState<AuthErrorDiagnosis | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Verification refresh & link password modal state
  const [refreshingVerify, setRefreshingVerify] = useState(false);
  const [showLinkPasswordModal, setShowLinkPasswordModal] = useState(false);
  const [linkPassword, setLinkPassword] = useState('');
  const [linkConfirmPassword, setLinkConfirmPassword] = useState('');
  const [linkingPassword, setLinkingPassword] = useState(false);
  const [linkPasswordError, setLinkPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      setBookings([]);
      setQuotes([]);
      return;
    }
    setLoadingData(true);
    const unsubBookings = subscribeAllBookingsAdmin((list) => {
      setBookings(list);
      setLoadingData(false);
    });
    const unsubQuotes = subscribeAllQuotesAdmin((qList) => {
      setQuotes(qList);
    });
    return () => {
      unsubBookings();
      unsubQuotes();
    };
  }, [isAdmin]);

  const selectedOrder = useMemo(
    () => bookings.find((b) => b.id === selectedOrderId) || null,
    [bookings, selectedOrderId]
  );

  useEffect(() => {
    if (!selectedOrder) {
      setSelectedInventory([]);
      return;
    }
    setEditStatus(selectedOrder.status);
    setEditHub(selectedOrder.hubAssigned);
    setEditCrew(selectedOrder.crewLeadName || '');
    setEditPlate(selectedOrder.vehiclePlate || '');
    setEditDeposit(selectedOrder.depositPaidKes || 0);

    const unsubInv = subscribeBookingInventory(selectedOrder.id, (items) => {
      setSelectedInventory(items);
    });
    return () => unsubInv();
  }, [selectedOrder]);

  const metrics = useMemo(() => {
    const activeStatuses: BookingStatus[] = ['confirmed', 'crew_assigned', 'packing', 'in_transit'];
    let pending = 0;
    let active = 0;
    let completed = 0;
    let pipelineKes = 0;
    let depositsKes = 0;

    for (const b of bookings) {
      if (b.status === 'pending_survey') pending++;
      if (activeStatuses.includes(b.status)) active++;
      if (b.status === 'completed') completed++;
      if (b.status !== 'cancelled') {
        pipelineKes += b.estimatedTotalKes || 0;
        depositsKes += b.depositPaidKes || 0;
      }
    }

    return {
      total: bookings.length,
      pending,
      active,
      completed,
      pipelineKes,
      depositsKes,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (hubFilter !== 'all' && b.hubAssigned !== hubFilter) return false;
      if (!q) return true;
      return (
        b.bookingRef.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q) ||
        b.originCity.toLowerCase().includes(q) ||
        b.originArea.toLowerCase().includes(q) ||
        b.destinationCity.toLowerCase().includes(q) ||
        b.destinationArea.toLowerCase().includes(q) ||
        (b.vehiclePlate || '').toLowerCase().includes(q) ||
        (b.crewLeadName || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, searchQuery, statusFilter, hubFilter]);

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return quotes;
    return quotes.filter(
      (item) =>
        item.referenceCode.toLowerCase().includes(q) ||
        item.originCity.toLowerCase().includes(q) ||
        item.originArea.toLowerCase().includes(q) ||
        item.destinationCity.toLowerCase().includes(q) ||
        item.destinationArea.toLowerCase().includes(q)
    );
  }, [quotes, searchQuery]);

  const handleAdminGoogleSignIn = async () => {
    setAuthDiagnosis(null);
    setAuthNotice(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthDiagnosis(diagnoseFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleRedirectSignIn = async () => {
    setAuthDiagnosis(null);
    setAuthNotice(null);
    setSigningIn(true);
    try {
      await signInWithGoogleRedirect();
    } catch (err) {
      setAuthDiagnosis(diagnoseFirebaseAuthError(err));
      setSigningIn(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthDiagnosis(null);
    setAuthNotice(null);

    const trimmedEmail = authEmail.trim();
    if (!trimmedEmail || !authPassword) {
      setAuthDiagnosis({ message: 'Enter your administrator email and password.' });
      return;
    }

    if (authMode === 'claim') {
      if (authPassword.length < 8) {
        setAuthDiagnosis({ message: 'Password must be at least 8 characters long.' });
        return;
      }
      if (authPassword !== authConfirmPassword) {
        setAuthDiagnosis({ message: 'Passwords do not match. Please re-enter carefully.' });
        return;
      }
    }

    setSigningIn(true);
    try {
      if (authMode === 'claim') {
        await claimAccountWithEmail(trimmedEmail, authPassword);
        setAuthNotice(
          `Account claimed and verification email sent to ${trimmedEmail}. Click the verification link in your inbox, then click Refresh Access.`
        );
      } else {
        await signInWithEmail(trimmedEmail, authPassword);
      }
      setAuthPassword('');
      setAuthConfirmPassword('');
    } catch (err) {
      setAuthDiagnosis(diagnoseFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthDiagnosis(null);
    setAuthNotice(null);
    const targetEmail = authEmail.trim() || ADMIN_EMAIL;
    setSigningIn(true);
    try {
      await sendAdminPasswordReset(targetEmail);
      setAuthNotice(
        `Password setup / reset email sent to ${targetEmail}. Check your inbox (and spam folder), set your password, then sign in.`
      );
    } catch (err) {
      setAuthDiagnosis(diagnoseFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSwitchAccount = async () => {
    setAuthDiagnosis(null);
    setAuthNotice(null);
    setSigningIn(true);
    try {
      await signOutUser();
      await signInWithGoogle();
    } catch (err) {
      setAuthDiagnosis(diagnoseFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleRefreshVerification = async () => {
    setAuthDiagnosis(null);
    setAuthNotice(null);
    setRefreshingVerify(true);
    try {
      if (onRefreshAuth) {
        await onRefreshAuth();
      } else {
        await refreshCurrentUser();
      }
      setAuthNotice('Checked account status. If you clicked the email link, admin access unlocks immediately.');
    } catch (err) {
      setAuthDiagnosis(diagnoseFirebaseAuthError(err));
    } finally {
      setRefreshingVerify(false);
    }
  };

  const handleResendVerification = async () => {
    setAuthDiagnosis(null);
    setAuthNotice(null);
    setRefreshingVerify(true);
    try {
      await sendVerificationEmail();
      setAuthNotice(`Verification email resent to ${user?.email || ADMIN_EMAIL}. Check your inbox.`);
    } catch (err) {
      setAuthDiagnosis(diagnoseFirebaseAuthError(err));
    } finally {
      setRefreshingVerify(false);
    }
  };

  const handleLinkPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkPasswordError(null);
    if (linkPassword.length < 8) {
      setLinkPasswordError('Password must be at least 8 characters long.');
      return;
    }
    if (linkPassword !== linkConfirmPassword) {
      setLinkPasswordError('Passwords do not match.');
      return;
    }
    setLinkingPassword(true);
    try {
      await attachPasswordToCurrentUser(linkPassword);
      if (onRefreshAuth) {
        await onRefreshAuth();
      }
      setShowLinkPasswordModal(false);
      setLinkPassword('');
      setLinkConfirmPassword('');
      setSavedToast('Login password linked to your admin account');
      setTimeout(() => setSavedToast(null), 4000);
    } catch (err) {
      setLinkPasswordError(diagnoseFirebaseAuthError(err).message);
    } finally {
      setLinkingPassword(false);
    }
  };

  const handleSaveOrderDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingId(selectedOrder.id);
    setSavedToast(null);
    try {
      await adminUpdateDispatch(selectedOrder.id, {
        status: editStatus,
        hubAssigned: editHub,
        crewLeadName: editCrew,
        vehiclePlate: editPlate,
        depositPaidKes: editDeposit,
      });
      setSavedToast(`Updated ${selectedOrder.bookingRef}`);
      setTimeout(() => setSavedToast(null), 3000);
    } finally {
      setSavingId(null);
    }
  };

  const exportBookingsCsv = () => {
    const headers = [
      'Booking Ref',
      'Quote Ref',
      'Status',
      'Customer Name',
      'Customer Phone',
      'Customer Email',
      'Service',
      'Property Size',
      'Origin',
      'Destination',
      'Move Date',
      'Time Window',
      'Hub Assigned',
      'Crew Lead',
      'Truck Plate',
      'Estimated Total KES',
      'Deposit Paid KES',
    ];

    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = filteredBookings.map((b) => [
      b.bookingRef,
      b.quoteRef || '',
      STATUS_LABELS[b.status],
      b.customerName,
      b.customerPhone,
      b.customerEmail,
      SERVICE_TYPE_META[b.serviceType]?.label || b.serviceType,
      PROPERTY_SIZE_META[b.propertySize]?.label || b.propertySize,
      `${b.originCity} - ${b.originArea}`,
      `${b.destinationCity} - ${b.destinationArea}`,
      b.moveDate,
      b.timeWindow,
      b.hubAssigned,
      b.crewLeadName || '',
      b.vehiclePlate || '',
      b.estimatedTotalKes,
      b.depositPaidKes,
    ]);

    const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fach-movers-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-6">
        <p className="text-sm text-slate-600">Verifying admin session...</p>
      </div>
    );
  }

  if (!user) {
    const firebaseProvidersUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`;
    const firebaseSettingsUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`;

    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#0B1426] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-7 sm:p-9 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#B45309] mb-1.5">
              Fach Movers Operations Control
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Admin Dispatch & Orders Portal
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Authorized for <span className="font-semibold text-slate-900">{ADMIN_EMAIL}</span>. Sign in with Google, sign in with your password, or claim your admin account to set a password.
            </p>
          </div>

          {/* Primary Google Sign-In + Redirect Fallback */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleAdminGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              {signingIn ? 'Authenticating...' : 'Continue with Google'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleRedirectSignIn}
                className="font-medium text-[#102A5C] hover:underline cursor-pointer disabled:opacity-50"
              >
                Popup blocked? Use Redirect Sign-In
              </button>
              <button
                type="button"
                onClick={() => onNavigatePath('/')}
                className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Site
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="px-3 text-[11px] font-medium text-slate-400">
              or Administrator Email & Password
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {/* Sign In / Claim Mode Switcher */}
          <div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-4">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setAuthDiagnosis(null);
                  setAuthNotice(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  authMode === 'signin'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In with Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('claim');
                  setAuthDiagnosis(null);
                  setAuthNotice(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  authMode === 'claim'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Claim Account / Set Password
              </button>
            </div>

            <form onSubmit={handleEmailAuthSubmit} className="space-y-3.5">
              <label className="block text-xs font-medium text-slate-700">
                Administrator Email
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="mt-1 block w-full h-10 px-3 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#102A5C]"
                />
              </label>

              <label className="block text-xs font-medium text-slate-700">
                {authMode === 'claim' ? 'Create Password (min. 8 characters)' : 'Password'}
                <div className="relative mt-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={authMode === 'claim' ? 8 : 1}
                    autoComplete={authMode === 'claim' ? 'new-password' : 'current-password'}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder={authMode === 'claim' ? 'Choose a strong password' : 'Enter your password'}
                    className="block w-full h-10 pl-3 pr-10 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#102A5C]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              {authMode === 'claim' && (
                <label className="block text-xs font-medium text-slate-700">
                  Confirm Password
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={authConfirmPassword}
                    onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1 block w-full h-10 px-3 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#102A5C]"
                  />
                </label>
              )}

              <div className="flex items-center justify-between pt-1">
                {authMode === 'signin' ? (
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handlePasswordReset}
                    className="text-xs font-medium text-[#102A5C] hover:underline cursor-pointer"
                  >
                    Forgot / Reset Password?
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    Sends a verification link to confirm ownership.
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full h-10 bg-[#102A5C] text-white text-xs font-semibold rounded-lg hover:bg-[#0B1E44] transition-colors cursor-pointer disabled:opacity-60"
              >
                {signingIn
                  ? 'Processing...'
                  : authMode === 'claim'
                    ? 'Claim Admin Account & Set Password'
                    : 'Sign In to Admin Portal'}
              </button>
            </form>
          </div>

          {authNotice && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
              {authNotice}
            </div>
          )}

          {authDiagnosis && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <span>{authDiagnosis.message}</span>
              </div>
              {authDiagnosis.suggestRedirect && (
                <button
                  type="button"
                  onClick={handleGoogleRedirectSignIn}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#102A5C] underline cursor-pointer"
                >
                  Sign In via Redirect Now
                </button>
              )}
              {(authDiagnosis.suggestEnableEmail || authDiagnosis.suggestAuthorizeDomain) && (
                <div className="pt-1 text-[11px] text-red-700 space-y-1">
                  {authDiagnosis.suggestEnableEmail && (
                    <div>
                      Firebase Sign-in Providers:{' '}
                      <span className="font-mono break-all select-all">{firebaseProvidersUrl}</span>
                    </div>
                  )}
                  {authDiagnosis.suggestAuthorizeDomain && (
                    <div>
                      Authorized Domains:{' '}
                      <span className="font-mono break-all select-all">{firebaseSettingsUrl}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (matchesAdminEmail && !user.emailVerified) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#0B1426] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309]">
            <MailCheck className="w-4 h-4" />
            Email Verification Required
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Verify {user.email} to Unlock Admin Access
            </h1>
            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
              Your account is claimed as the administrator, and a verification link was sent to{' '}
              <span className="font-semibold text-slate-900">{user.email}</span>. Click the link in your inbox, then click <span className="font-semibold">Refresh Access</span> below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={refreshingVerify}
              onClick={handleRefreshVerification}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingVerify ? 'animate-spin' : ''}`} />
              {refreshingVerify ? 'Checking...' : "I've Verified — Refresh Access"}
            </button>
            <button
              type="button"
              disabled={refreshingVerify}
              onClick={handleResendVerification}
              className="px-4 py-2.5 text-xs font-semibold text-[#102A5C] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-60"
            >
              Resend Verification Email
            </button>
            <button
              type="button"
              disabled={refreshingVerify}
              onClick={handleSwitchAccount}
              className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Use Google Sign-In Instead
            </button>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="px-3 py-2.5 text-xs font-medium text-slate-500 hover:text-red-700 cursor-pointer"
            >
              Sign Out
            </button>
          </div>

          {authNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
              {authNotice}
            </div>
          )}
          {authDiagnosis && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {authDiagnosis.message}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
          <p className="text-xs font-medium text-red-700 mb-2">Restricted Access</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Administrator Account Required
          </h1>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            You are currently signed in as <span className="font-semibold text-slate-900">{user.email}</span>. Operations order management is restricted to <span className="font-mono text-xs">{ADMIN_EMAIL}</span>.
          </p>
          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSwitchAccount}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
            >
              Switch Google Account
            </button>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Sign Out for Email Login
            </button>
            <button
              type="button"
              onClick={() => onNavigatePath('/dashboard')}
              className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Customer Dashboard
            </button>
          </div>
          {authDiagnosis && (
            <p className="mt-4 text-xs text-red-700">{authDiagnosis.message}</p>
          )}
        </div>
      </div>
    );
  }

  const hasPasswordLinked = user.providerData.some((p) => p.providerId === 'password');

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      {/* Admin Header Strip */}
      <div className="bg-[#0B1426] text-white border-b border-[#16284A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#FFB400]">
                Fach Movers Operations Admin · {user.email}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
                Orders, Dispatch & Fleet Control
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!hasPasswordLinked && (
                <button
                  type="button"
                  onClick={() => {
                    setLinkPasswordError(null);
                    setShowLinkPasswordModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white border border-amber-400/50 bg-amber-500/15 rounded-lg hover:bg-amber-500/25 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#FFB400]" />
                  Set Login Password
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigatePath('/dashboard')}
                className="px-3.5 py-2 text-xs font-medium text-slate-200 border border-white/20 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                Customer View
              </button>
              <button
                type="button"
                onClick={exportBookingsCsv}
                disabled={filteredBookings.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => signOutUser()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {showLinkPasswordModal && (
            <div className="mt-5 p-5 bg-[#101E38] border border-white/20 rounded-xl max-w-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-[#FFB400]" />
                  Set Password for {user.email}
                </span>
                <button
                  type="button"
                  onClick={() => setShowLinkPasswordModal(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Close set password panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-300 mb-3">
                Add a password to your Google-verified admin account so you can sign in with either Google or Email & Password.
              </p>
              <form onSubmit={handleLinkPasswordSubmit} className="space-y-3">
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  placeholder="New password (min. 8 characters)"
                  className="w-full h-9 px-3 bg-[#0B1426] border border-white/20 rounded-lg text-xs text-white placeholder:text-slate-400"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={linkConfirmPassword}
                  onChange={(e) => setLinkConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full h-9 px-3 bg-[#0B1426] border border-white/20 rounded-lg text-xs text-white placeholder:text-slate-400"
                />
                {linkPasswordError && (
                  <p className="text-xs text-red-300">{linkPasswordError}</p>
                )}
                <button
                  type="submit"
                  disabled={linkingPassword}
                  className="w-full h-9 bg-[#FFB400] text-[#0B1426] text-xs font-semibold rounded-lg hover:bg-[#FFC233] cursor-pointer disabled:opacity-60"
                >
                  {linkingPassword ? 'Saving Password...' : 'Save Login Password'}
                </button>
              </form>
            </div>
          )}

          {/* Live 6-Metric Operational Summary */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-[#101E38] border border-white/15 rounded-lg p-4">
              <div className="text-[11px] text-slate-400">Total Orders</div>
              <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-white">
                {metrics.total}
              </div>
            </div>
            <div className="bg-[#101E38] border border-white/15 rounded-lg p-4">
              <div className="text-[11px] text-slate-400">Pending Survey</div>
              <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-[#FFB400]">
                {metrics.pending}
              </div>
            </div>
            <div className="bg-[#101E38] border border-white/15 rounded-lg p-4">
              <div className="text-[11px] text-slate-400">Active Dispatch</div>
              <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-white">
                {metrics.active}
              </div>
            </div>
            <div className="bg-[#101E38] border border-white/15 rounded-lg p-4">
              <div className="text-[11px] text-slate-400">Completed</div>
              <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-emerald-400">
                {metrics.completed}
              </div>
            </div>
            <div className="bg-[#101E38] border border-white/15 rounded-lg p-4">
              <div className="text-[11px] text-slate-400">Order Pipeline</div>
              <div className="mt-1 font-display text-lg sm:text-xl font-bold font-mono tabular-nums text-white truncate">
                {formatKes(metrics.pipelineKes)}
              </div>
            </div>
            <div className="bg-[#101E38] border border-white/15 rounded-lg p-4">
              <div className="text-[11px] text-slate-400">Deposits Recorded</div>
              <div className="mt-1 font-display text-lg sm:text-xl font-bold font-mono tabular-nums text-[#FFB400] truncate">
                {formatKes(metrics.depositsKes)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Controls Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSection('orders')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                section === 'orders'
                  ? 'bg-[#102A5C] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All Orders & Bookings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setSection('quotes')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                section === 'quotes'
                  ? 'bg-[#102A5C] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Customer Quotes ({quotes.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ref, client, phone, estate, plate..."
                className="w-full h-10 pl-9 pr-3 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#102A5C]"
              />
            </div>

            {section === 'orders' && (
              <>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
                  aria-label="Filter orders by status"
                  className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                >
                  <option value="all">All Statuses</option>
                  {(Object.keys(STATUS_LABELS) as BookingStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>

                <select
                  value={hubFilter}
                  onChange={(e) => setHubFilter(e.target.value as 'all' | HubName)}
                  aria-label="Filter orders by hub"
                  className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                >
                  <option value="all">All Regional Hubs</option>
                  {HUB_DETAILS.map((h) => (
                    <option key={h.name} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>

        {/* Toast Feedback */}
        {savedToast && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-2 font-medium">
              <Check className="w-4 h-4" />
              {savedToast} synced to customer dashboard.
            </div>
          </div>
        )}

        {/* ORDERS TABLE + INSPECTOR */}
        {section === 'orders' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div
              className={`${
                selectedOrder ? 'xl:col-span-7' : 'xl:col-span-12'
              } bg-white border border-slate-200 rounded-xl overflow-hidden`}
            >
              {loadingData ? (
                <div className="p-12 text-center text-xs text-slate-500">
                  Loading live bookings from Firestore...
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <Truck className="w-7 h-7 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-900">
                    No matching orders found
                  </p>
                  <p className="text-xs text-slate-500">
                    Adjust your search or status filter, or wait for new customer bookings.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                        <th className="py-3.5 px-4">Order Ref</th>
                        <th className="py-3.5 px-4">Customer</th>
                        <th className="py-3.5 px-4">Route & Volume</th>
                        <th className="py-3.5 px-4">Move Date</th>
                        <th className="py-3.5 px-4">Hub & Crew</th>
                        <th className="py-3.5 px-4 text-right">Amount</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Manage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredBookings.map((bk) => {
                        const isSelected = bk.id === selectedOrderId;
                        return (
                          <tr
                            key={bk.id}
                            onClick={() => setSelectedOrderId(bk.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-amber-50/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                              {bk.bookingRef}
                              {bk.quoteRef && (
                                <div className="text-[10px] font-normal text-slate-500">
                                  {bk.quoteRef}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-900">
                                {bk.customerName}
                              </div>
                              <div className="text-[11px] font-mono text-slate-500">
                                {bk.customerPhone}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-medium text-slate-900 whitespace-nowrap">
                                {bk.originCity} → {bk.destinationCity}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate max-w-[190px]">
                                {bk.originArea} to {bk.destinationArea}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {PROPERTY_SIZE_META[bk.propertySize]?.shortLabel || bk.propertySize} ·{' '}
                                <span className="font-mono tabular-nums">{bk.distanceKm} km</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap font-mono tabular-nums">
                              <div className="font-semibold text-slate-900">{bk.moveDate}</div>
                              <div className="text-[11px] text-slate-500">{bk.timeWindow}</div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-medium text-slate-800">{bk.hubAssigned}</div>
                              <div className="text-[11px] text-slate-500">
                                {bk.crewLeadName || 'Unassigned'}
                                {bk.vehiclePlate ? ` · ${bk.vehiclePlate}` : ''}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-slate-900">
                                {formatKes(bk.estimatedTotalKes)}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                Dep: {formatKes(bk.depositPaidKes)}
                              </div>
                            </td>
                            <td
                              className={`py-3.5 px-4 font-semibold whitespace-nowrap ${
                                STATUS_TEXT_CLASS[bk.status]
                              }`}
                            >
                              {STATUS_LABELS[bk.status]}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedOrderId(isSelected ? null : bk.id);
                                }}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#102A5C] rounded hover:bg-[#0B1E44] cursor-pointer"
                              >
                                {isSelected ? 'Close' : 'Inspect'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Selected Order Inspector Drawer */}
            {selectedOrder && (
              <aside className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6 xl:sticky xl:top-20">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-mono font-semibold text-[#B45309]">
                      {selectedOrder.bookingRef}
                      {selectedOrder.quoteRef ? ` · From ${selectedOrder.quoteRef}` : ''}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                      {selectedOrder.customerName}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-[#B45309]" />
                        {selectedOrder.customerPhone}
                      </span>
                      <span>{selectedOrder.customerEmail}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close order inspector"
                    onClick={() => setSelectedOrderId(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Route & Floor Specification */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <div>
                    <span className="text-slate-500 block">Origin Pickup</span>
                    <span className="mt-0.5 font-semibold text-slate-900 block">
                      {selectedOrder.originCity} · {selectedOrder.originArea}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Floor {selectedOrder.originFloor} ·{' '}
                      {selectedOrder.hasElevatorOrigin ? 'Lift Yes' : 'Stairs Only'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Destination Drop-Off</span>
                    <span className="mt-0.5 font-semibold text-slate-900 block">
                      {selectedOrder.destinationCity} · {selectedOrder.destinationArea}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Floor {selectedOrder.destinationFloor} ·{' '}
                      {selectedOrder.hasElevatorDest ? 'Lift Yes' : 'Stairs Only'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Service & Packing</span>
                    <span className="mt-0.5 font-medium text-slate-900 block">
                      {SERVICE_TYPE_META[selectedOrder.serviceType]?.label}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {PACKING_TIER_META[selectedOrder.packingTier]?.label}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Total & Balance Due</span>
                    <span className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900 block">
                      {formatKes(selectedOrder.estimatedTotalKes)}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[#B45309]">
                      Balance:{' '}
                      {formatKes(
                        Math.max(0, selectedOrder.estimatedTotalKes - (editDeposit || 0))
                      )}
                    </span>
                  </div>
                </div>

                {selectedOrder.specialInstructions && (
                  <div className="text-xs bg-amber-50/70 border border-amber-200 rounded-lg p-3.5 text-slate-800">
                    <span className="font-semibold block text-[#B45309] mb-1">
                      Customer Access / Handling Notes
                    </span>
                    {selectedOrder.specialInstructions}
                  </div>
                )}

                {/* Dispatch Update Form */}
                <form onSubmit={handleSaveOrderDispatch} className="space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <ShieldCheck className="w-4 h-4 text-[#102A5C]" />
                    Update Dispatch Status & Assignment
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block text-xs font-medium text-slate-700">
                      Order Status
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                        className="mt-1 block w-full h-10 px-2.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        {(Object.keys(STATUS_LABELS) as BookingStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium text-slate-700">
                      Dispatch Hub
                      <select
                        value={editHub}
                        onChange={(e) => setEditHub(e.target.value as HubName)}
                        className="mt-1 block w-full h-10 px-2.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        {HUB_DETAILS.map((h) => (
                          <option key={h.name} value={h.name}>
                            {h.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium text-slate-700">
                      Crew Lead Name
                      <input
                        type="text"
                        maxLength={80}
                        value={editCrew}
                        onChange={(e) => setEditCrew(e.target.value)}
                        placeholder="e.g. Joseph Mwangi"
                        className="mt-1 block w-full h-10 px-3 border border-slate-300 rounded-lg text-xs"
                      />
                    </label>

                    <label className="block text-xs font-medium text-slate-700">
                      Enclosed Truck Plate
                      <input
                        type="text"
                        maxLength={24}
                        value={editPlate}
                        onChange={(e) => setEditPlate(e.target.value.toUpperCase())}
                        placeholder="e.g. KDG 743X"
                        className="mt-1 block w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-mono"
                      />
                    </label>

                    <label className="block sm:col-span-2 text-xs font-medium text-slate-700">
                      Deposit Paid (KES)
                      <input
                        type="number"
                        min={0}
                        max={15000000}
                        value={editDeposit}
                        onChange={(e) => setEditDeposit(Number(e.target.value) || 0)}
                        className="mt-1 block w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-mono tabular-nums"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingId === selectedOrder.id}
                    className="w-full h-10 bg-[#FFB400] text-[#0B1426] text-xs font-semibold rounded-lg hover:bg-[#FFC233] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {savingId === selectedOrder.id
                      ? 'Saving Dispatch Update...'
                      : 'Save Dispatch & Notify Customer Portal'}
                  </button>
                </form>

                {/* Live Customer Packing Checklist Preview */}
                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                      <ClipboardList className="w-3.5 h-3.5 text-[#B45309]" />
                      Customer Packing Manifest ({selectedInventory.length})
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {selectedInventory.filter((i) => i.packed).length} packed
                    </span>
                  </div>

                  {selectedInventory.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No itemized items added by customer yet.
                    </p>
                  ) : (
                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                      {selectedInventory.map((item) => (
                        <div
                          key={item.id}
                          className="px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="truncate">
                            <span
                              className={
                                item.packed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                              }
                            >
                              {item.name}
                            </span>
                            <span className="text-slate-400 mx-1.5">·</span>
                            <span className="text-slate-500">{item.room}</span>
                            {item.fragile && (
                              <span className="ml-1.5 text-[#B45309] font-medium">Fragile</span>
                            )}
                          </div>
                          <span className="font-mono tabular-nums text-slate-600 shrink-0">
                            ×{item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        )}

        {/* QUOTES LEADS TABLE */}
        {section === 'quotes' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {filteredQuotes.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <Package className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-900">
                  No saved quotes recorded yet
                </p>
                <p className="text-xs text-slate-500">
                  Quotes saved by visitors in the Instant Quote Calculator will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                      <th className="py-3.5 px-4">Quote Ref</th>
                      <th className="py-3.5 px-4">Service & Volume</th>
                      <th className="py-3.5 px-4">Route</th>
                      <th className="py-3.5 px-4">Packing Tier</th>
                      <th className="py-3.5 px-4 text-right">Distance</th>
                      <th className="py-3.5 px-4 text-right">Estimated KES</th>
                      <th className="py-3.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredQuotes.map((q) => (
                      <tr key={q.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {q.referenceCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">
                            {PROPERTY_SIZE_META[q.propertySize]?.label || q.propertySize}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {SERVICE_TYPE_META[q.serviceType]?.label || q.serviceType}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                            {q.originCity} → {q.destinationCity}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {q.originArea} to {q.destinationArea}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          {PACKING_TIER_META[q.packingTier]?.label || q.packingTier}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {q.distanceKm} km
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {formatKes(q.estimatedTotalKes)}
                        </td>
                        <td className="py-3.5 px-4 capitalize font-medium text-slate-700">
                          {q.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
