import React from 'react'
import {View, Text, StyleSheet} from 'react-native'
import {Marker} from 'react-native-maps'

interface ClusterMarkerProps {
    coordinate: {
        latitude: number
        longitude: number
    }
    pointCount: number
    onPress: () => void
}

const ClusterMarker: React.FC<ClusterMarkerProps> = ({coordinate, pointCount, onPress}) => {

    // Größe basierend auf Anzahl der Marker
    const size = Math.min(36, 36 + Math.log(pointCount) * 8)

    return (
        <Marker coordinate={coordinate}
                onPress={onPress}
                anchor={{x: 0.5, y: 0.5}}>
            <View style={[styles.cluster, {width: size, height: size, borderRadius: size / 2}]}>
                <Text style={styles.clusterText}>{pointCount}</Text>
            </View>
        </Marker>
    )
}

const styles = StyleSheet.create({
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
    clusterText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '700',
    },
})

export {
    ClusterMarker
}