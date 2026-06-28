import {doc, getDoc, serverTimestamp, setDoc} from 'firebase/firestore'
import {db} from '../firebase'
import {PlaceSuggestion} from '../../shared/types/placesSearch'

const MAX_ROUTE_HISTORY_ITEMS = 10

interface UserRouteHistoryEntry extends PlaceSuggestion {
    usedAt: string
}

interface UserRouteHistoryDoc {
    userId: string
    entries: UserRouteHistoryEntry[]
    updatedAt?: unknown
}

const getRouteHistoryRef = (userId: string) => doc(db, 'user_route_history', userId)

const getUserRouteHistory = async (userId: string): Promise<UserRouteHistoryEntry[]> => {
    const snap = await getDoc(getRouteHistoryRef(userId))

    if (!snap.exists()) return []

    const data = snap.data() as UserRouteHistoryDoc

    return data.entries ?? []
}

const addUserRouteHistoryEntry = async (
    userId: string,
    destination: PlaceSuggestion
): Promise<UserRouteHistoryEntry[]> => {
    const currentEntries = await getUserRouteHistory(userId)

    const nextEntry: UserRouteHistoryEntry = {
        ...destination,
        usedAt: new Date().toISOString(),
    }

    const entriesWithoutDuplicate = currentEntries.filter(
        (entry) => entry.id !== destination.id
    )

    const nextEntries = [
        nextEntry,
        ...entriesWithoutDuplicate,
    ].slice(0, MAX_ROUTE_HISTORY_ITEMS)

    await setDoc(
        getRouteHistoryRef(userId),
        {
            userId,
            entries: nextEntries,
            updatedAt: serverTimestamp(),
        },
        {merge: true}
    )

    return nextEntries
}

export {
    getUserRouteHistory,
    addUserRouteHistoryEntry,
    UserRouteHistoryEntry,
}