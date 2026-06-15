import type {Region, LatLng} from 'react-native-maps'
import type {PlaceSuggestion} from '../types/placesSearch'
import type {Closures, ClosureType} from '../types/closures'

const INITIAL_REGION: Region = {
    latitude: 48.3675,
    longitude: 14.5155,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
}

const CLOSURE_TYPE_COLORS: Record<ClosureType, string> = {
    construction: '#f59e0b',
    event: '#8b5cf6',
    market: '#10b981',
    other: '#6b7280',
}

const MOCK_CLOSURES: Closures[] = [
    {
        id: '1',
        title: 'Construction near Softwarepark',
        description: 'Road resurfacing, approx. 3 more weeks',
        type: 'construction',
        coordinate: {latitude: 48.3696, longitude: 14.5128},
    },
    {
        id: '2',
        title: 'Hagenberg town festival',
        description: 'Town center closed, Sat + Sun',
        type: 'event',
        coordinate: {latitude: 48.3641, longitude: 14.5192},
    },
    {
        id: '3',
        title: 'Farmers market',
        description: 'Every Friday morning',
        type: 'market',
        coordinate: {latitude: 48.3668, longitude: 14.5168},
    },
]

const CLOSED_AREA_POLYGON: LatLng[] = [
    {latitude: 48.3672, longitude: 14.514},
    {latitude: 48.3672, longitude: 14.5162},
    {latitude: 48.3686, longitude: 14.5162},
    {latitude: 48.3686, longitude: 14.514},
]

const QUICK_DESTINATIONS: PlaceSuggestion[] = [
    {
        id: 'home',
        label: 'Zuhause',
        subtitle: 'Gespeicherte Adresse',
        coordinate: {latitude: 48.3654, longitude: 14.5137},
    },
    {
        id: 'work',
        label: 'Arbeit',
        subtitle: 'Softwarepark Hagenberg',
        coordinate: {latitude: 48.3696, longitude: 14.5128},
    },
    {
        id: 'school',
        label: 'Schule',
        subtitle: 'FH Hagenberg',
        coordinate: {latitude: 48.3687, longitude: 14.5164},
    },
]

const RECENT_DESTINATIONS: PlaceSuggestion[] = [
    {
        id: 'hauptplatz',
        label: 'Hauptplatz',
        subtitle: 'Baden bei Wien',
        coordinate: {latitude: 48.0056, longitude: 16.2306},
    },
    {
        id: 'bahnhof',
        label: 'Bahnhof',
        subtitle: 'Baden',
        coordinate: {latitude: 48.0089, longitude: 16.2358},
    },
]

const DEFAULT_START_LOCATION = 'Aktueller Standort'

const ANIMATION_CONFIG = {
    tension: 65,
    friction: 11,
}

const ROUTE_PANEL_HIDDEN_OFFSET = 360

export {
    INITIAL_REGION,
    CLOSURE_TYPE_COLORS,
    MOCK_CLOSURES,
    CLOSED_AREA_POLYGON,
    QUICK_DESTINATIONS,
    RECENT_DESTINATIONS,
    DEFAULT_START_LOCATION,
    ANIMATION_CONFIG,
    ROUTE_PANEL_HIDDEN_OFFSET,
}