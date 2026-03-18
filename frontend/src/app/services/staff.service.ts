import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, collectionData, query, where, getDocs } from '@angular/fire/firestore';
import { StaffAssignment, TimeOffRequest } from '../models';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StaffService {
  private firestore = inject(Firestore);
  private assignmentsCol = collection(this.firestore, 'staffAssignments');
  private timeOffCol = collection(this.firestore, 'TimeOffRequest');

  getTimeOff(): Observable<TimeOffRequest[]> {
    return collectionData(this.timeOffCol, { idField: 'id' }) as Observable<TimeOffRequest[]>;
  }

  getAssignmentsByFlight(flightId: string): Observable<StaffAssignment[]> {
    const q = query(this.assignmentsCol, where('flightId', '==', flightId));
    return collectionData(q, { idField: 'id' }) as Observable<StaffAssignment[]>;
  }

  getAssignmentsByStaff(staffId: string): Observable<StaffAssignment[]> {
    const q = query(this.assignmentsCol, where('staffId', '==', staffId));
    return collectionData(q, { idField: 'id' }) as Observable<StaffAssignment[]>;
  }

  async createAssignment(assignment: Omit<StaffAssignment, 'id'>): Promise<string> {
    const ref = await addDoc(this.assignmentsCol, assignment);
    return ref.id;
  }

  async deleteAssignment(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'staffAssignments', id));
  }

  getTimeOffByStaff(staffId: string): Observable<TimeOffRequest[]> {
    const q = query(this.timeOffCol, where('staffId', '==', staffId));
    return collectionData(q, { idField: 'id' }) as Observable<TimeOffRequest[]>;
  }

  getPendingTimeOff(): Observable<TimeOffRequest[]> {
    const q = query(this.timeOffCol, where('status', '==', 'pending'));
    return collectionData(q, { idField: 'id' }) as Observable<TimeOffRequest[]>;
  }

  async createTimeOffRequest(request: Omit<TimeOffRequest, 'id'>): Promise<string> {
    const ref = await addDoc(this.timeOffCol, request);
    return ref.id;
  }

  async reviewTimeOff(id: string, status: 'approved' | 'denied', reviewedBy: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'timeOffRequests', id), { status, reviewedBy });
  }
}