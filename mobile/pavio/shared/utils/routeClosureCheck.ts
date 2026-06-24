import * as turf from '@turf/turf';
import {Closure, LatLng} from '../types/closure'

export interface RoutePoint {
    latitude: number;
    longitude: number;
}

export interface ClosureDoc {
    latitude: number;
    longitude: number;
    geometryType?: 'polygon';
    coordinates?: LatLng[]; // nur bei polygon-Sperren (Gemeinde-Dashboard) vorhanden
    source?: string;
    title?: string;

    alternativeRoute?: {
        coordinates: LatLng[];
        description?: string;
    };
}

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

const DEFAULT_TOLERANCE_METERS = 150;
const BBOX_BUFFER_DEGREES = 0.02; // ~2km, grobzügig für den Pre-Check, lieber zu großzügig als false negatives

function buildRouteLine(route: UserRouteDoc) {
    return turf.lineString(
        route.coordinates.map((p) => [p.longitude, p.latitude])
    );
}

function buildClosedPolygon(coordinates: LatLng[]) {
    const ring = coordinates.map((c) => [c.longitude, c.latitude]);
    const first = ring[0];
    const last = ring[ring.length - 1];

    // turf.polygon braucht einen geschlossenen Ring (erster == letzter Punkt),
    // eure Firestore-Polygone sind das i.d.R. nicht -> hier schließen
    if (first[0] !== last[0] || first[1] !== last[1]) {
        ring.push(first);
    }

    return turf.polygon([ring]);
}

function isWithinBoundingBox(
    closure: ClosureDoc,
    boundingBox: UserRouteDoc['boundingBox']
) {
    if (!boundingBox) return true; // keine BBox vorhanden -> nicht vorab ausschließen

    const {minLat, maxLat, minLng, maxLng} = boundingBox;

    return (
        closure.latitude >= minLat - BBOX_BUFFER_DEGREES &&
        closure.latitude <= maxLat + BBOX_BUFFER_DEGREES &&
        closure.longitude >= minLng - BBOX_BUFFER_DEGREES &&
        closure.longitude <= maxLng + BBOX_BUFFER_DEGREES
    );
}

/**
 * Prüft, ob eine einzelne Sperre eine User-Route betrifft.
 * Unterscheidet automatisch zwischen Gemeinde-Polygon-Sperren und
 * Land-OÖ-Punkt-Sperren.
 */
export function isRouteAffectedByClosure(
    route: UserRouteDoc,
    closure: ClosureDoc,
    toleranceMeters: number = DEFAULT_TOLERANCE_METERS
): boolean {
    // 1. Schneller Pre-Check über die BoundingBox der Route
    if (!isWithinBoundingBox(closure, route.boundingBox)) {
        return false;
    }

    const routeLine = buildRouteLine(route);

    // 2. Gemeinde-Sperre mit Polygon -> echter Intersection-Check
    if (closure.geometryType === 'polygon' && closure.coordinates?.length) {
        const polygon = buildClosedPolygon(closure.coordinates);
        return turf.booleanIntersects(routeLine, polygon);
    }

    // 3. Land-OÖ-Sperre (z.B. Straßenmeisterei) -> nur ein Punkt vorhanden,
    // also Abstand des Punkts zur Route prüfen
    const closurePoint = turf.point([closure.longitude, closure.latitude]);
    const distance = turf.pointToLineDistance(closurePoint, routeLine, {
        units: 'meters',
    });

    return distance <= toleranceMeters;
}

/**
 * Filtert aus einer Liste von Routen alle heraus, die von der übergebenen
 * Sperre betroffen sind. Praktisch für den onCreate-Trigger bei neuen Closures.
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


// Am Ende der Datei ergänzen (Adapter: Closure (App-Typ) -> ClosureDoc für den Geo-Check)
export function toClosureDoc(closure: Closure): ClosureDoc {
    return {
        latitude: closure.latitude,
        longitude: closure.longitude,
        geometryType: closure.geometryType === 'polygon' ? 'polygon' : undefined,
        coordinates: closure.polygon?.map((p) => ({
            latitude: p.latitude,
            longitude: p.longitude,
        })),
        source: closure.source,
        alternativeRoute: closure.alternativeRoute
            ? {
                coordinates: closure.alternativeRoute.coordinates,
                description: closure.alternativeRoute.description,
            }
            : undefined,
    }
}