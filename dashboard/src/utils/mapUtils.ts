import type {Coordinate} from '../types/mapTypes.ts'

export const calculateCenter = (coordinates: Coordinate[]): Coordinate => {
    if (coordinates.length === 0) {
        return {lat: 0, lng: 0}
    }

    const total = coordinates.reduce(
        (sum, coord) => ({
            lat: sum.lat + coord.lat,
            lng: sum.lng + coord.lng,
        }),
        {lat: 0, lng: 0}
    )

    return {
        lat: total.lat / coordinates.length,
        lng: total.lng / coordinates.length,
    }
}

export const getDistanceInMeters = (
    firstPoint: Coordinate,
    secondPoint: Coordinate
): number => {
    const earthRadiusInMeters = 6371000
    const firstLatitude = (firstPoint.lat * Math.PI) / 180
    const secondLatitude = (secondPoint.lat * Math.PI) / 180
    const latitudeDifference = ((secondPoint.lat - firstPoint.lat) * Math.PI) / 180
    const longitudeDifference = ((secondPoint.lng - firstPoint.lng) * Math.PI) / 180

    const haversine =
        Math.sin(latitudeDifference / 2) * Math.sin(latitudeDifference / 2) +
        Math.cos(firstLatitude) *
        Math.cos(secondLatitude) *
        Math.sin(longitudeDifference / 2) *
        Math.sin(longitudeDifference / 2)

    const angularDistance = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))

    return earthRadiusInMeters * angularDistance
}

export const fitMapToBounds = (
    map: google.maps.Map,
    coordinates: Coordinate[],
    padding: number = 56
): void => {
    if (coordinates.length === 0) return

    if (coordinates.length === 1) {
        map.setCenter(coordinates[0])
        map.setZoom(15)

        return
    }

    const bounds = new google.maps.LatLngBounds()

    coordinates.forEach((coord) => bounds.extend(coord))
    map.fitBounds(bounds, padding)
}