/**
 * @fileoverview Marker-Bilder für die Kartenansicht
 *
 * Dieses Modul mappt Sperren-Typen auf ihre entsprechenden
 * Marker-Bilder für die Darstellung auf der Karte.
 * Die Bilder sind nach Kategorie gruppiert, um eine
 * konsistente visuelle Sprache zu gewährleisten.
 *
 * @module constants/markerImages
 *
 * @example
 * ```typescript
 * import { MARKER_IMAGES } from './markerImages';
 *
 * const closure: Closure = { type: 'construction', ... };
 *
 * <Marker
 *   coordinate={{ latitude: closure.latitude, longitude: closure.longitude }}
 *   image={MARKER_IMAGES[closure.type]}
 * />
 * ```
 */

import {ClosureType} from '../types/closure'
import {ImageURISource} from 'react-native'

/**
 * Mapping von Sperren-Typen zu Marker-Bildern.
 *
 * Die Bilder sind in Kategorien gruppiert:
 *
 * **Bau / Verkehrsführung (Amber/Gelb):**
 * - `construction`, `maintenance`, `alternating_traffic`, `traffic_lights`
 * - Verwendet: `marker-construction.png`
 *
 * **Sperre / Gefahr / Stau (Rot):**
 * - `road_closure`, `congestion`, `hazard`
 * - Verwendet: `marker-emergency.png`
 *
 * **Veranstaltungen (Bunt):**
 * - `event` → `marker-event.png`
 * - `market` → `marker-market.png`
 * - `procession` → `marker-parade.png`
 *
 * **Sonstiges (Grau):**
 * - `other` → `marker-other.png`
 *
 * @constant {Record<ClosureType, ImageURISource>}
 *
 * @remarks
 * Die Bilder müssen als PNG-Dateien im Ordner `assets/markers/` liegen.
 * Für optimale Performance sollten sie in 2x und 3x Auflösung
 * vorliegen (z.B. `marker-construction@2x.png`).
 *
 * @example
 * ```typescript
 * // In einer Karten-Komponente
 * {closures.map(closure => (
 *   <Marker
 *     key={closure.id}
 *     coordinate={{
 *       latitude: closure.latitude,
 *       longitude: closure.longitude
 *     }}
 *     image={MARKER_IMAGES[closure.type]}
 *     title={closure.title}
 *   />
 * ))}
 * ```
 *
 * @example
 * ```typescript
 * // Fallback für unbekannte Typen
 * const markerImage = MARKER_IMAGES[closure.type] || MARKER_IMAGES.other;
 * ```
 */
const MARKER_IMAGES: Record<ClosureType, ImageURISource> = {
    // ═══════════════════════════════════════════════════════════
    // Bau / Verkehrsführung (amber) → Baustellen-Marker
    // ═══════════════════════════════════════════════════════════
    /** Baustelle */
    construction: require('../../assets/markers/marker-construction.png'),
    /** Instandhaltung/Wartung */
    maintenance: require('../../assets/markers/marker-construction.png'),
    /** Wechselverkehr/Einbahnregelung */
    alternating_traffic: require('../../assets/markers/marker-construction.png'),
    /** Temporäre Ampelregelung */
    traffic_lights: require('../../assets/markers/marker-construction.png'),

    // ═══════════════════════════════════════════════════════════
    // Sperre / Gefahr / Stau (rot) → Notfall-/Warn-Marker
    // ═══════════════════════════════════════════════════════════
    /** Vollständige Straßensperre */
    road_closure: require('../../assets/markers/marker-emergency.png'),
    /** Stau/Verkehrsüberlastung */
    congestion: require('../../assets/markers/marker-emergency.png'),
    /** Gefahrenstelle */
    hazard: require('../../assets/markers/marker-emergency.png'),

    // ═══════════════════════════════════════════════════════════
    // Veranstaltungen (lila/bunt) → eigene Marker
    // ═══════════════════════════════════════════════════════════
    /** Allgemeine Veranstaltung */
    event: require('../../assets/markers/marker-event.png'),
    /** Markt (Wochenmarkt, Flohmarkt) */
    market: require('../../assets/markers/marker-market.png'),
    /** Umzug/Prozession/Parade */
    procession: require('../../assets/markers/marker-parade.png'),

    // ═══════════════════════════════════════════════════════════
    // Sonstiges (grau)
    // ═══════════════════════════════════════════════════════════
    /** Nicht kategorisierte Hinweise */
    other: require('../../assets/markers/marker-other.png'),
}

export {
    MARKER_IMAGES
}