/**
 * @fileoverview Konstanten für die Kartenansicht und Routenplanung
 *
 * Dieses Modul enthält alle statischen Konfigurationswerte für die
 * Kartenansicht, einschließlich der initialen Region, Marker-Konfigurationen,
 * Schnellziele und Animationsparameter.
 *
 * @module constants/mapConstants
 */

import type {Region, LatLng} from 'react-native-maps'
import type {PlaceSuggestion} from '../types/placesSearch'
import type {ClosureMarkerConfig, Closure, ClosureType} from '../types/closure'

/**
 * Initiale Kartenregion beim App-Start.
 *
 * Zentriert auf Hagenberg, Oberösterreich mit einem moderaten Zoom-Level.
 * Die Delta-Werte bestimmen den sichtbaren Bereich der Karte.
 *
 * @constant {Region}
 *
 * @example
 * ```typescript
 * <MapView
 *   initialRegion={INITIAL_REGION}
 *   // ...
 * />
 * ```
 */
const INITIAL_REGION: Region = {
    /** Breitengrad des Kartenzentrums (Hagenberg) */
    latitude: 48.3675,
    /** Längengrad des Kartenzentrums (Hagenberg) */
    longitude: 14.5155,
    /** Vertikaler Sichtbereich in Grad (ca. 2km) */
    latitudeDelta: 0.02,
    /** Horizontaler Sichtbereich in Grad (ca. 2km) */
    longitudeDelta: 0.02,
}

/**
 * Visuelle Konfiguration für alle Sperren-Typen.
 *
 * Definiert Farben, Icons und Labels für die Darstellung von Sperren
 * auf der Karte und in Listen. Die Farbgebung folgt dem Ampel-Prinzip:
 *
 * - **Rot-Töne**: Hohe Auswirkung (Vollsperre, Gefahr, Stau)
 * - **Orange/Gelb-Töne**: Mittlere Auswirkung (Baustelle, Ampel, Wartung)
 * - **Violett/Pink-Töne**: Veranstaltungen (Events, Umzüge)
 * - **Grün-Töne**: Geringere Auswirkung (Märkte)
 * - **Grau-Töne**: Sonstige
 *
 * @constant {Record<ClosureType, ClosureMarkerConfig>}
 *
 * @example
 * ```typescript
 * const closure: Closure = { type: 'construction', ... };
 * const config = CLOSURE_MARKER_CONFIG[closure.type];
 *
 * // Marker stylen
 * <View style={{ backgroundColor: config.backgroundColor }}>
 *   <Text style={{ color: config.color }}>{config.icon}</Text>
 * </View>
 * ```
 */
const CLOSURE_MARKER_CONFIG: Record<ClosureType, ClosureMarkerConfig> = {
    /** Baustelle - Orange/Gelb für Bauarbeiten */
    construction: {
        type: 'construction',
        icon: '🚧',
        color: '#f59e0b',
        backgroundColor: '#fef3c7',
        borderColor: '#d97706',
        label: 'Baustelle',
    },
    /** Instandhaltung - Orange für Wartungsarbeiten */
    maintenance: {
        type: 'maintenance',
        icon: '🛠️',
        color: '#f97316',
        backgroundColor: '#ffedd5',
        borderColor: '#ea580c',
        label: 'Instandhaltung',
    },
    /** Wechselverkehr - Gelb für Ampelregelung */
    alternating_traffic: {
        type: 'alternating_traffic',
        icon: '🚦',
        color: '#eab308',
        backgroundColor: '#fef9c3',
        borderColor: '#ca8a04',
        label: 'Wechselverkehr',
    },
    /** Straßensperre - Rot für Vollsperren */
    road_closure: {
        type: 'road_closure',
        icon: '⛔',
        color: '#ef4444',
        backgroundColor: '#fee2e2',
        borderColor: '#dc2626',
        label: 'Straßensperre',
    },
    /** Ampelregelung - Orange für temporäre Ampeln */
    traffic_lights: {
        type: 'traffic_lights',
        icon: '🚥',
        color: '#f97316',
        backgroundColor: '#ffedd5',
        borderColor: '#ea580c',
        label: 'Ampelregelung',
    },
    /** Stau - Orange für Verkehrsüberlastung */
    congestion: {
        type: 'congestion',
        icon: '🚗',
        color: '#f59e0b',
        backgroundColor: '#fef3c7',
        borderColor: '#d97706',
        label: 'Stau',
    },
    /** Veranstaltung - Violett für Events */
    event: {
        type: 'event',
        icon: '🎪',
        color: '#8b5cf6',
        backgroundColor: '#ede9fe',
        borderColor: '#7c3aed',
        label: 'Veranstaltung',
    },
    /** Markt - Grün für Wochenmärkte */
    market: {
        type: 'market',
        icon: '🍎',
        color: '#10b981',
        backgroundColor: '#d1fae5',
        borderColor: '#059669',
        label: 'Markt',
    },
    /** Umzug - Pink für Prozessionen/Paraden */
    procession: {
        type: 'procession',
        icon: '🎉',
        color: '#ec4899',
        backgroundColor: '#fce7f3',
        borderColor: '#db2777',
        label: 'Umzug',
    },
    /** Gefahr - Rot für Gefahrenstellen */
    hazard: {
        type: 'hazard',
        icon: '⚠️',
        color: '#ef4444',
        backgroundColor: '#fee2e2',
        borderColor: '#dc2626',
        label: 'Gefahr',
    },
    /** Sonstiges - Grau für nicht kategorisierte Hindernisse */
    other: {
        type: 'other',
        icon: '⚠️',
        color: '#6b7280',
        backgroundColor: '#f3f4f6',
        borderColor: '#4b5563',
        label: 'Sonstiges',
    },
}

/**
 * Beispiel-Polygon für eine gesperrte Fläche.
 *
 * Wird für Demo-Zwecke und Tests verwendet.
 * Definiert ein Rechteck im Bereich Hagenberg.
 *
 * @constant {LatLng[]}
 *
 * @example
 * ```typescript
 * <Polygon
 *   coordinates={CLOSED_AREA_POLYGON}
 *   fillColor="rgba(255, 0, 0, 0.2)"
 *   strokeColor="#ef4444"
 * />
 * ```
 */
const CLOSED_AREA_POLYGON: LatLng[] = [
    {latitude: 48.3672, longitude: 14.514},
    {latitude: 48.3672, longitude: 14.5162},
    {latitude: 48.3686, longitude: 14.5162},
    {latitude: 48.3686, longitude: 14.514},
]

/**
 * Schnellauswahl-Ziele für häufig verwendete Orte.
 *
 * Werden im Routenplaner als schnelle Auswahl angezeigt,
 * z.B. "Zuhause", "Arbeit", "Schule". In einer produktiven
 * App würden diese aus den Benutzereinstellungen geladen.
 *
 * @constant {PlaceSuggestion[]}
 *
 * @example
 * ```typescript
 * // Schnellziele als Chips anzeigen
 * {QUICK_DESTINATIONS.map(dest => (
 *   <Chip
 *     key={dest.id}
 *     label={dest.label}
 *     onPress={() => selectDestination(dest)}
 *   />
 * ))}
 * ```
 */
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

/**
 * Zuletzt verwendete Ziele.
 *
 * Beispieldaten für kürzlich besuchte Orte.
 * In einer produktiven App würden diese aus dem
 * lokalen Speicher oder Firestore geladen.
 *
 * @constant {PlaceSuggestion[]}
 */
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

/**
 * Standard-Label für den Startpunkt.
 *
 * Wird angezeigt, wenn der Benutzer seinen aktuellen
 * GPS-Standort als Startpunkt verwendet.
 *
 * @constant {string}
 * @default 'Aktueller Standort'
 */
const DEFAULT_START_LOCATION = 'Aktueller Standort'

/**
 * Konfiguration für Spring-Animationen.
 *
 * Verwendet für Drawer- und Panel-Animationen mit React Native Animated.
 * Die Werte erzeugen eine natürliche, flüssige Bewegung.
 *
 * @constant {{ tension: number, friction: number }}
 *
 * @property tension - Federspannung (höher = schneller)
 * @property friction - Reibung (höher = weniger Überschwingen)
 *
 * @example
 * ```typescript
 * Animated.spring(value, {
 *   toValue: targetValue,
 *   useNativeDriver: true,
 *   ...ANIMATION_CONFIG,
 * }).start();
 * ```
 */
const ANIMATION_CONFIG = {
    tension: 65,
    friction: 11,
}

/**
 * Offset in Pixeln für das versteckte Routen-Panel.
 *
 * Definiert wie weit das Panel nach oben verschoben wird,
 * um es aus dem sichtbaren Bereich zu bewegen.
 *
 * @constant {number}
 * @default 360
 */
const ROUTE_PANEL_HIDDEN_OFFSET = 360

export {
    INITIAL_REGION,
    CLOSURE_MARKER_CONFIG,
    CLOSED_AREA_POLYGON,
    QUICK_DESTINATIONS,
    RECENT_DESTINATIONS,
    DEFAULT_START_LOCATION,
    ANIMATION_CONFIG,
    ROUTE_PANEL_HIDDEN_OFFSET,
}