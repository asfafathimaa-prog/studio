'use client';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  type User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { initializeFirebase } from '../';
import type { UserProfile } from '@/lib/types';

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
      const newUserProfile: UserProfile = {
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
        role: 'student',
      };
      await setDoc(userRef, newUserProfile);
    }
    
    return user;
  } catch (error) {
    console.error('Error during Google sign-in:', error);
    throw error;
  }
}

export async function signUpWithEmail(email: string, password: string, profileData: Partial<UserProfile>): Promise<User> {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;

    const newUserProfile: UserProfile = {
      uid: user.uid,
      name: profileData.name || 'New User',
      email: user.email,
      avatarUrl: user.photoURL || null,
      college: profileData.college || '',
      department: profileData.department || '',
      year: profileData.year || 1,
      interests: [],
      eventsRegistered: [],
      eventsAttended: [],
      role: 'student',
    };
    await setDoc(doc(firestore, 'users', user.uid), newUserProfile);
    
    return user;
  } catch (error) {
    console.error('Error during email sign-up:', error);
    throw error;
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error) {
    console.error('Error during email sign-in:', error);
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
