import type {LatLng} from 'react-native-maps'
import type {Closure} from '../types/closure'

const EARTH_RADIUS_METERS = 6371000
const DEFAULT_ROUTE_HAZARD_RADIUS_METERS = 120

const toRadians = (value: number) => value * Math.PI / 180

const getDistanceInMeters = (a: LatLng, b: LatLng) => {
    const deltaLat = toRadians(b.latitude - a.latitude)
    const deltaLng = toRadians(b.longitude - a.longitude)

    const lat1 = toRadians(a.latitude)
    const lat2 = toRadians(b.latitude)

    const haversine =
        Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
        Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(deltaLng / 2) *
        Math.sin(deltaLng / 2)

    return 2 * EARTH_RADIUS_METERS * Math.atan2(
        Math.sqrt(haversine),
        Math.sqrt(1 - haversine)
    )
}

const isClosureNearRoute = (
    closure: Closure,
    coordinates: LatLng[],
    radiusMeters = DEFAULT_ROUTE_HAZARD_RADIUS_METERS
) => {
    const closureCoordinate: LatLng = {
        latitude: closure.latitude,
        longitude: closure.longitude,
    }

    return coordinates.some((coordinate) => (
        getDistanceInMeters(coordinate, closureCoordinate) <= radiusMeters
    ))
}

const getClosuresAffectingRoute = (
    coordinates: LatLng[],
    closures: Closure[],
    radiusMeters = DEFAULT_ROUTE_HAZARD_RADIUS_METERS
) => {
    if (coordinates.length === 0) return []

    return closures.filter((closure) => (
        isClosureNearRoute(closure, coordinates, radiusMeters)
    ))
}

export {
    getClosuresAffectingRoute,
    DEFAULT_ROUTE_HAZARD_RADIUS_METERS
}