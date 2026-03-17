import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, getDoc, setDoc, updateDoc, collectionData, deleteDoc, query, where, getDocs } from '@angular/fire/firestore';
import { User } from '../models';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {
  private firestore = inject(Firestore);
  private col = collection(this.firestore, 'User');

  getAll(): Observable<User[]> {
    return collectionData(this.col, { idField: 'id' }) as Observable<User[]>;
  }

  async getById(id: string): Promise<User | null> {
    const snap = await getDoc(doc(this.firestore, 'User', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as User) : null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const q = query(this.col, where('email', '==', email));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      return { id: docSnap.id, ...docSnap.data() } as User;
    }
    return null;
  }

  async create(user: User): Promise<void> {
    await setDoc(doc(this.firestore, 'User', user.id), user);
  }

  async update(id: string, data: Partial<User>): Promise<void> {
    await updateDoc(doc(this.firestore, 'User', id), data);
  }

    async delete(id: string): Promise<void> {
      await deleteDoc(doc(this.firestore, 'User', id));
    }
}