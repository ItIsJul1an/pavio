import type {LatLng} from 'react-native-maps'

type ClosureType = 'construction' | 'event' | 'market' | 'parade' | 'protest' | 'filming' | 'emergency' | 'other'

type ImpactStatus = 'blocked' | 'limited' | 'free'

type TransportMode = 'car' | 'bike' | 'walk'

interface ClosureImpact {
    mode: TransportMode
    label: string
    status: ImpactStatus
}

interface Closures {
    id: string
    title: string
    description: string
    type: ClosureType
    coordinate: LatLng
    /** Polygon coordinates for area closures (optional) */
    polygon?: LatLng[]
    dateRange?: string
    startDate?: Date
    endDate?: Date
    remainingLabel?: string
    source?: string
    impacts?: ClosureImpact[]
    /** Photo URLs from municipality */
    photoUrls?: string[]
    /** Is this a recurring event? */
    isRecurring?: boolean
    /** Recurrence pattern (e.g., 'weekly', 'monthly', ...) */
    recurrencePattern?: string
}

interface ClosureMarkerConfig {
    type: ClosureType
    icon: string
    color: string
    backgroundColor: string
    borderColor: string
    label: string
}

export {
    ClosureType,
    ImpactStatus,
    TransportMode,
    ClosureImpact,
    Closures,
    ClosureMarkerConfig
}