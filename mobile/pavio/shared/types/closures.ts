import type {LatLng} from 'react-native-maps'

type ClosureType = 'construction' | 'event' | 'market' | 'other'

interface Closures {
    id: string
    title: string
    description: string
    type: ClosureType
    coordinate: LatLng
}

export {
    ClosureType,
    Closures
}