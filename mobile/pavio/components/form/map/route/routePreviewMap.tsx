import React, { useRef, useEffect } from 'react'
import { View, Text, StyleSheet, Platform } from 'react-native'
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, PROVIDER_DEFAULT } from 'react-native-maps'
import { Navigation } from 'lucide-react-native'

const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT

interface Coordinate {
    latitude: number
    longitude: number
}


interface RoutePreviewMapProps {
    coordinates: Coordinate[] | null
    startCoordinate?: Coordinate
    destinationCoordinate?: Coordinate
    isBlocked?: boolean
}

export default function RoutePreviewMap({
                                            coordinates,
                                            startCoordinate,
                                            destinationCoordinate,
                                            isBlocked,
                                        }: RoutePreviewMapProps) {
    const mapRef = useRef<MapView | null>(null)
    const hasRoute = !!coordinates && coordinates.length > 0

    // Once a route exists, zoom/pan the mini-map so the whole line fits
    useEffect(() => {
        if (hasRoute && coordinates) {
            const timer = setTimeout(() => {
                mapRef.current?.fitToCoordinates(coordinates, {
                    edgePadding: { top: 24, right: 24, bottom: 24, left: 24 },
                    animated: true,
                })
            }, 150)
            return () => clearTimeout(timer)
        }
    }, [hasRoute, coordinates])

    if (!hasRoute) {
        return (
            <View style={styles.placeholder}>
                <View style={styles.hint}>
                    <Navigation size={14} color="#0D0221" />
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
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                showsCompass={false}
                toolbarEnabled={false}
                pointerEvents="none"
            >
                <Polyline
                    coordinates={coordinates!}
                    strokeColor={isBlocked ? '#ef4444' : '#22c55e'}
                    strokeWidth={4}
                />
                {startCoordinate && <Marker coordinate={startCoordinate} pinColor="#2563eb" />}
                {destinationCoordinate && <Marker coordinate={destinationCoordinate} pinColor="#111111" />}
            </MapView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 140,
        borderRadius: 16,
        overflow: 'hidden', // clips the map to rounded corners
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
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    hintText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#0D0221',
    },
})