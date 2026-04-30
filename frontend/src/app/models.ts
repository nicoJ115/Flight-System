// user
export interface User {
  id: string;
  email: string;
  role: 'customer' | 'admin' | 'manager' | 'pilot' | 'flight_attendant' | 'baggage_handler';
  firstName: string;
  lastName: string;
  phone: string;
  milePoints: number;
  savedPaymentInfo?: {
    cardLast4: string;
    cardBrand: string;
    billingAddress: string;
  };
  createdAt: Date;
}

// flight
export interface Layover {
  location: string;
  duration: number;
  hotel: string | null;
  connectedFlightId: string | null;
  connectionChecked?: boolean;
  connectedFlightNumber?: string | null;
}

export interface Flight {
  id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: Date;
  arrivalTime: Date;
  status: 'scheduled' | 'cancelled' | 'delayed' | 'completed';
  aircraftType: string;
  totalSeats: number;
  availableSeats: number;
  miles: number;
  price: number;
  layovers: Layover[];
  cancelReason?: string;
  createdAt: Date;
  crew: string[];
}

// booking
export interface SpecialService {
  type: 'wheelchair' | 'priority_boarding' | 'meal_preference' | 'other';
  details: string;
}

export interface Booking {
  id: string;
  customerId: string;
  flightId: string;
  status: 'confirmed' | 'cancelled' | 'refunded';
  seatNumber: string;
  totalPrice: number;
  milesEarned: number;
  milesApplied: number;
  baggageInfo: {
    checkedBags: number;
    fees: number;
    specialItems: string[];
  };
  specialServices: SpecialService[];
  createdAt: Date;
  voucherIssued?: boolean;
}

// staff
export interface StaffAssignment {
  id: string;
  staffId: string;
  flightId: string;
  role: 'pilot' | 'flight_attendant' | 'baggage_handler';
  createdAt: Date;
}

export interface TimeOffRequest {
  id: string;
  staffId: string;
  startDate: Date;
  endDate: Date;
  status: 'pending' | 'approved' | 'denied';
  reason: string;
  reviewedBy: string | null;
  createdAt: Date;
}

// notification
export interface Notification {
  id: string;
  userId: string;
  type: 'flight_cancelled' | 'booking_confirmed' | 'miles_earned' | 'time_off_update';
  message: string;
  flightId: string | null;
  bookingId: string | null;
  read: boolean;
  createdAt: Date;
}

// Voucher 
export interface Voucher {
  id: string;
  bookingId: string;
  customerId: string;
  flightId: string;
  code: string;
  amount: number;
  status: 'active' | 'redeemed' | 'expired';
  reason: string;
  issuedAt: Date;
  expiresAt: Date | null;
  redeemedAt: Date | null;
}



