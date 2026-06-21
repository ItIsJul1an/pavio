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

const getClosureHazardCoordinates = (closure: Closure): LatLng[] => {
    const fallbackCoordinate: LatLng = {
        latitude: closure.latitude,
        longitude: closure.longitude,
    }

    if (closure.geometryType === 'polygon' && (closure.polygon?.length ?? 0) > 0) {
        return closure.polygon!
    }

    if ((closure.coordinates?.length ?? 0) > 0) {
        return closure.coordinates!
    }

    return [fallbackCoordinate]
}

const isCoordinateNearRoute = (
    hazardCoordinate: LatLng,
    routeCoordinates: LatLng[],
    radiusMeters: number,
) => {
    return routeCoordinates.some((routeCoordinate) => (
        getDistanceInMeters(routeCoordinate, hazardCoordinate) <= radiusMeters
    ))
}

const isClosureNearRoute = (
    closure: Closure,
    coordinates: LatLng[],
    radiusMeters = DEFAULT_ROUTE_HAZARD_RADIUS_METERS
) => {
    const closureCoordinates = getClosureHazardCoordinates(closure)

    return closureCoordinates.some((closureCoordinate) => (
        isCoordinateNearRoute(closureCoordinate, coordinates, radiusMeters)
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