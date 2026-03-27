import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, collectionData, query, where, getDocs } from '@angular/fire/firestore';
import { Notification, TimeOffRequest } from '../models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Timestamp } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private firestore = inject(Firestore);
  private col = collection(this.firestore, 'notifications');
  

  getByUser(userId: string): Observable<Notification[]> {
    const q = query(this.col, where('userId', '==', userId));
    return collectionData(q, { idField: 'id' }) as Observable<Notification[]>;
  }

  getUnreadByUser(userId: string): Observable<Notification[]> {
    const q = query(this.col, where('userId', '==', userId), where('read', '==', false));
    return collectionData(q, { idField: 'id' }) as Observable<Notification[]>;
  }

  async create(notification: Omit<Notification, 'id'>): Promise<string> {
    const ref = await addDoc(this.col, notification);
    return ref.id;
  }

  async markAsRead(id: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'notifications', id), { read: true });
  }

  async markAllAsRead(userId: string): Promise<void> {
    const q = query(this.col, where('userId', '==', userId), where('read', '==', false));
    const snap = await getDocs(q);
    const updates = snap.docs.map(d => updateDoc(d.ref, { read: true }));
    await Promise.all(updates);
  }

  getByStaff(staffId: string): Observable<TimeOffRequest[]> {
    const q = query(this.col, where('staffId', '==', staffId));
    return (collectionData(q, { idField: 'id' }) as Observable<TimeOffRequest[]>).pipe(
      map(requests => requests.map(r => ({
        ...r,
        startDate: (r.startDate as unknown as Timestamp).toDate(),
        endDate:   (r.endDate   as unknown as Timestamp).toDate(),
        createdAt: (r.createdAt as unknown as Timestamp).toDate(),
      })))
    );
  }

  async createTimeOff(request: Omit<TimeOffRequest, 'id'>): Promise<string> {
    const ref = await addDoc(this.col, request);
    return ref.id;
  }
}