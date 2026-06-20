import * as ngeohash from 'ngeohash'
import { RouteBoundingBox, RouteCoordinate } from '../types/user_route'

// Same precision as closures (see seedScript) - 7 = ~150m.
const GEOHASH_PREFIX_PRECISION = 7

export function computeBoundingBox(coordinates: RouteCoordinate[]): RouteBoundingBox {
    const lats = coordinates.map((c) => c.latitude)
    const lngs = coordinates.map((c) => c.longitude)

    return {
        minLat: Math.min(...lats),
        maxLat: Math.max(...lats),
        minLng: Math.min(...lngs),
        maxLng: Math.max(...lngs),
    }
}

export function computeGeohashPrefix(boundingBox: RouteBoundingBox): string {
    const centerLat = (boundingBox.minLat + boundingBox.maxLat) / 2
    const centerLng = (boundingBox.minLng + boundingBox.maxLng) / 2

    return ngeohash.encode(centerLat, centerLng, GEOHASH_PREFIX_PRECISION)
}