import type {Region, LatLng} from 'react-native-maps'
import type {PlaceSuggestion} from '../types/placesSearch'
import type {ClosureMarkerConfig, Closure, ClosureType} from '../types/closure'

const INITIAL_REGION: Region = {
    latitude: 48.3675,
    longitude: 14.5155,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
}

/**
 * Closure type configuration for markers
 * Colors follow the traffic light principle:
 * - Red tones: High impact (blocked)
 * - Orange/Yellow: Medium impact (construction, events)
 * - Green/Blue: Lower impact (markets, recurring)
 */
const CLOSURE_MARKER_CONFIG: Record<ClosureType, ClosureMarkerConfig> = {
    construction: {
        type: 'construction',
        icon: '🚧',
        color: '#f59e0b',
        backgroundColor: '#fef3c7',
        borderColor: '#d97706',
        label: 'Baustelle',
    },
    maintenance: {
        type: 'maintenance',
        icon: '🛠️',
        color: '#f97316',
        backgroundColor: '#ffedd5',
        borderColor: '#ea580c',
        label: 'Instandhaltung',
    },
    alternating_traffic: {
        type: 'alternating_traffic',
        icon: '🚦',
        color: '#eab308',
        backgroundColor: '#fef9c3',
        borderColor: '#ca8a04',
        label: 'Wechselverkehr',
    },
    road_closure: {
        type: 'road_closure',
        icon: '⛔',
        color: '#ef4444',
        backgroundColor: '#fee2e2',
        borderColor: '#dc2626',
        label: 'Straßensperre',
    },
    traffic_lights: {
        type: 'traffic_lights',
        icon: '🚥',
        color: '#f97316',
        backgroundColor: '#ffedd5',
        borderColor: '#ea580c',
        label: 'Ampelregelung',
    },
    congestion: {
        type: 'congestion',
        icon: '🚗',
        color: '#f59e0b',
        backgroundColor: '#fef3c7',
        borderColor: '#d97706',
        label: 'Stau',
    },
    event: {
        type: 'event',
        icon: '🎪',
        color: '#8b5cf6',
        backgroundColor: '#ede9fe',
        borderColor: '#7c3aed',
        label: 'Veranstaltung',
    },
    market: {
        type: 'market',
        icon: '🍎',
        color: '#10b981',
        backgroundColor: '#d1fae5',
        borderColor: '#059669',
        label: 'Markt',
    },
    procession: {
        type: 'procession',
        icon: '🎉',
        color: '#ec4899',
        backgroundColor: '#fce7f3',
        borderColor: '#db2777',
        label: 'Umzug',
    },
    hazard: {
        type: 'hazard',
        icon: '⚠️',
        color: '#ef4444',
        backgroundColor: '#fee2e2',
        borderColor: '#dc2626',
        label: 'Gefahr',
    },
    other: {
        type: 'other',
        icon: '⚠️',
        color: '#6b7280',
        backgroundColor: '#f3f4f6',
        borderColor: '#4b5563',
        label: 'Sonstiges',
    },
}

const MOCK_CLOSURES: Closure[] = [
    {
        id: '1',
        title: 'Sanierung Hauptstraße',
        description: 'Die Hauptstraße ist im Bereich zwischen Kirchenplatz und Schulweg wegen Sanierungsarbeiten der Wasserleitungen teilweise gesperrt.',
        type: 'construction',
        coordinate: {latitude: 48.3696, longitude: 14.5128},
        dateRange: '15. Jun – 30. Sep',
        remainingLabel: 'Noch 3 Monate',
        source: 'Gemeinde Baden',
        impacts: [
            {mode: 'car', label: 'Auto', status: 'blocked'},
            {mode: 'bike', label: 'Fahrrad', status: 'limited'},
            {mode: 'walk', label: 'Zu Fuß', status: 'free'},
        ],
    },
    {
        id: '2',
        title: 'Hagenberger Stadtfest',
        description: 'Der Ortskern ist wegen einer Veranstaltung am Wochenende teilweise gesperrt.',
        type: 'event',
        coordinate: {latitude: 48.3641, longitude: 14.5192},
        dateRange: 'Sa – So',
        remainingLabel: 'Dieses Wochenende',
        source: 'Gemeinde Hagenberg',
        impacts: [
            {mode: 'car', label: 'Auto', status: 'blocked'},
            {mode: 'bike', label: 'Fahrrad', status: 'limited'},
            {mode: 'walk', label: 'Zu Fuß', status: 'free'},
        ],
    },
    {
        id: '3',
        title: 'Wochenmarkt',
        description: 'Jeden Freitagvormittag kann es rund um den Marktplatz zu Einschränkungen kommen.',
        type: 'market',
        coordinate: {latitude: 48.3668, longitude: 14.5168},
        dateRange: 'Jeden Freitag',
        remainingLabel: 'Vormittags',
        source: 'Marktgemeinde',
        isRecurring: true,
        recurrencePattern: 'weekly',
        impacts: [
            {mode: 'car', label: 'Auto', status: 'limited'},
            {mode: 'bike', label: 'Fahrrad', status: 'free'},
            {mode: 'walk', label: 'Zu Fuß', status: 'free'},
        ],
    },
    {
        id: '4',
        title: 'Faschingsumzug',
        description: 'Der traditionelle Faschingsumzug führt durch die Innenstadt.',
        type: 'parade',
        coordinate: {latitude: 48.3655, longitude: 14.5145},
        dateRange: 'So. 15. Feb',
        remainingLabel: 'In 2 Wochen',
        source: 'Faschingsgilde',
        impacts: [
            {mode: 'car', label: 'Auto', status: 'blocked'},
            {mode: 'bike', label: 'Fahrrad', status: 'blocked'},
            {mode: 'walk', label: 'Zu Fuß', status: 'limited'},
        ],
    },
    {
        id: '5',
        title: 'Klimastreik',
        description: 'Demonstration für mehr Klimaschutz - Route vom Rathaus zum Hauptplatz.',
        type: 'protest',
        coordinate: {latitude: 48.3662, longitude: 14.5178},
        dateRange: 'Fr. 14:00 – 18:00',
        remainingLabel: 'Diesen Freitag',
        source: 'Fridays for Future',
        impacts: [
            {mode: 'car', label: 'Auto', status: 'limited'},
            {mode: 'bike', label: 'Fahrrad', status: 'limited'},
            {mode: 'walk', label: 'Zu Fuß', status: 'free'},
        ],
    },
    {
        id: '6',
        title: 'Filmdreh "Tatort"',
        description: 'Dreharbeiten für eine neue Tatort-Folge. Parkplätze in der Umgebung reserviert.',
        type: 'filming',
        coordinate: {latitude: 48.3648, longitude: 14.5135},
        dateRange: 'Mo – Mi',
        remainingLabel: 'Noch 2 Tage',
        source: 'ORF Produktion',
        impacts: [
            {mode: 'car', label: 'Auto', status: 'limited'},
            {mode: 'walk', label: 'Zu Fuß', status: 'free'},
        ],
    },
    {
        id: '7',
        title: 'Feuerwehreinsatz',
        description: 'Großeinsatz der Freiwilligen Feuerwehr - Straße vorübergehend gesperrt.',
        type: 'emergency',
        coordinate: {latitude: 48.3672, longitude: 14.5158},
        remainingLabel: 'Aktuell',
        source: 'FF Hagenberg',
        impacts: [
            {mode: 'car', label: 'Auto', status: 'blocked'},
            {mode: 'bike', label: 'Fahrrad', status: 'blocked'},
            {mode: 'walk', label: 'Zu Fuß', status: 'blocked'},
        ],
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
    CLOSURE_MARKER_CONFIG,
    MOCK_CLOSURES,
    CLOSED_AREA_POLYGON,
    QUICK_DESTINATIONS,
    RECENT_DESTINATIONS,
    DEFAULT_START_LOCATION,
    ANIMATION_CONFIG,
    ROUTE_PANEL_HIDDEN_OFFSET,
}