import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

import { useUser } from './auth/use-user';
import { useCollection } from './firestore/use-collection';
import { useDoc } from './firestore/use-doc';
import { FirebaseProvider, useFirebase, useFirebaseApp, useAuth, useFirestore } from './provider';
import { FirebaseClientProvider } from './client-provider';

let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

function initializeFirebase() {
  if (
    !firebaseConfig.apiKey ||
    firebaseConfig.apiKey === 'YOUR_API_KEY'
  ) {
    console.error(`
*******************************************************************************
* FIREBASE CONFIGURATION ERROR                                                *
*******************************************************************************
* Your Firebase configuration in 'src/firebase/config.ts' is using            *
* placeholder values. Please replace them with your actual project            *
* configuration from the Firebase console for the app to work correctly.      *
*                                                                             *
* You can find your project's web app configuration in the Firebase console:  *
* Project Settings > General > Your apps > Web app > SDK setup and config.    *
*******************************************************************************
    `);
  }
  if (getApps().length === 0) {
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
  }
  return { firebaseApp, auth, firestore };
}

export {
  initializeFirebase,
  FirebaseProvider,
  FirebaseClientProvider,
  useUser,
  useCollection,
  useDoc,
  useFirebase,
  useFirebaseApp,
  useAuth,
  useFirestore,
};
