import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { User, Flight, Booking, StaffAssignment, TimeOffRequest, Notification, Layover, SpecialService } from './models';



export const firebaseConfig = {
  apiKey: "AIzaSyCnrNujindFU5itPa7Gkaf9BfmPWX8571E",
  authDomain: "project-firebase-agile-3.firebaseapp.com",
  projectId: "project-firebase-agile-3",
  storageBucket: "project-firebase-agile-3.firebasestorage.app",
  messagingSenderId: "688480576824",
  appId: "1:688480576824:web:87c3725ff8b006a6140dcd"
};


export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore()),
    provideAuth(() => getAuth()),
  ]
};

// export const appConfig: ApplicationConfig = {
//   providers: [
//     provideFirebaseApp(() => initializeApp(firebaseConfig)),
//     provideFirestore(() => getFirestore()),
//     provideAuth(() => getAuth()),
//   ]
// };  


// export const appConfig: ApplicationConfig = {
//   providers: [provideZoneChangeDetection({ eventCoalescing: true }), provideRouter(routes)]
// };
