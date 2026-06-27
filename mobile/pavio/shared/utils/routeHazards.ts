/**
 * @fileoverview Echtzeit-Sperrenprüfung für Routen
 *
 * Dieses Modul enthält Funktionen zur schnellen Prüfung, welche Sperren
 * eine gegebene Route betreffen. Im Gegensatz zu {@link routeClosureCheck}
 * arbeitet dieses Modul mit einfacher Punkt-zu-Punkt-Distanzberechnung
 * (Haversine) statt mit Turf.js Geometrie-Operationen.
 *
 * **Anwendungsfall:**
 * Schnelle Echtzeit-Prüfung beim Routing, z.B. wenn eine Route gerade
 * berechnet wurde und sofort geprüft werden soll, ob Sperren vorliegen.
 *
 * @module utils/routeHazards
 *
 * @example
 * ```typescript
 * import { getClosuresAffectingRoute } from './routeHazards';
 *
 * // Route von Google Directions API
 * const routeCoordinates = directionsResult.coordinates;
 *
 * // Alle bekannten Sperren
 * const allClosures = await fetchClosures();
 *
 * // Sperren auf der Route finden
 * const affectedClosures = getClosuresAffectingRoute(
 *   routeCoordinates,
 *   allClosures
 * );
 *
 * if (affectedClosures.length > 0) {
 *   showWarning('Achtung! Sperren auf deiner Route!');
 * }
 * ```
 */

import type {LatLng} from 'react-native-maps'
import type {Closure} from '../types/closure'

/**
 * Erdradius in Metern für Haversine-Berechnungen.
 *
 * Verwendet den mittleren Erdradius für WGS84.
 *
 * @constant {number}
 */
const EARTH_RADIUS_METERS = 6371000

/**
 * Standard-Radius in Metern für die Sperren-Erkennung.
 *
 * Eine Sperre gilt als "auf der Route", wenn sie maximal
 * diesen Abstand zu einem Punkt der Route hat.
 *
 * Der Standardwert von 50m ist absichtlich konservativ gewählt,
 * um nur wirklich relevante Sperren anzuzeigen.
 *
 * @constant {number}
 * @default 50
 */
const DEFAULT_ROUTE_HAZARD_RADIUS_METERS = 50

/**
 * Konvertiert Grad in Radiant.
 *
 * @param value - Winkel in Grad
 * @returns Winkel in Radiant
 *
 * @internal
 */
const toRadians = (value: number) => value * Math.PI / 180

/**
 * Berechnet die Distanz zwischen zwei Koordinaten in Metern.
 *
 * Verwendet die Haversine-Formel für genaue Distanzberechnung
 * auf einer Kugeloberfläche (Erde).
 *
 * @param a - Erste Koordinate
 * @param b - Zweite Koordinate
 * @returns Distanz in Metern
 *
 * @see {@link https://en.wikipedia.org/wiki/Haversine_formula} - Haversine-Formel
 *
 * @internal
 *
 * @example
 * ```typescript
 * const wien: LatLng = { latitude: 48.2082, longitude: 16.3738 };
 * const linz: LatLng = { latitude: 48.3069, longitude: 14.2858 };
 *
 * const distance = getDistanceInMeters(wien, linz);
 * // Ergebnis: ca. 154.000 (154 km)
 * ```
 */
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

/**
 * Extrahiert alle relevanten Koordinaten einer Sperre.
 *
 * Sperren können verschiedene Geometrietypen haben:
 * - Polygon: Gibt alle Polygon-Punkte zurück
 * - Linie: Gibt alle Linien-Punkte zurück
 * - Punkt: Gibt den Mittelpunkt zurück
 *
 * @param closure - Die Sperre
 * @returns Array aller relevanten Koordinaten
 *
 * @internal
 */
const getClosureHazardCoordinates = (closure: Closure): LatLng[] => {
    const fallbackCoordinate: LatLng = {
        latitude: closure.latitude,
        longitude: closure.longitude,
    }

    // Polygon-Sperre: Alle Eckpunkte prüfen
    if (closure.geometryType === 'polygon' && (closure.polygon?.length ?? 0) > 0) {
        return closure.polygon!
    }

    // Linien-Sperre: Alle Linienpunkte prüfen
    if ((closure.coordinates?.length ?? 0) > 0) {
        return closure.coordinates!
    }

    // Punkt-Sperre: Nur Mittelpunkt
    return [fallbackCoordinate]
}

/**
 * Prüft, ob eine Koordinate nahe an einer Route liegt.
 *
 * @param hazardCoordinate - Die zu prüfende Koordinate
 * @param routeCoordinates - Alle Punkte der Route
 * @param radiusMeters - Maximale Distanz in Metern
 * @returns `true` wenn die Koordinate innerhalb des Radius liegt
 *
 * @internal
 */
const isCoordinateNearRoute = (
    hazardCoordinate: LatLng,
    routeCoordinates: LatLng[],
    radiusMeters: number,
) => {
    return routeCoordinates.some((routeCoordinate) => (
        getDistanceInMeters(routeCoordinate, hazardCoordinate) <= radiusMeters
    ))
}

/**
 * Prüft, ob eine Sperre nahe an einer Route liegt.
 *
 * Berücksichtigt alle Koordinaten der Sperre (Polygon-Ecken,
 * Linienpunkte oder Mittelpunkt) und prüft, ob mindestens
 * eine davon innerhalb des Radius zu einem Routenpunkt liegt.
 *
 * @param closure - Die zu prüfende Sperre
 * @param coordinates - Alle Punkte der Route
 * @param radiusMeters - Maximale Distanz in Metern (Standard: 50m)
 * @returns `true` wenn die Sperre die Route betrifft
 *
 * @internal
 */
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

/**
 * Filtert alle Sperren, die eine gegebene Route betreffen.
 *
 * Diese Funktion ist optimiert für Echtzeit-Verwendung beim Routing.
 * Sie prüft für jede Sperre, ob mindestens ein Punkt der Sperre
 * innerhalb des angegebenen Radius zu einem Punkt der Route liegt.
 *
 * @param coordinates - Array aller Koordinatenpunkte der Route
 * @param closures - Array aller bekannten Sperren
 * @param radiusMeters - Erkennungsradius in Metern (Standard: 50m)
 * @returns Array aller Sperren, die die Route betreffen
 *
 * @example
 * ```typescript
 * // Nach Routenberechnung
 * const routeResult = await googleDirections.getRoute(origin, destination);
 *
 * // Sperren aus dem State/Context
 * const closures = useClosures();
 *
 * // Betroffene Sperren ermitteln
 * const hazards = getClosuresAffectingRoute(
 *   routeResult.coordinates,
 *   closures,
 *   100  // Größerer Radius für mehr Sicherheit
 * );
 *
 * // Route als blockiert markieren
 * const routeInfo: RouteInfo = {
 *   ...routeResult,
 *   affectedClosures: hazards,
 *   isBlocked: hazards.length > 0
 * };
 * ```
 *
 * @example
 * ```typescript
 * // Mit Standard-Radius
 * const hazards = getClosuresAffectingRoute(coordinates, closures);
 *
 * // Mit benutzerdefiniertem Radius (z.B. für Fahrrad-Routen)
 * const hazardsBike = getClosuresAffectingRoute(coordinates, closures, 30);
 * ```
 *
 * @remarks
 * **Performance-Hinweis:** Diese Funktion hat O(n*m) Komplexität,
 * wobei n = Anzahl Sperren und m = Anzahl Routenpunkte.
 * Für sehr lange Routen oder viele Sperren kann die Berechnung
 * merklich Zeit in Anspruch nehmen.
 *
 * Für gespeicherte Routen wird stattdessen {@link routeClosureCheck}
 * mit Turf.js verwendet, das durch BoundingBox-Pre-Checks optimiert ist.
 */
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