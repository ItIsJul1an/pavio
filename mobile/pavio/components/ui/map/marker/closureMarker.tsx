import React, {memo} from 'react'
import {Marker} from 'react-native-maps'
import {Closure} from '../../../../shared/types/closure'
import {MARKER_IMAGES} from '../../../../shared/constants/markerImages'

interface ClosureMarkerProps {
    coordinate: {
        latitude: number
        longitude: number
    }
    closure: Closure
    isSelected?: boolean
    onPress?: (closure: Closure) => void
}

const ClosureMarker = memo(({coordinate, closure, isSelected = false, onPress}: ClosureMarkerProps) => {

    const markerImage = MARKER_IMAGES[closure.type]

    return (
        <Marker coordinate={coordinate}
                onPress={() => onPress?.(closure)}
                image={markerImage}
                anchor={{x: 0.5, y: 1}}
                opacity={isSelected ? 1 : 0.85}
                zIndex={isSelected ? 1000 : 1}/>
    )
})

ClosureMarker.displayName = 'ClosureMarker'

export {
    ClosureMarker
}