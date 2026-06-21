type ClosureType =
    | 'construction'
    | 'maintenance'
    | 'alternating_traffic'
    | 'road_closure'
    | 'traffic_lights'
    | 'congestion'
    | 'event'
    | 'market'
    | 'procession'
    | 'hazard'
    | 'other'

type ImpactStatus = 'blocked' | 'limited' | 'free'

type TransportMode = 'car' | 'bike' | 'walk'

interface ClosureImpact {
    mode: TransportMode
    label: string
    status: ImpactStatus
}

interface Closure {
    id: string
    title: string
    description: string
    type: ClosureType
    latitude: number
    longitude: number
    /** Polygon coordinates for area closures (optional) */
    polygon?: LatLng[]
    /** Line coordinates for road/route closures (optional) */
    coordinates?: LatLng[]
    geometryType?: 'point' | 'line' | 'polygon'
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
    /** Recurrence pattern (e.g. 'weekly', 'monthly', ...) */
    recurrencePattern?: string
    alternativeRoute?: {
        description?: string
        coordinates: LatLng[]
        verifiedByMunicipality?: boolean
    }
    geohash: string
}

interface LatLng {
    latitude: number
    longitude: number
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
    Closure,
    ClosureMarkerConfig,
    LatLng
}