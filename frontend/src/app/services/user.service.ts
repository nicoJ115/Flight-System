import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, getDoc, setDoc, updateDoc, collectionData } from '@angular/fire/firestore';
import { User } from '../models';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {
  private firestore = inject(Firestore);
  private col = collection(this.firestore, 'users');

  getAll(): Observable<User[]> {
    return collectionData(this.col, { idField: 'id' }) as Observable<User[]>;
  }

  async getById(id: string): Promise<User | null> {
    const snap = await getDoc(doc(this.firestore, 'users', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as User) : null;
  }

  async create(user: User): Promise<void> {
    await setDoc(doc(this.firestore, 'users', user.id), user);
  }

  async update(id: string, data: Partial<User>): Promise<void> {
    await updateDoc(doc(this.firestore, 'users', id), data);
  }
}