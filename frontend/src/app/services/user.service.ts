import { inject, Injectable } from '@angular/core';
import { Firestore, collection, doc, getDoc, setDoc, updateDoc, collectionData, deleteDoc, query, where, getDocs } from '@angular/fire/firestore';
import { User } from '../models';
import { Observable } from 'rxjs';
import { firebaseConfig } from '../app.config';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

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

  // async create(user: User): Promise<void> {
  //   await setDoc(doc(this.firestore, 'User', user.id), user);
  // }

  async getUserByEmail(email: string): Promise<User | null> {
    const q = query(this.col, where('email', '==', email));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      return { id: docSnap.id, ...docSnap.data() } as User;
    }
    return null;
  }

  async getAllStaff(): Promise<User[]> {
    const staffRoles = ['pilot', 'flight_attendant', 'baggage_handler', 'manager', 'admin'];

    const staffQuery = query(
      this.col,
      where('role', 'in', staffRoles)
    );

    const snapshot = await getDocs(staffQuery);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as User[];
  }

  async create(user: User, password?: string): Promise<void> {
    if (password) {
      // Create auth user using secondary app so the current admin user isn't logged out
      const secondaryApp = initializeApp(firebaseConfig, 'SecondaryApp' + Date.now());
      const secondaryAuth = getAuth(secondaryApp);
      try {
        const userCredential = await createUserWithEmailAndPassword(secondaryAuth, user.email, password);
        user.id = userCredential.user.uid;
      } finally {
        await deleteApp(secondaryApp);
      }
    }

    if (user.id) {
      await setDoc(doc(this.firestore, 'User', user.id), user);
    } else {
      const newDocRef = doc(collection(this.firestore, 'User'));
      await setDoc(newDocRef, { ...user, id: newDocRef.id });
    }
  }

  // async create(user: User): Promise<void> {
  //   await setDoc(doc(this.firestore, 'User', user.id), user);
  // }

  // Full customer ACCOUNT
  async createCustomer(user: User): Promise<void> {
    const customerData = {
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      milePoints: user.milePoints,
      savedPaymentInfo: user.savedPaymentInfo,
      createdAt: user.createdAt,
    };

    const customerRef = doc(this.firestore, 'User', user.id);
    await setDoc(customerRef, customerData);
  }

  // Staff account 
  async createStaff(user: User): Promise<void> {
    const staffData = {
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      createdAt: user.createdAt,
    };

    const staffRef = doc(this.firestore, 'User', user.id);
    await setDoc(staffRef, staffData);
  }

    async createAdmin(user: User): Promise<void> {
    const adminData = {
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      createdAt: user.createdAt,
    };

    const adminRef = doc(this.firestore, 'User', user.id);
    await setDoc(adminRef, adminData);
  }

  // Check if email is already in use
private async isEmailTaken(email: string): Promise<boolean> {
  const usersRef = collection(this.firestore, 'User');
  const emailQuery = query(usersRef, where('email', '==', email));
  const snapshot = await getDocs(emailQuery);
  return !snapshot.empty;
}

// Check if role is a valid staff role
private isStaffRole(role: string): boolean {
  const staffRoles = ['admin', 'manager', 'pilot', 'flight_attendant', 'baggage_handler'];
  return staffRoles.includes(role);
}

// Check if role is a valid customer role
private isCustomerRole(role: string): boolean {
  return role === 'customer';
}

// Check if the user has the correct role to access the system
async isValidRole(email: string, role: string): Promise<boolean> {
  const usersRef = collection(this.firestore, 'User');
  const roleQuery = query(usersRef, where('email', '==', email), where('role', '==', role));
  const snapshot = await getDocs(roleQuery);
  return !snapshot.empty;
}

  async update(id: string, data: Partial<User>): Promise<void> {
    await updateDoc(doc(this.firestore, 'User', id), data);
  }

    async delete(id: string): Promise<void> {
      await deleteDoc(doc(this.firestore, 'User', id));
    }
}