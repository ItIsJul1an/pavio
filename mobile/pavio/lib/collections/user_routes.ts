import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    deleteDoc,
    doc,
    query,
    where,
    updateDoc
} from 'firebase/firestore'

import { db } from '../firebase'
import { UserRoute } from '../../shared/types/user_route'

const colRef = collection(db, 'user_routes')

// CREATE

export function createUserRoute(data: Omit<UserRoute, 'id'>) {
    return addDoc(colRef, data)
}

// READ all routes for a user

export async function getUserRoutes(userId: string): Promise<UserRoute[]> {
    const q = query(colRef, where('userId', '==', userId))
    const snap = await getDocs(q)

    return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    })) as UserRoute[]
}

// READ single route

export async function getUserRoute(id: string): Promise<UserRoute | null> {
    const ref = doc(db, 'user_routes', id)
    const snap = await getDoc(ref)

    if (!snap.exists()) return null

    return {
        id: snap.id,
        ...snap.data(),
    } as UserRoute
}

// UPDATE

export function updateUserRoute(id: string, data: Partial<Omit<UserRoute, 'id' | 'userId'>>) {
    const ref = doc(db, 'user_routes', id)
    return updateDoc(ref, data)
}

// DELETE

export async function deleteUserRoute(id: string) {
    const ref = doc(db, 'user_routes', id)
    return deleteDoc(ref)
}