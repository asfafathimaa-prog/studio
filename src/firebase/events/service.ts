'use client';

import { doc, updateDoc, arrayUnion, arrayRemove, Firestore } from 'firebase/firestore';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export const registerForEvent = (firestore: Firestore, userId: string, eventId: string) => {
    const userRef = doc(firestore, 'users', userId);
    return updateDoc(userRef, {
        eventsRegistered: arrayUnion(eventId)
    }).catch(error => {
        const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'update',
            requestResourceData: { eventsRegistered: `arrayUnion(${eventId})` },
            uid: userId
        });
        errorEmitter.emit('permission-error', permissionError);
        throw error;
    });
};

export const unregisterForEvent = (firestore: Firestore, userId: string, eventId: string) => {
    const userRef = doc(firestore, 'users', userId);
    return updateDoc(userRef, {
        eventsRegistered: arrayRemove(eventId)
    }).catch(error => {
        const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'update',
            requestResourceData: { eventsRegistered: `arrayRemove(${eventId})` },
            uid: userId
        });
        errorEmitter.emit('permission-error', permissionError);
        throw error;
    });
};
