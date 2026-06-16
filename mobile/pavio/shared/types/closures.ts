import type {LatLng} from 'react-native-maps'

type ClosureType = 'construction' | 'event' | 'market' | 'other'

interface ClosureImpact {
    label: string
    status: 'blocked' | 'limited' | 'free'
}

interface Closures {
    id: string
    title: string
    description: string
    type: ClosureType
    coordinate: LatLng
    dateRange?: string
    remainingLabel?: string
    source?: string
    impacts?: ClosureImpact[]
}

export {
    ClosureType,
    ClosureImpact,
    Closures
}