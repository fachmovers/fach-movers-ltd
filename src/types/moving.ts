import type { Timestamp } from 'firebase/firestore';

export type HubName =
  | 'Nairobi Westlands'
  | 'Nairobi Embakasi'
  | 'Mombasa'
  | 'Kitengela';

export type ServiceType =
  | 'residential'
  | 'corporate'
  | 'long_distance'
  | 'commercial';

export type PropertySize =
  | 'bedsitter'
  | '1_bedroom'
  | '2_bedroom'
  | '3_bedroom'
  | '4_plus_villa'
  | 'small_office'
  | 'enterprise_floor';

export type PackingTier = 'standard' | 'white_glove' | 'fragile_only';

export type TimeWindow =
  | '07:30 AM - 10:30 AM'
  | '11:00 AM - 02:00 PM'
  | '02:30 PM - 05:30 PM';

export type BookingStatus =
  | 'pending_survey'
  | 'confirmed'
  | 'crew_assigned'
  | 'packing'
  | 'in_transit'
  | 'completed'
  | 'cancelled';

export type QuoteStatus = 'saved' | 'converted' | 'expired';

export type ExtraServiceKey =
  | 'piano_safe_handling'
  | 'appliance_disconnect'
  | 'tv_mounting'
  | 'post_move_cleaning'
  | 'furniture_assembly'
  | 'transit_insurance_plus'
  | 'express_unpacking'
  | 'climate_storage';

export interface QuoteInput {
  serviceType: ServiceType;
  propertySize: PropertySize;
  originCity: string;
  originArea: string;
  destinationCity: string;
  destinationArea: string;
  originFloor: number;
  destinationFloor: number;
  hasElevatorOrigin: boolean;
  hasElevatorDest: boolean;
  packingTier: PackingTier;
  storageDays: number;
  extraServices: ExtraServiceKey[];
}

export interface QuoteBreakdown {
  distanceKm: number;
  baseFeeKes: number;
  distanceFeeKes: number;
  packingFeeKes: number;
  accessFeeKes: number;
  storageFeeKes: number;
  insuranceFeeKes: number;
  estimatedTotalKes: number;
  recommendedTruck: string;
  recommendedCrew: number;
  estimatedDurationHours: string;
  recommendedHub: HubName;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  preferredHub: HubName;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface SavedQuote {
  id: string;
  userId: string;
  referenceCode: string;
  serviceType: ServiceType;
  propertySize: PropertySize;
  originCity: string;
  originArea: string;
  destinationCity: string;
  destinationArea: string;
  distanceKm: number;
  originFloor: number;
  destinationFloor: number;
  hasElevatorOrigin: boolean;
  hasElevatorDest: boolean;
  packingTier: PackingTier;
  storageDays: number;
  extraServices: ExtraServiceKey[];
  baseFeeKes: number;
  distanceFeeKes: number;
  packingFeeKes: number;
  accessFeeKes: number;
  storageFeeKes: number;
  insuranceFeeKes: number;
  estimatedTotalKes: number;
  status: QuoteStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface MoveBooking {
  id: string;
  userId: string;
  bookingRef: string;
  quoteRef: string;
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
  status: BookingStatus;
  crewLeadName: string;
  vehiclePlate: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface BookingInventoryItem {
  id: string;
  userId: string;
  name: string;
  room: string;
  quantity: number;
  fragile: boolean;
  packed: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface DraftInventoryItem {
  localId: string;
  name: string;
  room: string;
  quantity: number;
  fragile: boolean;
}
