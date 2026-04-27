import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, collectionData, query, where, getDoc } from '@angular/fire/firestore';
import { Flight } from '../models';
import { from, Observable, switchMap, firstValueFrom } from 'rxjs';


@Injectable({ providedIn: 'root' })
export class FlightService {
  private firestore = inject(Firestore);
  private col = collection(this.firestore, 'flights');

  getAll(): Observable<Flight[]> {
    return collectionData(this.col, { idField: 'id' }) as Observable<Flight[]>;
  }

  getByStatus(status: Flight['status']): Observable<Flight[]> {
    const q = query(this.col, where('status', '==', status));
    return collectionData(q, { idField: 'id' }) as Observable<Flight[]>;
  }

  getByOriginDestination(origin: string, destination: string): Observable<Flight[]> {
    const q = query(this.col, where('origin', '==', origin), where('destination', '==', destination));
    return collectionData(q, { idField: 'id' }) as Observable<Flight[]>;
  }

  async getById(id: string): Promise<Flight | null> {
    const ref = doc(this.firestore, 'flights', id);
    const snap = await getDoc(ref);

    if (!snap.exists()) return null;

    return { id: snap.id, ...snap.data() } as Flight;
  }

  async create(flight: Omit<Flight, 'id'>): Promise<string> {
    const ref = await addDoc(this.col, flight);
    return ref.id;
  }

  async update(id: string, data: Partial<Flight>): Promise<void> {
    await updateDoc(doc(this.firestore, 'flights', id), data);
  }

  async cancel(id: string, reason: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'flights', id), { status: 'cancelled', cancelReason: reason });
  }

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'flights', id));
  }

  getLaterFlights(flightId: string): Observable<Flight[]> {
    return from(getDoc(doc(this.firestore, 'flights', flightId))).pipe(
      switchMap((snapshot) => {
        const original = snapshot.data() as Flight;

        const q = query(
          this.col,
          where('origin', '==', original.origin),
          where('destination', '==', original.destination),
          where('status', '==', 'scheduled'),
          where('departureTime', '>', original.departureTime)
        );

        return collectionData(q, { idField: 'id' }) as Observable<Flight[]>;
      })
    );
  }

  async markCompletedIfArrived(flights: Flight[]): Promise<void> {
    const now = new Date();

    for (const flight of flights) {
      const arrivalTime = new Date(flight.arrivalTime);

      if (
        (flight.status === 'scheduled' || flight.status === 'delayed') &&
        arrivalTime < now &&
        flight.id
      ) {
        await this.update(flight.id, { status: 'completed' });
      }
    }
  }

  async refreshCompletedStatuses(): Promise<void> {
    const scheduledFlights = await firstValueFrom(this.getByStatus('scheduled'));
    await this.markCompletedIfArrived(scheduledFlights);

    const delayedFlights = await firstValueFrom(this.getByStatus('delayed'));
    await this.markCompletedIfArrived(delayedFlights);
  }


}