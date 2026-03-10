'''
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
  price: number;
  layovers: Layover[];
  cancelReason?: string;
  createdAt: Date;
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
'''
import pandas as pd
import firebase_admin
from firebase_admin import credentials, firestore  


# Chagne the key  based on where your service key is located on your computer 
key = r"C:\Users\chimp\Documents\Agile 3\project-repository-agile-3\data-upload\project-firebase-agile-3-firebase-adminsdk-fbsvc-7ad8832083.json"

cred = credentials.Certificate(key)
firebase_admin.initialize_app(cred)

db = firestore.client() # type: ignore

# Load Excel file
# Change theshee name based on the sheet you want to upload
df = pd.read_excel("airline_dummy_data.xlsx", sheet_name="Flights")

# Change the collection based on what collection you want to add
collection_name = "flights"

for index, row in df.iterrows():
    data = row.to_dict()
    
    # Optional: use ID column as document ID
    doc_id = str(data.get("id", index))
    
    db.collection(collection_name).document(doc_id).set(data)

print("Upload complete!")