type RelevantTime = 'morning' | 'evening' | 'commute' | 'all_day'

interface RouteLocation {
    label: string
    latitude: number
    longitude: number
}

interface RouteCoordinate {
    latitude: number
    longitude: number
}

interface RouteBoundingBox {
    minLat: number
    maxLat: number
    minLng: number
    maxLng: number
}

interface UserRoute {
    id: string
    userId: string
    name: string
    origin: RouteLocation
    destination: RouteLocation
    relevantTime: RelevantTime
    coordinates: RouteCoordinate[]
    boundingBox: RouteBoundingBox
    geohashPrefix: string
    createdAt: Date
}

export { UserRoute, RouteLocation, RouteCoordinate, RouteBoundingBox, RelevantTime }