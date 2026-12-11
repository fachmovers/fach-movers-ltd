import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';
import type {
  BookingInventoryItem,
  BookingStatus,
  DraftInventoryItem,
  ExtraServiceKey,
  HubName,
  MoveBooking,
  PackingTier,
  PropertySize,
  QuoteBreakdown,
  QuoteInput,
  SavedQuote,
  ServiceType,
  TimeWindow,
  UserProfile,
} from '../types/moving';
import { generateReferenceCode } from './quoteEngine';

function clampText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function isAdminEmail(user: User | null): boolean {
  return Boolean(user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

export function isAdminUser(user: User | null): boolean {
  return Boolean(isAdminEmail(user) && user?.emailVerified);
}

export async function ensureUserProfile(user: User, preferredHub: HubName = 'Nairobi Westlands'): Promise<UserProfile | null> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const payload = {
      uid: user.uid,
      displayName: clampText(user.displayName || user.email?.split('@')[0] || 'Fach Customer', 120),
      email: clampText(user.email || 'customer@fachmovers.com', 160),
      phone: '',
      preferredHub,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return created.exists() ? (created.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName: string; phone: string; preferredHub: HubName }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampText(updates.displayName || 'Customer', 120),
      phone: clampText(updates.phone, 32),
      preferredHub: updates.preferredHub,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveQuoteToFirestore(
  uid: string,
  input: QuoteInput,
  breakdown: QuoteBreakdown
): Promise<string> {
  const quoteId = makeDocId('q');
  const referenceCode = generateReferenceCode('FCH-Q');
  const path = `quotes/${quoteId}`;

  const safeOriginArea = clampText(input.originArea || `${input.originCity} Central`, 160);
  const safeDestArea = clampText(input.destinationArea || `${input.destinationCity} Central`, 160);
  const safeExtras: ExtraServiceKey[] = input.extraServices.slice(0, 8);

  try {
    await setDoc(doc(db, 'quotes', quoteId), {
      userId: uid,
      referenceCode,
      serviceType: input.serviceType,
      propertySize: input.propertySize,
      originCity: clampText(input.originCity, 80),
      originArea: safeOriginArea.length >= 2 ? safeOriginArea : 'Central',
      destinationCity: clampText(input.destinationCity, 80),
      destinationArea: safeDestArea.length >= 2 ? safeDestArea : 'Central',
      distanceKm: Math.min(3000, Math.max(1, breakdown.distanceKm)),
      originFloor: Math.min(60, Math.max(0, Math.round(input.originFloor))),
      destinationFloor: Math.min(60, Math.max(0, Math.round(input.destinationFloor))),
      hasElevatorOrigin: Boolean(input.hasElevatorOrigin),
      hasElevatorDest: Boolean(input.hasElevatorDest),
      packingTier: input.packingTier,
      storageDays: Math.min(365, Math.max(0, Math.round(input.storageDays))),
      extraServices: safeExtras,
      baseFeeKes: breakdown.baseFeeKes,
      distanceFeeKes: breakdown.distanceFeeKes,
      packingFeeKes: breakdown.packingFeeKes,
      accessFeeKes: breakdown.accessFeeKes,
      storageFeeKes: breakdown.storageFeeKes,
      insuranceFeeKes: breakdown.insuranceFeeKes,
      estimatedTotalKes: Math.max(1000, breakdown.estimatedTotalKes),
      status: 'saved',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return referenceCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSavedQuote(quoteId: string): Promise<void> {
  const path = `quotes/${quoteId}`;
  try {
    await deleteDoc(doc(db, 'quotes', quoteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CreateBookingParams {
  uid: string;
  quoteId?: string;
  quoteRef?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceType: ServiceType;
  propertySize: PropertySize;
  originCity: string;
  originArea: string;
  destinationCity: string;
  destinationArea: string;
  hubAssigned: HubName;
  moveDate: string;
  timeWindow: TimeWindow;
  packingTier: PackingTier;
  originFloor: number;
  destinationFloor: number;
  hasElevatorOrigin: boolean;
  hasElevatorDest: boolean;
  distanceKm: number;
  estimatedTotalKes: number;
  depositPaidKes: number;
  specialInstructions: string;
  initialItems: DraftInventoryItem[];
}

export async function createMoveBooking(params: CreateBookingParams): Promise<{ bookingId: string; bookingRef: string }> {
  const bookingId = makeDocId('bk');
  const bookingRef = generateReferenceCode('FM');
  const path = `bookings/${bookingId}`;

  const safeOriginArea = clampText(params.originArea || `${params.originCity} Area`, 160);
  const safeDestArea = clampText(params.destinationArea || `${params.destinationCity} Area`, 160);

  try {
    const bookingRefDoc = doc(db, 'bookings', bookingId);
    const initialStatus: BookingStatus = params.depositPaidKes > 0 ? 'confirmed' : 'pending_survey';

    await setDoc(bookingRefDoc, {
      userId: params.uid,
      bookingRef,
      quoteRef: clampText(params.quoteRef || '', 32),
      customerName: clampText(params.customerName || 'Customer', 120),
      customerEmail: clampText(params.customerEmail || 'customer@fachmovers.com', 160),
      customerPhone: clampText(params.customerPhone || '+254700000000', 32),
      serviceType: params.serviceType,
      propertySize: params.propertySize,
      originCity: clampText(params.originCity, 80),
      originArea: safeOriginArea.length >= 2 ? safeOriginArea : 'Central District',
      destinationCity: clampText(params.destinationCity, 80),
      destinationArea: safeDestArea.length >= 2 ? safeDestArea : 'Central District',
      hubAssigned: params.hubAssigned,
      moveDate: params.moveDate,
      timeWindow: params.timeWindow,
      packingTier: params.packingTier,
      originFloor: Math.min(60, Math.max(0, Math.round(params.originFloor))),
      destinationFloor: Math.min(60, Math.max(0, Math.round(params.destinationFloor))),
      hasElevatorOrigin: Boolean(params.hasElevatorOrigin),
      hasElevatorDest: Boolean(params.hasElevatorDest),
      distanceKm: Math.min(3000, Math.max(1, Math.round(params.distanceKm))),
      estimatedTotalKes: Math.max(1000, Math.round(params.estimatedTotalKes)),
      depositPaidKes: Math.max(0, Math.round(params.depositPaidKes)),
      specialInstructions: clampText(params.specialInstructions || '', 600),
      status: initialStatus,
      crewLeadName: '',
      vehiclePlate: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (params.initialItems.length > 0) {
      const batch = writeBatch(db);
      params.initialItems.slice(0, 25).forEach((item, index) => {
        const itemId = makeDocId(`it${index}`);
        const itemRef = doc(db, 'bookings', bookingId, 'items', itemId);
        batch.set(itemRef, {
          userId: params.uid,
          name: clampText(item.name, 100),
          room: clampText(item.room, 60),
          quantity: Math.min(200, Math.max(1, Math.round(item.quantity))),
          fragile: Boolean(item.fragile),
          packed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    }

    if (params.quoteId) {
      try {
        await updateDoc(doc(db, 'quotes', params.quoteId), {
          status: 'converted',
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Quote status update is non-blocking if quote was already converted
      }
    }

    return { bookingId, bookingRef };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function rescheduleBooking(
  bookingId: string,
  updates: {
    moveDate: string;
    timeWindow: TimeWindow;
    customerPhone: string;
    specialInstructions: string;
  }
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      moveDate: updates.moveDate,
      timeWindow: updates.timeWindow,
      customerPhone: clampText(updates.customerPhone, 32),
      specialInstructions: clampText(updates.specialInstructions, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateDispatch(
  bookingId: string,
  updates: {
    status: BookingStatus;
    crewLeadName: string;
    vehiclePlate: string;
    hubAssigned: HubName;
    depositPaidKes?: number;
  }
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    const payload: Record<string, unknown> = {
      status: updates.status,
      crewLeadName: clampText(updates.crewLeadName, 80),
      vehiclePlate: clampText(updates.vehiclePlate, 24),
      hubAssigned: updates.hubAssigned,
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.depositPaidKes === 'number' && !Number.isNaN(updates.depositPaidKes)) {
      payload.depositPaidKes = Math.min(15000000, Math.max(0, Math.round(updates.depositPaidKes)));
    }
    await updateDoc(doc(db, 'bookings', bookingId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addInventoryItem(
  bookingId: string,
  uid: string,
  item: { name: string; room: string; quantity: number; fragile: boolean }
): Promise<void> {
  const itemId = makeDocId('item');
  const path = `bookings/${bookingId}/items/${itemId}`;
  try {
    await setDoc(doc(db, 'bookings', bookingId, 'items', itemId), {
      userId: uid,
      name: clampText(item.name, 100),
      room: clampText(item.room, 60),
      quantity: Math.min(200, Math.max(1, Math.round(item.quantity))),
      fragile: Boolean(item.fragile),
      packed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleInventoryItemPacked(
  bookingId: string,
  itemId: string,
  packed: boolean
): Promise<void> {
  const path = `bookings/${bookingId}/items/${itemId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId, 'items', itemId), {
      packed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInventoryItem(bookingId: string, itemId: string): Promise<void> {
  const path = `bookings/${bookingId}/items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'bookings', bookingId, 'items', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserQuotes(
  uid: string,
  onData: (quotes: SavedQuote[]) => void
): () => void {
  const path = 'quotes';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    limit(25)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SavedQuote, 'id'>),
        }))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeUserBookings(
  uid: string,
  onData: (bookings: MoveBooking[]) => void
): () => void {
  const path = 'bookings';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    limit(25)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MoveBooking, 'id'>),
        }))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllBookingsAdmin(
  onData: (bookings: MoveBooking[]) => void
): () => void {
  const path = 'bookings';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MoveBooking, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllQuotesAdmin(
  onData: (quotes: SavedQuote[]) => void
): () => void {
  const path = 'quotes';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SavedQuote, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeBookingInventory(
  bookingId: string,
  onData: (items: BookingInventoryItem[]) => void
): () => void {
  const path = `bookings/${bookingId}/items`;
  const q = query(collection(db, 'bookings', bookingId, 'items'), orderBy('createdAt', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<BookingInventoryItem, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}
