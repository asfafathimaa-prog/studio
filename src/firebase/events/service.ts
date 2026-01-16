'use client';

import { doc, updateDoc, arrayUnion, arrayRemove, Firestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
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


export const addEvent = (firestore: Firestore, userId: string | undefined, eventData: any) => {
    const eventsCollectionRef = collection(firestore, 'events');
    const newEventData = {
        ...eventData,
        createdBy: userId || 'anonymous',
        createdAt: serverTimestamp(),
        registeredCount: 0
    };
    
    return addDoc(eventsCollectionRef, newEventData)
        .catch(error => {
            const permissionError = new FirestorePermissionError({
                path: `/events`,
                operation: 'create',
                requestResourceData: newEventData,
                uid: userId || 'anonymous'
            });
            errorEmitter.emit('permission-error', permissionError);
            throw error;
    });
};
