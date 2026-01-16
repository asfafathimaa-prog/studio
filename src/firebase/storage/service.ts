'use client';
import { getDownloadURL, ref, uploadBytes, type FirebaseStorage } from 'firebase/storage';

export async function uploadFile(storage: FirebaseStorage, file: File, path: string): Promise<string> {
    if (!storage) {
        throw new Error("Firebase Storage is not initialized.");
    }
    const fileId = `${Date.now()}-${Math.random().toString(36).substring(2)}`;
    const storageRef = ref(storage, `${path}/${fileId}-${file.name}`);
    await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(storageRef);
    return downloadUrl;
}
