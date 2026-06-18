type RelevantTime = 'morning' | 'evening' | 'commute' | 'all_day'

interface RouteLocation {
    label: string
    latitude: number
    longitude: number
}

interface UserRoute {
    id: string
    userId: string
    name: string
    origin: RouteLocation
    destination: RouteLocation
    relevantTime: RelevantTime
    createdAt: Date
}

export { UserRoute, RouteLocation, RelevantTime }