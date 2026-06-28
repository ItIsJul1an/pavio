/**
 * @fileoverview Utility-Funktionen für Kartenberechnungen.
 *
 * Stellt mathematische Funktionen für Koordinatenberechnungen,
 * Distanzmessungen und Kartenanpassungen bereit.
 *
 * @module utils/mapUtils
 */

import type {Coordinate} from '../types/mapTypes.ts'

/**
 * Berechnet den geografischen Mittelpunkt aus mehreren Koordinaten.
 *
 * Verwendet eine einfache arithmetische Mittelwertberechnung,
 * die für kleine Gebiete ausreichend genau ist.
 *
 * @param coordinates - Array von Koordinaten
 * @returns Mittelpunkt-Koordinate oder {lat: 0, lng: 0} bei leerem Array
 *
 * @example
 * const center = calculateCenter([
 *   { lat: 48.2, lng: 16.3 },
 *   { lat: 48.3, lng: 16.4 }
 * ])
 * // => { lat: 48.25, lng: 16.35 }
 */
export const calculateCenter = (coordinates: Coordinate[]): Coordinate => {
    if (coordinates.length === 0) return {lat: 0, lng: 0}

    const total = coordinates.reduce((sum, coord) => ({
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

/**
 * Berechnet die Distanz zwischen zwei Koordinaten in Metern.
 *
 * Verwendet die Haversine-Formel für präzise Entfernungsberechnung
 * auf der Erdoberfläche unter Berücksichtigung der Erdkrümmung.
 *
 * @param firstPoint - Erste Koordinate
 * @param secondPoint - Zweite Koordinate
 * @returns Distanz in Metern
 *
 * @example
 * const distance = getDistanceInMeters(
 *   { lat: 48.2082, lng: 16.3738 }, // Wien
 *   { lat: 48.1351, lng: 11.5820 }  // München
 * )
 * // => ca. 356.000 Meter
 */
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

/**
 * Passt den Kartenausschnitt an, um alle Koordinaten sichtbar zu machen.
 *
 * Bei einem einzelnen Punkt wird auf diesen zentriert und ein
 * fester Zoom-Level gesetzt. Bei mehreren Punkten werden die
 * Bounds berechnet und mit Padding angewendet.
 *
 * @param map - Google Maps Instanz
 * @param coordinates - Array von anzuzeigenden Koordinaten
 * @param padding - Abstand zum Kartenrand in Pixeln (Standard: 56)
 *
 * @example
 * fitMapToBounds(mapInstance, closureCoordinates, 40)
 */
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