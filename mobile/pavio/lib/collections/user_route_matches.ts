import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
} from 'firebase/firestore'

import { db } from '../firebase'
import { UserRouteMatch } from '../../shared/types/user_route_match'

const colRef = collection(db, 'user_route_matches')

// CREATE

export function createUserRouteMatch(data: Omit<UserRouteMatch, 'id'>) {
    return addDoc(colRef, data)
}

// READ all matches for a user

export async function getUserRouteMatches(userId: string): Promise<UserRouteMatch[]> {
    const q = query(colRef, where('userId', '==', userId))
    const snap = await getDocs(q)

    return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    })) as UserRouteMatch[]
}

// READ all matches for a specific route

export async function getMatchesForRoute(routeId: string): Promise<UserRouteMatch[]> {
    const q = query(colRef, where('routeId', '==', routeId))
    const snap = await getDocs(q)

    return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    })) as UserRouteMatch[]
}