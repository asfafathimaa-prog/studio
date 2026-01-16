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
import { adminEmails } from '@/lib/admins';

const { auth, firestore } = initializeFirebase();
const provider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const userRef = doc(firestore, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    const isUserAdmin = user.email ? adminEmails.includes(user.email) : false;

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
        role: isUserAdmin ? 'admin' : 'student',
      };
      await setDoc(userRef, newUserProfile);
    } else {
      // If user exists, check if their role needs to be updated
      const userProfile = userSnap.data() as UserProfile;
      const newRole = isUserAdmin ? 'admin' : userProfile.role === 'admin' ? 'student' : userProfile.role;
      if (newRole !== userProfile.role) {
         await setDoc(userRef, { role: newRole }, { merge: true });
      }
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

    const isUserAdmin = adminEmails.includes(email);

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
      role: isUserAdmin ? 'admin' : 'student',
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
    const user = result.user;
    
    // Also check and update role on email/password sign-in
    const userRef = doc(firestore, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    if(userSnap.exists()) {
        const userProfile = userSnap.data() as UserProfile;
        const isUserAdmin = user.email ? adminEmails.includes(user.email) : false;
        const newRole = isUserAdmin ? 'admin' : userProfile.role === 'admin' ? 'student' : userProfile.role;
        if (newRole !== userProfile.role) {
            await setDoc(userRef, { role: newRole }, { merge: true });
        }
    }

    return user;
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
