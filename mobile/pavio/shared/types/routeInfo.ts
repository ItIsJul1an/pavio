/**
 * @fileoverview Typdefinitionen für Routeninformationen
 *
 * Dieses Modul definiert die Struktur für berechnete Routen,
 * wie sie von der Google Directions API zurückgegeben und
 * in der App angezeigt werden.
 *
 * @module types/routeInfo
 */

import type {LatLng} from 'react-native-maps'
import type {Closure} from './closure'

/**
 * Vollständige Informationen zu einer berechneten Route.
 *
 * Enthält alle Daten einer Route von der Directions API sowie
 * Informationen über eventuelle Sperren, die die Route betreffen.
 *
 * @interface RouteInfo
 *
 * @example
 * ```typescript
 * const route: RouteInfo = {
 *   coordinates: [
 *     { latitude: 48.2082, longitude: 16.3738 },
 *     { latitude: 48.2100, longitude: 16.3750 },
 *     // ... weitere Punkte
 *   ],
 *   distance: '5,2 km',
 *   duration: '12 Min.',
 *   startAddress: 'Stephansplatz, 1010 Wien',
 *   endAddress: 'Prater, 1020 Wien',
 *   affectedClosures: [],
 *   isBlocked: false
 * };
 *
 * // Route mit Sperrung
 * const blockedRoute: RouteInfo = {
 *   ...route,
 *   affectedClosures: [baustelleClosure],
 *   isBlocked: true
 * };
 * ```
 */
interface RouteInfo {
    /**
     * Array aller Koordinatenpunkte der Route.
     * Wird für die Polyline-Darstellung auf der Karte verwendet.
     */
    coordinates: LatLng[]
    /**
     * Formatierte Entfernung der Route.
     * Bereits für die Anzeige formatiert (z.B. "5,2 km").
     */
    distance: string
    /**
     * Formatierte Fahrtdauer der Route.
     * Bereits für die Anzeige formatiert (z.B. "12 Min.").
     */
    duration: string
    /**
     * Formatierte Startadresse.
     * Adresse des Startpunkts wie von der API zurückgegeben.
     */
    startAddress: string
    /**
     * Formatierte Zieladresse.
     * Adresse des Zielpunkts wie von der API zurückgegeben.
     */
    endAddress: string
    /**
     * Liste aller Sperren, die diese Route betreffen.
     * Wird durch {@link routeClosureCheck} ermittelt.
     */
    affectedClosures?: Closure[]
    /**
     * Schnelle Prüfung, ob die Route blockiert ist.
     * `true` wenn `affectedClosures.length > 0`.
     */
    isBlocked?: boolean
}

export {
    RouteInfo
}