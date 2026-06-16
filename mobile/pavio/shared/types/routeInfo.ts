import {LatLng} from 'react-native-maps'

interface RouteInfo {
    coordinates: LatLng[]
    distance: string
    duration: string
    startAddress: string
    endAddress: string
}

export {
    RouteInfo
}