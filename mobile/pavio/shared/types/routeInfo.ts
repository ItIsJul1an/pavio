import type {LatLng} from 'react-native-maps'
import type {Closures} from './closures'

interface RouteInfo {
    coordinates: LatLng[]
    distance: string
    duration: string
    startAddress: string
    endAddress: string
    affectedClosures?: Closures[]
    isBlocked?: boolean
}

export {
    RouteInfo
}