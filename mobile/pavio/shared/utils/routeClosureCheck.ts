/**
 * @fileoverview Route-Sperren-Prüfungsmodul
 *
 * Dieses Modul enthält alle Funktionen zur Überprüfung, ob gespeicherte Benutzerrouten
 * von Straßensperren, Baustellen oder anderen Hindernissen betroffen sind.
 *
 * Es unterscheidet zwischen zwei Arten von Sperren:
 * 1. **Polygon-Sperren** (Gemeinde-Dashboard): Haben eine geografische Fläche
 * 2. **Punkt-Sperren** (Land OÖ / Straßenmeisterei): Nur ein einzelner Koordinatenpunkt
 *
 * Die Bibliothek @turf/turf wird für alle geografischen Berechnungen verwendet.
 *
 * @module routeClosureCheck
 */

import * as turf from '@turf/turf';
import {Closure, LatLng} from '../types/closure'

/**
 * Repräsentiert einen einzelnen Punkt auf einer Route.
 * Wird für die Koordinaten-Arrays in UserRouteDoc verwendet.
 */
export interface RoutePoint {
    latitude: number;
    longitude: number;
}

/**
 * Dokument-Struktur für eine Straßensperre.
 *
 * Diese Struktur wird sowohl für Punkt-Sperren (nur latitude/longitude)
 * als auch für Polygon-Sperren (mit coordinates-Array) verwendet.
 *
 * @property latitude - Breitengrad des Sperren-Mittelpunkts
 * @property longitude - Längengrad des Sperren-Mittelpunkts
 * @property geometryType - Optional: 'polygon' für flächige Sperren
 * @property coordinates - Optional: Polygon-Koordinaten bei Gemeinde-Sperren
 * @property source - Optional: Herkunft der Sperrung (z.B. 'gemeinde', 'land-ooe')
 * @property title - Optional: Bezeichnung/Titel der Sperrung
 * @property alternativeRoute - Optional: Vorgeschlagene Umfahrungsroute
 */
export interface ClosureDoc {
    latitude: number;
    longitude: number;
    geometryType?: 'polygon';
    coordinates?: LatLng[]; // nur bei polygon-Sperren (Gemeinde-Dashboard) vorhanden
    source?: string;
    title?: string;

    /** Optionale Alternativroute zur Umfahrung der Sperre */
    alternativeRoute?: {
        coordinates: LatLng[];
        description?: string;
    };
}

/**
 * Dokument-Struktur für eine gespeicherte Benutzerroute.
 *
 * Enthält alle Koordinatenpunkte der Route sowie eine optionale BoundingBox
 * für schnellere Vorfilterung bei der Sperren-Prüfung.
 *
 * @property coordinates - Array aller Wegpunkte der Route
 * @property boundingBox - Optional: Umschließendes Rechteck der Route für Pre-Checks
 * @property origin - Optional: Startpunkt mit Label
 * @property destination - Optional: Zielpunkt mit Label
 */
export interface UserRouteDoc {
    coordinates: RoutePoint[];
    boundingBox?: {
        minLat: number;
        maxLat: number;
        minLng: number;
        maxLng: number;
    };
    origin?: { latitude: number; longitude: number; label?: string };
    destination?: { latitude: number; longitude: number; label?: string };
}

/**
 * Standard-Toleranz in Metern für Punkt-Sperren.
 * Eine Punkt-Sperre gilt als "auf der Route", wenn sie maximal
 * diesen Abstand zur Routenlinie hat.
 */
const DEFAULT_TOLERANCE_METERS = 150;

/**
 * Puffer in Grad für den BoundingBox-Pre-Check.
 * Ca. 2km - absichtlich großzügig gewählt, um false negatives zu vermeiden.
 * Lieber ein paar Sperren mehr prüfen als eine relevante zu übersehen.
 */
const BBOX_BUFFER_DEGREES = 0.02;

/**
 * Konvertiert eine UserRouteDoc in ein Turf-LineString-Objekt.
 *
 * @param route - Die zu konvertierende Benutzerroute
 * @returns Ein Turf-LineString für geografische Berechnungen
 *
 * @internal
 */
function buildRouteLine(route: UserRouteDoc) {
    // Turf erwartet [longitude, latitude] - also umgekehrte Reihenfolge!
    return turf.lineString(
        route.coordinates.map((p) => [p.longitude, p.latitude])
    );
}

/**
 * Erstellt ein geschlossenes Turf-Polygon aus einem Koordinaten-Array.
 *
 * Turf erfordert, dass der erste und letzte Punkt eines Polygon-Rings
 * identisch sind. Da Firestore-Polygone dies üblicherweise nicht erfüllen,
 * wird der Ring hier automatisch geschlossen.
 *
 * @param coordinates - Array von LatLng-Koordinaten (muss nicht geschlossen sein)
 * @returns Ein geschlossenes Turf-Polygon
 *
 * @internal
 */
function buildClosedPolygon(coordinates: LatLng[]) {
    // Koordinaten in Turf-Format umwandeln [lng, lat]
    const ring = coordinates.map((c) => [c.longitude, c.latitude]);
    const first = ring[0];
    const last = ring[ring.length - 1];

    // Ring schließen, falls erster und letzter Punkt nicht identisch sind
    if (first[0] !== last[0] || first[1] !== last[1]) {
        ring.push(first);
    }

    return turf.polygon([ring]);
}

/**
 * Schneller Pre-Check: Liegt die Sperre überhaupt im Bereich der Route?
 *
 * Prüft, ob der Mittelpunkt einer Sperre innerhalb der BoundingBox der Route
 * (plus Puffer) liegt. Dieser Check ist sehr schnell und filtert offensichtlich
 * irrelevante Sperren bereits vor der aufwändigen Geometrie-Berechnung aus.
 *
 * @param closure - Die zu prüfende Sperre
 * @param boundingBox - Die BoundingBox der Route (optional)
 * @returns true wenn die Sperre im Bereich liegt oder keine BoundingBox vorhanden ist
 *
 * @internal
 */
function isWithinBoundingBox(
    closure: ClosureDoc,
    boundingBox: UserRouteDoc['boundingBox']
) {
    // Ohne BoundingBox können wir nicht vorfiltern -> nicht ausschließen
    if (!boundingBox) return true;

    const {minLat, maxLat, minLng, maxLng} = boundingBox;

    // Prüfung mit Puffer, um Grenzfälle abzufangen
    return (
        closure.latitude >= minLat - BBOX_BUFFER_DEGREES &&
        closure.latitude <= maxLat + BBOX_BUFFER_DEGREES &&
        closure.longitude >= minLng - BBOX_BUFFER_DEGREES &&
        closure.longitude <= maxLng + BBOX_BUFFER_DEGREES
    );
}

/**
 * Prüft, ob eine einzelne Sperre eine Benutzerroute betrifft.
 *
 * Diese Funktion unterscheidet automatisch zwischen zwei Sperren-Typen:
 *
 * **Polygon-Sperren (Gemeinde-Dashboard):**
 * - Haben `geometryType === 'polygon'` und ein `coordinates`-Array
 * - Es wird geprüft, ob die Routenlinie das Polygon schneidet
 *
 * **Punkt-Sperren (Land OÖ / Straßenmeisterei):**
 * - Haben nur einen einzelnen Punkt (latitude/longitude)
 * - Es wird der Abstand des Punkts zur Routenlinie gemessen
 * - Route gilt als betroffen, wenn Abstand <= toleranceMeters
 *
 * @param route - Die zu prüfende Benutzerroute
 * @param closure - Die Sperre, gegen die geprüft wird
 * @param toleranceMeters - Toleranz für Punkt-Sperren (Standard: 150m)
 * @returns true wenn die Route von der Sperre betroffen ist
 *
 * @example
 * ```typescript
 * const route: UserRouteDoc = {
 *   coordinates: [
 *     { latitude: 48.2082, longitude: 16.3738 },
 *     { latitude: 48.2100, longitude: 16.3750 },
 *   ],
 *   boundingBox: { minLat: 48.208, maxLat: 48.210, minLng: 16.373, maxLng: 16.376 }
 * };
 *
 * const closure: ClosureDoc = {
 *   latitude: 48.2090,
 *   longitude: 16.3745,
 *   title: 'Baustelle Hauptstraße'
 * };
 *
 * const isAffected = isRouteAffectedByClosure(route, closure);
 * // -> true (Punkt liegt nahe der Route)
 * ```
 */
export function isRouteAffectedByClosure(
    route: UserRouteDoc,
    closure: ClosureDoc,
    toleranceMeters: number = DEFAULT_TOLERANCE_METERS
): boolean {
    // 1. Schneller Pre-Check über die BoundingBox der Route
    //    Sperren weit außerhalb werden sofort verworfen
    if (!isWithinBoundingBox(closure, route.boundingBox)) {
        return false;
    }

    // Route in Turf-LineString konvertieren
    const routeLine = buildRouteLine(route);

    // 2. Gemeinde-Sperre mit Polygon -> echter Intersection-Check
    //    Prüft, ob die Routenlinie das Polygon irgendwo schneidet
    if (closure.geometryType === 'polygon' && closure.coordinates?.length) {
        const polygon = buildClosedPolygon(closure.coordinates);
        return turf.booleanIntersects(routeLine, polygon);
    }

    // 3. Punkt-Sperre (z.B. Land OÖ) -> Abstandsprüfung
    //    Misst den kürzesten Abstand zwischen Punkt und Routenlinie
    const closurePoint = turf.point([closure.longitude, closure.latitude]);
    const distance = turf.pointToLineDistance(closurePoint, routeLine, {
        units: 'meters',
    });

    // Route ist betroffen, wenn der Abstand unter der Toleranz liegt
    return distance <= toleranceMeters;
}

/**
 * Filtert aus einer Liste von Routen alle heraus, die von einer
 * bestimmten Sperre betroffen sind.
 *
 * Nützlich, wenn eine neue Sperre hinzugefügt wird und alle betroffenen
 * Benutzer benachrichtigt werden sollen.
 *
 * @param closure - Die Sperre, gegen die geprüft wird
 * @param routes - Array aller zu prüfenden Routen
 * @param toleranceMeters - Optional: Toleranz für Punkt-Sperren
 * @returns Array der betroffenen Routen
 *
 * @example
 * ```typescript
 * const newClosure: ClosureDoc = { latitude: 48.21, longitude: 16.37 };
 * const allUserRoutes: UserRouteDoc[] = [...];
 *
 * const affectedRoutes = getAffectedRoutes(newClosure, allUserRoutes);
 * // -> Alle Routen, die durch die neue Sperre blockiert werden
 * ```
 */
export function getAffectedRoutes(
    closure: ClosureDoc,
    routes: UserRouteDoc[],
    toleranceMeters?: number
): UserRouteDoc[] {
    return routes.filter((route) =>
        isRouteAffectedByClosure(route, closure, toleranceMeters)
    );
}

/**
 * Konvertiert ein Closure-Objekt (aus Firestore/App-State) in ein ClosureDoc.
 *
 * Diese Hilfsfunktion übersetzt das interne Closure-Format der App
 * in das vereinfachte ClosureDoc-Format, das von den Prüffunktionen
 * erwartet wird.
 *
 * @param closure - Das zu konvertierende Closure-Objekt
 * @returns Ein ClosureDoc für die Verwendung mit isRouteAffectedByClosure
 *
 * @example
 * ```typescript
 * // In einer React-Komponente:
 * const closureDocs = closures.map(toClosureDoc);
 * const affected = closureDocs.some(doc =>
 *   isRouteAffectedByClosure(myRoute, doc)
 * );
 * ```
 */
export function toClosureDoc(closure: Closure): ClosureDoc {
    return {
        latitude: closure.latitude,
        longitude: closure.longitude,
        // Nur 'polygon' setzen wenn es auch wirklich ein Polygon ist
        geometryType: closure.geometryType === 'polygon' ? 'polygon' : undefined,
        // Polygon-Koordinaten in LatLng-Format konvertieren
        coordinates: closure.polygon?.map((p) => ({
            latitude: p.latitude,
            longitude: p.longitude,
        })),
        source: closure.source,
        // Alternativroute übernehmen falls vorhanden
        alternativeRoute: closure.alternativeRoute
            ? {
                coordinates: closure.alternativeRoute.coordinates,
                description: closure.alternativeRoute.description,
            }
            : undefined,
    }
}