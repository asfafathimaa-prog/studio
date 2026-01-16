'use client';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { initializeFirebase } from '../';

const { auth, firestore } = initializeFirebase();
const provider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    // Create user profile in Firestore if it doesn't exist
    const userRef = doc(firestore, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      const newUserProfile = {
        uid: user.uid,
        name: user.displayName || 'New User',
        email: user.email,
        avatarUrl: user.photoURL,
        college: '',
        department: '',
        year: 1,
        interests: [],
        eventsRegistered: [],
        eventsAttended: [],
      };
      await setDoc(userRef, newUserProfile);
    }
    
    return user;
  } catch (error) {
    console.error('Error during Google sign-in:', error);
    throw error;
  }
}

export async function signOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
  }
}
