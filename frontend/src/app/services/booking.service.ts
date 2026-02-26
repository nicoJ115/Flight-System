import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, collectionData, query, where } from '@angular/fire/firestore';
import { Booking } from '../models';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private firestore = inject(Firestore);
  private col = collection(this.firestore, 'bookings');

  getAll(): Observable<Booking[]> {
    return collectionData(this.col, { idField: 'id' }) as Observable<Booking[]>;
  }

  getByCustomer(customerId: string): Observable<Booking[]> {
    const q = query(this.col, where('customerId', '==', customerId));
    return collectionData(q, { idField: 'id' }) as Observable<Booking[]>;
  }

  getByFlight(flightId: string): Observable<Booking[]> {
    const q = query(this.col, where('flightId', '==', flightId));
    return collectionData(q, { idField: 'id' }) as Observable<Booking[]>;
  }

  async create(booking: Omit<Booking, 'id'>): Promise<string> {
    const ref = await addDoc(this.col, booking);
    return ref.id;
  }

  async cancel(id: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'bookings', id), { status: 'cancelled' });
  }

  async refund(id: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'bookings', id), { status: 'refunded' });
  }
}