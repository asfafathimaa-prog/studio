'use client';
import { useState, useEffect, useMemo } from 'react';
import {
  onSnapshot,
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  endBefore,
  limitToLast,
  type Query,
  type DocumentData,
  type QueryConstraint,
  collectionGroup,
} from 'firebase/firestore';
import { useFirestore } from '../provider';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

interface UseCollectionOptions {
  constraints?: QueryConstraint[];
  enabled?: boolean;
}

export function useCollection<T = DocumentData>(
  path: string,
  options?: UseCollectionOptions
) {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const constraints = options?.constraints || [];
  const enabled = options?.enabled === undefined ? true : options.enabled;

  const queryMemo = useMemo(() => {
    if (!firestore || !enabled) return null;
    const ref = collection(firestore, path);
    return query(ref, ...constraints);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore, path, JSON.stringify(constraints), enabled]);

  useEffect(() => {
    if (!queryMemo) {
      setLoading(false);
      setData(null);
      return;
    };
    setLoading(true);

    const unsubscribe = onSnapshot(
      queryMemo,
      (snapshot) => {
        const result: T[] = [];
        snapshot.forEach((doc) => {
          result.push({ id: doc.id, ...doc.data() } as T);
        });
        setData(result);
        setLoading(false);
      },
      (err) => {
        const permissionError = new FirestorePermissionError({
          path: path,
          operation: 'list'
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [queryMemo, path]);

  return { data, loading, error };
}
