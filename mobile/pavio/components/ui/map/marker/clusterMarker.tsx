/**
 * @fileoverview Karten-Marker für Straßensperren.
 *
 * Diese Komponente rendert einen einzelnen Marker auf der Karte für eine
 * Straßensperre. Sie verwendet typenspezifische Marker-Bilder und ist
 * für Performance optimiert durch Memoisierung.
 *
 * Features:
 * - **Typ-spezifische Icons**: Verschiedene Bilder je nach Sperren-Typ
 * - **Auswahl-Status**: Visuelle Hervorhebung bei Auswahl
 * - **Performance**: Memoisiert um unnötige Re-Renders zu vermeiden
 * - **Touch-Support**: Callback bei Marker-Tap
 *
 * @module components/ui/map/marker/ClosureMarker
 */

import React, {memo} from 'react'
import {Marker} from 'react-native-maps'
import {Closure} from '../../../../shared/types/closure'
import {MARKER_IMAGES} from '../../../../shared/constants/markerImages'

/**
 * Props für die ClosureMarker-Komponente.
 */
interface ClosureMarkerProps {
    /** Geografische Position des Markers */
    coordinate: {
        latitude: number
        longitude: number
    }
    /** Das Closure-Objekt mit allen Sperren-Details */
    closure: Closure
    /** Ob dieser Marker aktuell ausgewählt ist */
    isSelected?: boolean
    /** Callback wenn der Marker gedrückt wird */
    onPress?: (closure: Closure) => void
}

/**
 * Karten-Marker zur Darstellung einer einzelnen Straßensperre.
 *
 * Der Marker verwendet ein vordefiniertes Bild basierend auf dem Typ der
 * Sperre (z.B. Baustelle, Veranstaltung, Straßensperre). Bei Auswahl wird
 * der Marker mit voller Opacity und höherem zIndex angezeigt, um ihn
 * visuell hervorzuheben.
 *
 * Die Komponente ist mit `memo` umschlossen, um unnötige Re-Renders zu
 * vermeiden, da Karten oft viele Marker gleichzeitig anzeigen müssen.
 *
 * @param props - Komponenten-Props
 * @returns Der Karten-Marker
 *
 * @example
 * ```tsx
 * // In einer MapView
 * {closures.map(closure => (
 *   <ClosureMarker
 *     key={closure.id}
 *     coordinate={{
 *       latitude: closure.latitude,
 *       longitude: closure.longitude
 *     }}
 *     closure={closure}
 *     isSelected={selectedId === closure.id}
 *     onPress={(c) => setSelectedClosure(c)}
 *   />
 * ))}
 * ```
 */
const ClosureMarker = memo(({coordinate, closure, isSelected = false, onPress}: ClosureMarkerProps) => {

    /**
     * Marker-Bild basierend auf dem Sperren-Typ.
     * Fällt auf ein Standard-Bild zurück, wenn der Typ unbekannt ist.
     */
    const markerImage = MARKER_IMAGES[closure.type]

    return (
        <Marker coordinate={coordinate}
                onPress={() => onPress?.(closure)}
                image={markerImage}
                anchor={{x: 0.5, y: 1}}   // Anker am unteren Mittelpunkt
                opacity={isSelected ? 1 : 0.85}  // Volle Opacity wenn ausgewählt
                zIndex={isSelected ? 1000 : 1}   // Ausgewählte Marker im Vordergrund
        />
    )
})

ClosureMarker.displayName = 'ClosureMarker'

export {
    ClosureMarker
}