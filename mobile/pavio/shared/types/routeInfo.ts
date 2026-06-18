import type {LatLng} from 'react-native-maps'
import type {Closure} from './closure'

interface RouteInfo {
    coordinates: LatLng[]
    distance: string
    duration: string
    startAddress: string
    endAddress: string
    affectedClosures?: Closure[]
    isBlocked?: boolean
}

export {
    RouteInfo
}