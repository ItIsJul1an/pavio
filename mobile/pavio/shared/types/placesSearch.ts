/**
 * @fileoverview Typdefinitionen für die Ortssuche und Google Places API
 *
 * Dieses Modul enthält alle Typen für die Ortssuche-Funktionalität,
 * einschließlich Google Places Autocomplete-Predictions und
 * ausgewählter Orte mit Koordinaten.
 *
 * @module types/placesSearch
 */

import type {LatLng} from 'react-native-maps'

/**
 * Ein vom Benutzer ausgewählter Ort mit vollständigen Koordinaten.
 *
 * Wird verwendet, nachdem ein Ort aus den Autocomplete-Vorschlägen
 * ausgewählt und dessen Details abgerufen wurden.
 *
 * @interface PlaceSuggestion
 *
 * @example
 * ```typescript
 * const selectedPlace: PlaceSuggestion = {
 *   id: 'ChIJAVkDPzdHpEcRuqnpEq_l3MM',
 *   label: 'Stephansplatz',
 *   subtitle: 'Wien, Österreich',
 *   coordinate: {
 *     latitude: 48.2082,
 *     longitude: 16.3738
 *   }
 * };
 * ```
 */
interface PlaceSuggestion {
    /** Google Places ID für eindeutige Identifikation */
    id: string
    /** Hauptbezeichnung des Ortes (z.B. Name, Straße) */
    label: string
    /** Zusatzinformation (z.B. Stadt, Land) */
    subtitle?: string
    /** Exakte geografische Koordinaten des Ortes */
    coordinate: LatLng
}

/**
 * Autocomplete-Vorschlag von der Google Places API.
 *
 * Rohdaten aus der Places Autocomplete API, bevor die
 * vollständigen Place Details abgerufen werden.
 *
 * @interface GooglePlacePrediction
 *
 * @see {@link https://developers.google.com/maps/documentation/places/web-service/autocomplete}
 *
 * @example
 * ```typescript
 * const prediction: GooglePlacePrediction = {
 *   place_id: 'ChIJAVkDPzdHpEcRuqnpEq_l3MM',
 *   description: 'Stephansplatz, Wien, Österreich',
 *   structured_formatting: {
 *     main_text: 'Stephansplatz',
 *     secondary_text: 'Wien, Österreich'
 *   }
 * };
 * ```
 */
interface GooglePlacePrediction {
    /** Eindeutige Google Places ID */
    place_id: string
    /** Vollständige Beschreibung des Ortes */
    description: string
    /**
     * Strukturierte Formatierung für bessere Darstellung.
     * Trennt Haupttext (Name) von Nebentext (Adresse/Stadt).
     */
    structured_formatting: {
        /** Hauptbezeichnung (z.B. Ortsname, Straßenname) */
        main_text: string
        /** Zusätzliche Informationen (z.B. Stadt, Region) */
        secondary_text?: string
    }
}

/**
 * Identifier für die aktiven Eingabefelder in der Routenplanung.
 *
 * Wird verwendet um zu unterscheiden, welches Eingabefeld
 * (Start oder Ziel) gerade aktiv ist und Vorschläge erhält.
 *
 * @typedef {string} InputField
 *
 * - `'start'` - Startpunkt-Eingabefeld
 * - `'destination'` - Zielpunkt-Eingabefeld
 *
 * @example
 * ```typescript
 * const [activeInput, setActiveInput] = useState<InputField | null>(null);
 *
 * // Beim Fokussieren des Startfelds
 * setActiveInput('start');
 *
 * // Vorschläge für das aktive Feld laden
 * if (activeInput === 'start') {
 *   loadSuggestionsForStart();
 * }
 * ```
 */
type InputField = 'start' | 'destination'

export {
    PlaceSuggestion,
    GooglePlacePrediction,
    InputField
}