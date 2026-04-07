import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, collectionData, query, where, deleteDoc } from '@angular/fire/firestore';
import { Booking } from '../models';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private firestore = inject(Firestore);
  private col = collection(this.firestore, 'Booking');

  getAll(): Observable<Booking[]> {
    return collectionData(this.col, { idField: 'id' }) as Observable<Booking[]>;
  }

  getByCustomer(customerId: string): Observable<Booking[]> {
    const q = query(this.col, where('customerId', '==', customerId));
    return collectionData(q, { idField: 'id' }) as Observable<Booking[]>;
  }

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'Booking', id));
  }

  getByFlight(flightId: string): Observable<Booking[]> {
    const q = query(this.col, where('flightId', '==', flightId));
    return collectionData(q, { idField: 'id' }) as Observable<Booking[]>;
  }

  async getByFlightOnce(flightId: string): Promise<Booking[]> {
    return await firstValueFrom(this.getByFlight(flightId));
  }

  async create(booking: Omit<Booking, 'id'>): Promise<string> {
    const ref = await addDoc(this.col, booking);
    return ref.id;
  }

  async update(id: string, data: Partial<Booking>): Promise<void> {
    await updateDoc(doc(this.firestore, 'Booking', id), data);
  }

  async cancel(id: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'Bookings', id), { status: 'cancelled' });
  }

  async refund(id: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'Bookings', id), { status: 'refunded' });
  }

  
  async reschedule(bookingId: string, newFlightId: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'Booking', bookingId), { flightId: newFlightId });
  }

  
}