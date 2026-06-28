/**
 * @fileoverview Geografische Hilfsfunktionen für Routen
 *
 * Dieses Modul enthält Utility-Funktionen für geografische Berechnungen
 * auf Routen, insbesondere für die Berechnung von Bounding Boxes und
 * Geohash-Präfixen für räumliche Indexierung in Firestore.
 *
 * @module utils/routeGeo
 *
 * @example
 * ```typescript
 * import { computeBoundingBox, computeGeohashPrefix } from './routeGeo';
 *
 * const coordinates = [
 *   { latitude: 48.2082, longitude: 16.3738 },
 *   { latitude: 48.2100, longitude: 16.3800 },
 * ];
 *
 * const bbox = computeBoundingBox(coordinates);
 * const geohash = computeGeohashPrefix(bbox);
 * ```
 */

import * as ngeohash from 'ngeohash'
import {RouteBoundingBox, RouteCoordinate} from '../types/user_route'

/**
 * Präzision für Geohash-Präfixe.
 *
 * Ein Wert von 7 entspricht einer Zellgröße von ca. 150m x 150m.
 * Diese Präzision entspricht der Geohash-Präzision, die auch für
 * Closures verwendet wird (siehe seedScript), um effiziente
 * räumliche Abfragen zu ermöglichen.
 *
 * @constant {number}
 * @default 7
 *
 * @see {@link https://en.wikipedia.org/wiki/Geohash#Cell_Dimensions} - Geohash Zellgrößen
 */
const GEOHASH_PREFIX_PRECISION = 7

/**
 * Berechnet die Bounding Box (umschließendes Rechteck) für eine Route.
 *
 * Die Bounding Box ist das kleinste achsenparallele Rechteck, das alle
 * Koordinatenpunkte der Route enthält. Sie wird für schnelle räumliche
 * Vorfilterung bei der Sperren-Prüfung verwendet.
 *
 * @param coordinates - Array aller Koordinatenpunkte der Route
 * @returns Die Bounding Box mit min/max Werten für Latitude und Longitude
 *
 * @throws {Error} Wenn das coordinates-Array leer ist (implizit durch Math.min/max)
 *
 * @example
 * ```typescript
 * const routeCoordinates: RouteCoordinate[] = [
 *   { latitude: 48.2082, longitude: 16.3738 },
 *   { latitude: 48.2100, longitude: 16.3800 },
 *   { latitude: 48.2050, longitude: 16.3900 },
 * ];
 *
 * const bbox = computeBoundingBox(routeCoordinates);
 * // Ergebnis:
 * // {
 * //   minLat: 48.2050,  // südlichster Punkt
 * //   maxLat: 48.2100,  // nördlichster Punkt
 * //   minLng: 16.3738,  // westlichster Punkt
 * //   maxLng: 16.3900   // östlichster Punkt
 * // }
 * ```
 *
 * @remarks
 * Die Bounding Box ist ein einfaches aber effektives Werkzeug für
 * räumliche Vorfilterung. Punkte außerhalb der Box können schnell
 * ausgeschlossen werden, ohne aufwändige Geometrie-Berechnungen.
 */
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

/**
 * Berechnet einen Geohash-Präfix für den Mittelpunkt einer Bounding Box.
 *
 * Der Geohash ermöglicht effiziente räumliche Abfragen in Firestore,
 * da Dokumente mit ähnlichem Geohash-Präfix geografisch nahe beieinander
 * liegen. Dies wird für die Suche nach Sperren in der Nähe einer Route
 * verwendet.
 *
 * @param boundingBox - Die Bounding Box der Route
 * @returns Ein Geohash-String mit {@link GEOHASH_PREFIX_PRECISION} Zeichen
 *
 * @example
 * ```typescript
 * const bbox: RouteBoundingBox = {
 *   minLat: 48.2050,
 *   maxLat: 48.2100,
 *   minLng: 16.3738,
 *   maxLng: 16.3900
 * };
 *
 * const geohash = computeGeohashPrefix(bbox);
 * // Ergebnis: 'u2edk5x' (7 Zeichen für Wien-Zentrum)
 * ```
 *
 * @example
 * ```typescript
 * // Typische Verwendung beim Speichern einer Route
 * const coordinates = [...];
 * const boundingBox = computeBoundingBox(coordinates);
 * const geohashPrefix = computeGeohashPrefix(boundingBox);
 *
 * await saveRoute({
 *   coordinates,
 *   boundingBox,
 *   geohashPrefix,  // Ermöglicht räumliche Firestore-Abfragen
 * });
 * ```
 *
 * @see {@link https://firebase.google.com/docs/firestore/solutions/geoqueries} - Firestore Geo-Abfragen
 */
export function computeGeohashPrefix(boundingBox: RouteBoundingBox): string {
    const centerLat = (boundingBox.minLat + boundingBox.maxLat) / 2
    const centerLng = (boundingBox.minLng + boundingBox.maxLng) / 2

    return ngeohash.encode(centerLat, centerLng, GEOHASH_PREFIX_PRECISION)
}