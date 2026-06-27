/**
 * @fileoverview Typdefinitionen für gespeicherte Benutzerrouten
 *
 * Dieses Modul definiert alle Typen für das Speichern und Verwalten
 * von Benutzerrouten in Firestore. Gespeicherte Routen ermöglichen
 * Push-Benachrichtigungen bei neuen Sperren.
 *
 * @module types/user_route
 */

/**
 * Zeitfenster, in dem eine Route für den Benutzer relevant ist.
 *
 * Wird für intelligente Benachrichtigungen verwendet, um den Benutzer
 * nur dann zu informieren, wenn er die Route wahrscheinlich nutzt.
 *
 * @typedef {string} RelevantTime
 *
 * - `'morning'` - Morgens (z.B. 6:00–10:00)
 * - `'evening'` - Abends (z.B. 16:00–20:00)
 * - `'commute'` - Pendler (Morgens + Abends)
 * - `'all_day'` - Ganztägig relevant
 *
 * @example
 * ```typescript
 * // Pendler-Route: Morgens und abends relevant
 * const workRoute: UserRoute = {
 *   name: 'Zur Arbeit',
 *   relevantTime: 'commute',
 *   // ...
 * };
 *
 * // Einkaufsroute: Ganztägig relevant
 * const shoppingRoute: UserRoute = {
 *   name: 'Zum Supermarkt',
 *   relevantTime: 'all_day',
 *   // ...
 * };
 * ```
 */
type RelevantTime = 'morning' | 'evening' | 'commute' | 'all_day'

/**
 * Benannter Standort mit Koordinaten und Anzeige-Label.
 *
 * Wird für Start- und Zielpunkte einer Route verwendet.
 *
 * @interface RouteLocation
 *
 * @example
 * ```typescript
 * const origin: RouteLocation = {
 *   label: 'Zuhause',
 *   latitude: 48.2082,
 *   longitude: 16.3738
 * };
 * ```
 */
interface RouteLocation {
    /** Anzeigename des Standorts (z.B. Adresse oder benutzerdefiniert) */
    label: string
    /** Breitengrad (WGS84) */
    latitude: number
    /** Längengrad (WGS84) */
    longitude: number
}

/**
 * Einzelner Koordinatenpunkt auf einer Route.
 *
 * Minimale Struktur für die Speicherung von Routenpunkten.
 *
 * @interface RouteCoordinate
 */
interface RouteCoordinate {
    /** Breitengrad (WGS84) */
    latitude: number
    /** Längengrad (WGS84) */
    longitude: number
}

/**
 * Umschließendes Rechteck (Bounding Box) einer Route.
 *
 * Wird für schnelle Vorfilterung bei der Sperren-Prüfung verwendet.
 * Ermöglicht effiziente räumliche Abfragen ohne alle Punkte zu prüfen.
 *
 * @interface RouteBoundingBox
 *
 * @example
 * ```typescript
 * const bbox: RouteBoundingBox = {
 *   minLat: 48.200,  // Südgrenze
 *   maxLat: 48.220,  // Nordgrenze
 *   minLng: 16.350,  // Westgrenze
 *   maxLng: 16.400   // Ostgrenze
 * };
 * ```
 */
interface RouteBoundingBox {
    /** Südlichster Breitengrad der Route */
    minLat: number
    /** Nördlichster Breitengrad der Route */
    maxLat: number
    /** Westlichster Längengrad der Route */
    minLng: number
    /** Östlichster Längengrad der Route */
    maxLng: number
}

/**
 * Vollständige Datenstruktur einer gespeicherten Benutzerroute.
 *
 * Repräsentiert eine vom Benutzer gespeicherte Route in Firestore.
 * Enthält alle Informationen für Anzeige, Sperren-Prüfung und
 * Benachrichtigungen.
 *
 * @interface UserRoute
 *
 * @example
 * ```typescript
 * const arbeitsweg: UserRoute = {
 *   id: 'route_abc123',
 *   userId: 'user_xyz789',
 *   name: 'Weg zur Arbeit',
 *   origin: {
 *     label: 'Zuhause',
 *     latitude: 48.2082,
 *     longitude: 16.3738
 *   },
 *   destination: {
 *     label: 'Büro',
 *     latitude: 48.2150,
 *     longitude: 16.3900
 *   },
 *   relevantTime: 'commute',
 *   coordinates: [
 *     { latitude: 48.2082, longitude: 16.3738 },
 *     { latitude: 48.2100, longitude: 16.3800 },
 *     { latitude: 48.2150, longitude: 16.3900 },
 *   ],
 *   boundingBox: {
 *     minLat: 48.2082, maxLat: 48.2150,
 *     minLng: 16.3738, maxLng: 16.3900
 *   },
 *   geohashPrefix: 'u2edk',
 *   createdAt: new Date('2024-01-15T10:30:00Z')
 * };
 * ```
 */
interface UserRoute {
    /** Eindeutige Route-ID (Firestore Document ID) */
    id: string
    /** Benutzer-ID des Eigentümers */
    userId: string
    /** Benutzerdefinierter Name der Route */
    name: string
    /** Startpunkt der Route */
    origin: RouteLocation
    /** Zielpunkt der Route */
    destination: RouteLocation
    /** Zeitfenster, in dem die Route relevant ist */
    relevantTime: RelevantTime
    /** Alle Koordinatenpunkte der Route */
    coordinates: RouteCoordinate[]
    /** Bounding Box für schnelle räumliche Abfragen */
    boundingBox: RouteBoundingBox
    /**
     * Geohash-Präfix für räumliche Indexierung.
     * Ermöglicht effiziente Firestore-Abfragen nach Region.
     */
    geohashPrefix: string
    /** Erstellungszeitpunkt der Route */
    createdAt: Date
}

export {
    UserRoute,
    RouteLocation,
    RouteCoordinate,
    RouteBoundingBox,
    RelevantTime
}