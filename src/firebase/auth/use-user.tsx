'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseAuthUser } from 'firebase/auth';
import { doc, onSnapshot, type DocumentData } from 'firebase/firestore';
import { useAuth, useFirestore } from '../provider';
import type { AppUser, UserProfile } from '@/lib/types';

export function useUser() {
  const auth = useAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth || !firestore) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (authUser: FirebaseAuthUser | null) => {
      setLoading(true);
      if (authUser) {
        const userRef = doc(firestore, 'users', authUser.uid);
        const unsubProfile = onSnapshot(userRef, (docSnap) => {
          const profileData = docSnap.data() as UserProfile | undefined;
          
          setUser({
            ...authUser,
            profile: profileData || null,
          });
          setLoading(false);
        }, (error) => {
          console.error("Error fetching user profile:", error);
          setUser({
            ...authUser,
            profile: null,
          });
          setLoading(false);
        });

        return () => unsubProfile();

      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  return { user, loading };
}
