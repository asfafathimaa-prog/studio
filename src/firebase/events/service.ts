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


export const addEvent = (firestore: Firestore, userId: string, collegeId: string, eventData: any) => {
    const eventsCollectionRef = collection(firestore, 'colleges', collegeId, 'events');
    const newEventData = {
        ...eventData,
        collegeId: collegeId,
        createdBy: userId,
        createdAt: serverTimestamp(),
        registeredCount: 0
    };
    
    return addDoc(eventsCollectionRef, newEventData)
        .catch(error => {
            const permissionError = new FirestorePermissionError({
                path: `/colleges/${collegeId}/events`,
                operation: 'create',
                requestResourceData: newEventData,
                uid: userId
            });
            errorEmitter.emit('permission-error', permissionError);
            throw error;
    });
};
