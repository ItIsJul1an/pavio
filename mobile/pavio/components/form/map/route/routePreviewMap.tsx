/**
 * @fileoverview Mini-Kartenvorschau für Routen
 *
 * Zeigt eine nicht-interaktive Kartenvorschau einer Route
 * mit Start- und Zielmarkern sowie der Routenlinie.
 *
 * @module components/form/map/route/routePreviewMap
 */

import React, {useRef, useEffect} from 'react'
import {View, Text, StyleSheet, Platform} from 'react-native'
import MapView, {Marker, Polyline, PROVIDER_GOOGLE, PROVIDER_DEFAULT} from 'react-native-maps'
import {Navigation} from 'lucide-react-native'

/** Map Provider je nach Plattform */
const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT

/**
 * Koordinaten-Interface.
 * @interface Coordinate
 */
interface Coordinate {
    latitude: number
    longitude: number
}

/**
 * Props für RoutePreviewMap.
 *
 * @interface RoutePreviewMapProps
 */
interface RoutePreviewMapProps {
    /** Koordinaten der Routenlinie */
    coordinates: Coordinate[] | null
    /** Startpunkt-Koordinate */
    startCoordinate?: Coordinate
    /** Zielpunkt-Koordinate */
    destinationCoordinate?: Coordinate
    /** Route ist blockiert (rote Linie) */
    isBlocked?: boolean
}

/**
 * Nicht-interaktive Kartenvorschau für Routen.
 *
 * Zeigt eine kleine Karte mit der Routenlinie und optionalen
 * Start-/Zielmarkern. Die Karte ist deaktiviert für Benutzer-
 * Interaktionen und dient nur zur Vorschau.
 *
 * **Features:**
 * - Automatisches Zoomen auf die gesamte Route
 * - Farbliche Unterscheidung für blockierte Routen (rot vs. grün)
 * - Platzhalter-Anzeige wenn keine Route vorhanden
 *
 * @param props - Komponenten-Props
 * @param props.coordinates - Routenpunkte für die Polylinie
 * @param props.startCoordinate - Optional: Startmarker
 * @param props.destinationCoordinate - Optional: Zielmarker
 * @param props.isBlocked - Route blockiert (rote Linie)
 * @returns Mini-Karte oder Platzhalter
 *
 * @example
 * ```tsx
 * <RoutePreviewMap
 *   coordinates={route.coordinates}
 *   startCoordinate={route.origin}
 *   destinationCoordinate={route.destination}
 *   isBlocked={route.affectedClosures.length > 0}
 * />
 * ```
 */
export default function RoutePreviewMap({
                                            coordinates,
                                            startCoordinate,
                                            destinationCoordinate,
                                            isBlocked,
                                        }: RoutePreviewMapProps) {
    const mapRef = useRef<MapView | null>(null)
    const hasRoute = !!coordinates && coordinates.length > 0

    /**
     * Effect: Passt den Kartenausschnitt an die Route an.
     * Verzögerung um sicherzustellen, dass die Karte fertig gerendert ist.
     */
    useEffect(() => {
        if (hasRoute && coordinates) {
            const timer = setTimeout(() => {
                mapRef.current?.fitToCoordinates(coordinates, {
                    edgePadding: {top: 24, right: 24, bottom: 24, left: 24},
                    animated: true,
                })
            }, 150)
            return () => clearTimeout(timer)
        }
    }, [hasRoute, coordinates])

    // Platzhalter wenn keine Route vorhanden
    if (!hasRoute) {
        return (
            <View style={styles.placeholder}>
                <View style={styles.hint}>
                    <Navigation size={14} color="#0D0221"/>
                    <Text style={styles.hintText}>Start & Ziel eingeben</Text>
                </View>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER}
                // Alle Interaktionen deaktiviert
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                showsCompass={false}
                toolbarEnabled={false}
                pointerEvents="none"
            >
                {/* Routenlinie */}
                <Polyline
                    coordinates={coordinates!}
                    strokeColor={isBlocked ? '#ef4444' : '#22c55e'}
                    strokeWidth={4}
                />
                {/* Startmarker (blau) */}
                {startCoordinate && (
                    <Marker coordinate={startCoordinate} pinColor="#2563eb"/>
                )}
                {/* Zielmarker (schwarz) */}
                {destinationCoordinate && (
                    <Marker coordinate={destinationCoordinate} pinColor="#111111"/>
                )}
            </MapView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 140,
        borderRadius: 16,
        overflow: 'hidden',
    },
    map: {
        flex: 1,
    },
    placeholder: {
        height: 140,
        borderRadius: 16,
        backgroundColor: '#EAE6DF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    hint: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#ffffff',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 999,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: {width: 0, height: 2},
        elevation: 2,
    },
    hintText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#0D0221',
    },
})