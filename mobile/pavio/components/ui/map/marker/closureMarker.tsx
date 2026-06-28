/**
 * @fileoverview Cluster-Marker für gruppierte Sperren auf der Karte.
 *
 * Diese Komponente zeigt einen Cluster-Marker an, wenn mehrere Sperren
 * zu nah beieinander liegen, um einzeln dargestellt zu werden. Der Marker
 * zeigt die Anzahl der gruppierten Sperren und passt seine Größe dynamisch an.
 *
 * Features:
 * - **Dynamische Größe**: Wächst logarithmisch mit der Anzahl der Punkte
 * - **Zahlen-Anzeige**: Zeigt die Anzahl der gruppierten Marker
 * - **Touch-Support**: Callback für Zoom-Interaktion
 * - **Konsistentes Design**: Dunkler Hintergrund mit weißem Text
 *
 * @module components/ui/map/marker/ClusterMarker
 */

import React from 'react'
import {View, Text, StyleSheet} from 'react-native'
import {Marker} from 'react-native-maps'

/**
 * Props für die ClusterMarker-Komponente.
 */
interface ClusterMarkerProps {
    /** Geografische Position des Cluster-Mittelpunkts */
    coordinate: {
        latitude: number
        longitude: number
    }
    /** Anzahl der im Cluster zusammengefassten Marker */
    pointCount: number
    /** Callback wenn der Cluster gedrückt wird (typischerweise Zoom-In) */
    onPress: () => void
}

/**
 * Cluster-Marker für gruppierte Straßensperren.
 *
 * Wird von der Map-Clustering-Bibliothek verwendet, wenn mehrere Marker
 * zu nah beieinander liegen. Der Marker zeigt eine Zahl an, die die
 * Anzahl der gruppierten Sperren repräsentiert.
 *
 * Die Größe des Markers skaliert logarithmisch mit der Anzahl der Punkte:
 * - Wenige Punkte: Kleine, kompakte Darstellung
 * - Viele Punkte: Größere, auffälligere Darstellung
 * - Maximum: 44px Durchmesser
 *
 * Bei Tap wird typischerweise in die Karte gezoomt, um die einzelnen
 * Marker sichtbar zu machen.
 *
 * @param props - Komponenten-Props
 * @returns Der Cluster-Marker
 *
 * @example
 * ```tsx
 * // Typischerweise von einer Clustering-Bibliothek verwendet
 * <ClusterMarker
 *   coordinate={{ latitude: 48.2082, longitude: 16.3738 }}
 *   pointCount={15}
 *   onPress={() => {
 *     // Zoom zur Cluster-Region
 *     mapRef.current?.animateToRegion(clusterRegion)
 *   }}
 * />
 * ```
 */
const ClusterMarker: React.FC<ClusterMarkerProps> = ({coordinate, pointCount, onPress}) => {

    /**
     * Berechnet die Größe des Clusters basierend auf der Punkt-Anzahl.
     * Verwendet logarithmische Skalierung für natürliches Wachstum.
     * Minimum: 36px, Maximum: 44px
     */
    const size = Math.min(44, 36 + Math.log(pointCount) * 8)

    return (
        <Marker coordinate={coordinate}
                onPress={onPress}
                anchor={{x: 0.5, y: 0.5}}>  {/* Anker in der Mitte */}
            <View style={[styles.cluster, {width: size, height: size, borderRadius: size / 2}]}>
                <Text style={styles.clusterText}>{pointCount}</Text>
            </View>
        </Marker>
    )
}

/**
 * Styles für den ClusterMarker.
 */
const styles = StyleSheet.create({
    /**
     * Cluster-Container.
     * Dunkler Hintergrund mit weißem Rand und Schatten.
     */
    cluster: {
        backgroundColor: '#0D0221',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: '#ffffff',
        shadowColor: '#000000',
        shadowOpacity: 0.3,
        shadowRadius: 4,
        shadowOffset: {width: 0, height: 2},
        elevation: 5,
    },

    /**
     * Text-Style für die Anzahl.
     * Weiß, fett und gut lesbar.
     */
    clusterText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '700',
    },
})

export {
    ClusterMarker
}