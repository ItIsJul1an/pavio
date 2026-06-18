import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    query,
    where,
    Timestamp,
} from 'firebase/firestore'

import {db} from '../firebase';
import {Closure} from '../../shared/types/closure';

const colRef = collection(db, 'closures')

// CREATE

export function createClosure(data: Omit<Closure, 'id'>) {
    return addDoc(colRef, data)
}


// READ

export async function getClosures(): Promise<Closure[]> {
    const snap = await getDocs(colRef)

    return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    })) as Closure[]
}

// read by id

export async function getClosure(id: string): Promise<Closure | null> {
    const ref = doc(db, 'closures', id)
    const snap = await getDoc(ref)

    if (!snap.exists()) return null

    return {
        id: snap.id,
        ...snap.data(),
    } as Closure
}

// read / filter by category

export async function getClosuresByType(type: Closure['type']) {
    const q = query(colRef, where('type', '==', type))
    const snap = await getDocs(q)

    return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    })) as Closure[]
}




