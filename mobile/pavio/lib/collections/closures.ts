import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    Timestamp,
    onSnapshot,
    type QueryConstraint,
    type QueryDocumentSnapshot,
} from 'firebase/firestore'

import {db} from '../firebase';
import {Closure, ClosureType, LatLng} from '../../shared/types/closure';

const colRef = collection(db, 'closures')

const fallbackClosureType = (type: unknown): ClosureType => {
    const allowedTypes: ClosureType[] = [
        'construction',
        'maintenance',
        'alternating_traffic',
        'road_closure',
        'traffic_lights',
        'congestion',
        'event',
        'market',
        'procession',
        'hazard',
        'other',
    ]

    return allowedTypes.includes(type as ClosureType) ? type as ClosureType : 'other'
}

const toDate = (value: unknown): Date | undefined => {
    if (!value) return undefined

    if (value instanceof Date) return value

    if (value instanceof Timestamp) {
        return value.toDate()
    }

    if (typeof value === 'object' && 'toDate' in value) {
        return (value as Timestamp).toDate()
    }

    return undefined
}

const toLatLng = (coordinate: unknown): LatLng | null => {
    if (!coordinate || typeof coordinate !== 'object') return null

    const value = coordinate as {
        latitude?: unknown
        longitude?: unknown
        lat?: unknown
        lng?: unknown
    }

    const latitude = typeof value.latitude === 'number'
        ? value.latitude
        : typeof value.lat === 'number'
            ? value.lat
            : null

    const longitude = typeof value.longitude === 'number'
        ? value.longitude
        : typeof value.lng === 'number'
            ? value.lng
            : null

    if (latitude === null || longitude === null) return null

    return {latitude, longitude}
}

const toLatLngArray = (coordinates: unknown): LatLng[] => {
    if (!Array.isArray(coordinates)) return []

    return coordinates
        .map(toLatLng)
        .filter((coordinate): coordinate is LatLng => coordinate !== null)
}

const formatDateRange = (startDate?: Date, endDate?: Date) => {
    if (!startDate && !endDate) return undefined

    const formatter = new Intl.DateTimeFormat('de-AT', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    })

    if (startDate && endDate) {
        return `${formatter.format(startDate)} – ${formatter.format(endDate)}`
    }

    return formatter.format(startDate ?? endDate!)
}

const normalizeClosure = (id: string, data: Record<string, unknown>): Closure | null => {
    const latitude = typeof data.latitude === 'number' ? data.latitude : null
    const longitude = typeof data.longitude === 'number' ? data.longitude : null
    const coordinates = toLatLngArray(data.coordinates)
    const alternativeRouteData = data.alternativeRoute as Record<string, unknown> | undefined
    const alternativeRouteCoordinates = toLatLngArray(alternativeRouteData?.coordinates)

    const fallbackCoordinate = coordinates[0]

    if (latitude === null && !fallbackCoordinate) return null
    if (longitude === null && !fallbackCoordinate) return null

    const startDate = toDate(data.startDate)
    const endDate = toDate(data.endDate)
    const geometryType = data.geometryType === 'line' || data.geometryType === 'polygon'
        ? data.geometryType
        : 'point'

    return {
        id,
        title: typeof data.title === 'string' ? data.title : 'Sperre',
        description: typeof data.description === 'string' ? data.description : '',
        type: fallbackClosureType(data.type),
        latitude: latitude ?? fallbackCoordinate.latitude,
        longitude: longitude ?? fallbackCoordinate.longitude,
        geometryType,
        coordinates,
        polygon: geometryType === 'polygon' ? coordinates : undefined,
        dateRange: formatDateRange(startDate, endDate),
        startDate,
        endDate,
        remainingLabel: data.source === 'Gemeinde-Dashboard' ? 'Gemeinde' : undefined,
        source: typeof data.source === 'string' ? data.source : undefined,
        photoUrls: Array.isArray(data.photoUrls)
            ? data.photoUrls.filter((url): url is string => typeof url === 'string')
            : undefined,
        alternativeRoute: alternativeRouteCoordinates.length > 0
            ? {
                description: typeof alternativeRouteData?.description === 'string'
                    ? alternativeRouteData.description
                    : undefined,
                coordinates: alternativeRouteCoordinates,
                verifiedByMunicipality: alternativeRouteData?.verifiedByMunicipality === true,
            }
            : undefined,
        geohash: typeof data.geohash === 'string' ? data.geohash : '',
    }
}

// CREATE

export function createClosure(data: Omit<Closure, 'id'>) {
    return addDoc(colRef, data)
}


// READ

export async function getClosures(): Promise<Closure[]> {
    const snap = await getDocs(colRef)

    return snap.docs
        .map((d) => normalizeClosure(d.id, d.data()))
        .filter((closure): closure is Closure => closure !== null)
}

// read live

export function subscribeToClosures(
    onClosuresChange: (closures: Closure[]) => void,
    onError?: (error: Error) => void,
) {
    return onSnapshot(
        colRef,
        (snap) => {
            const closures = snap.docs
                .map((d) => normalizeClosure(d.id, d.data()))
                .filter((closure): closure is Closure => closure !== null)

            onClosuresChange(closures)
        },
        (error) => {
            onError?.(error)
        },
    )
}

// read by id

export async function getClosure(id: string): Promise<Closure | null> {
    const ref = doc(db, 'closures', id)
    const snap = await getDoc(ref)

    if (!snap.exists()) return null

    return normalizeClosure(snap.id, snap.data())
}

// read / filter by category

export async function getClosuresByType(type: Closure['type']) {
    const q = query(colRef, where('type', '==', type))
    const snap = await getDocs(q)

    return snap.docs
        .map((d) => normalizeClosure(d.id, d.data()))
        .filter((closure): closure is Closure => closure !== null)
}

// Paginated upcoming closures (for timeline "load more")

export interface UpcomingClosuresPage {
    closures: Closure[]
    nextCursor: QueryDocumentSnapshot | null
    hasMore: boolean
}

export async function fetchUpcomingClosuresPage(
    pageSize: number,
    cursor: QueryDocumentSnapshot | null,
): Promise<UpcomingClosuresPage> {

    const now = new Date()

    // Get closures that haven't ended yet (endDate >= now) or will start in the future
    const constraints: QueryConstraint[] = [
        where('endDate', '>=', Timestamp.fromDate(now)),
        orderBy('startDate', 'asc'),
        ...(cursor ? [startAfter(cursor)] : []),
        limit(pageSize),
    ]

    const snap = await getDocs(query(colRef, ...constraints))

    const closures = snap.docs
        .map((d) => normalizeClosure(d.id, d.data()))
        .filter((closure): closure is Closure => closure !== null)

    return {
        closures: closures,
        nextCursor: snap.docs.length === pageSize ? snap.docs[pageSize - 1] : null,
        hasMore: snap.docs.length === pageSize,
    }
}