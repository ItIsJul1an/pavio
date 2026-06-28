/**
 * @fileoverview Umfassender Hook für Ortssuche und Routenplanung.
 *
 * Dieser Hook verwaltet den gesamten Workflow der Routenplanung:
 * - Autocomplete-Suche für Start und Ziel
 * - Auswahl von Orten mit Koordinatenauflösung
 * - Automatische Routenberechnung bei vollständiger Eingabe
 * - Integration mit Sperren-Prüfung
 * - Karten-Animation zu ausgewählten Orten
 *
 * @module hooks/usePlacesSearch
 */

import {useState, useEffect, useCallback, RefObject, useRef} from 'react'
import {Keyboard} from 'react-native'
import type {LatLng} from 'react-native-maps'
import type MapView from 'react-native-maps'
import {GooglePlacePrediction, InputField, PlaceSuggestion} from '../shared/types/placesSearch'
import useDebounce from './useDebounce'
import {googlePlacesService} from '../lib/googlePlacesService'
import {RouteInfo} from "../shared/types/routeInfo";
import {getClosuresAffectingRoute} from "../shared/utils/routeHazards";
import {Closure} from "../shared/types/closure";

/**
 * Optionen für den usePlacesSearch Hook.
 */
interface UsePlacesSearchOptions {
    /** Verzögerung für Autocomplete-Debouncing (Standard: 300ms) */
    debounceDelay?: number
    /** Verzögerung für Routensuche nach Auswahl (Standard: 800ms) */
    routeSearchDelay?: number
    /** Ref zur MapView für Animationen */
    mapRef?: RefObject<MapView | null>
    /** Bekannte Sperren für Routen-Prüfung */
    closures?: Closure[]
    /** Callback wenn eine Route erfolgreich berechnet wurde */
    onRouteResolved?: (destination: PlaceSuggestion) => void
}

/**
 * Rückgabewerte des usePlacesSearch Hooks.
 */
interface UsePlacesSearchReturn {
    // ==================== Input States (für Suchanfragen) ====================
    /** Aktueller Suchwert für Start */
    startValue: string
    /** Aktueller Suchwert für Ziel */
    destinationValue: string
    /** Setter für Start-Suchwert */
    setStartValue: (value: string) => void
    /** Setter für Ziel-Suchwert */
    setDestinationValue: (value: string) => void

    // ==================== Aktueller Standort ====================
    /** Ob "Aktueller Standort" als Start verwendet wird */
    isUsingCurrentLocation: boolean

    // ==================== Aktive Eingabe ====================
    /** Aktuell aktives Eingabefeld (oder null) */
    activeInput: InputField | null
    /** Setzt das aktive Eingabefeld */
    setActiveInput: (input: InputField | null) => void
    /** Deaktiviert alle Eingaben */
    blurInput: () => void

    // ==================== Vorschläge ====================
    /** Autocomplete-Vorschläge für das aktive Feld */
    suggestions: GooglePlacePrediction[]
    /** Ob Vorschläge geladen werden */
    isLoading: boolean

    // ==================== Ausgewählte Orte (bestätigt) ====================
    /** Bestätigter Startort mit Koordinaten */
    selectedStart: PlaceSuggestion | null
    /** Bestätigtes Ziel mit Koordinaten */
    selectedDestination: PlaceSuggestion | null

    // ==================== Route ====================
    /** Berechnete Route (oder null) */
    route: RouteInfo | null
    /** Ob Route gerade berechnet wird */
    isSearchingRoute: boolean

    // ==================== Aktionen ====================
    /** Wählt einen Autocomplete-Vorschlag aus */
    selectPrediction: (prediction: GooglePlacePrediction, inputType: InputField) => Promise<void>
    /** Wählt ein Schnellziel aus */
    selectQuickDestination: (place: PlaceSuggestion) => void
    /** Löscht alle Vorschläge */
    clearSuggestions: () => void
    /** Verwendet aktuellen GPS-Standort als Start */
    useCurrentLocation: () => void
    /** Löscht die aktuelle Route */
    clearRoute: () => void
    /** Löscht den Startort */
    clearStart: () => void
    /** Löscht das Ziel */
    clearDestination: () => void
    /** Setzt Start und Ziel direkt (für Edit-Modus) */
    setInitialPlaces: (start: PlaceSuggestion, destination: PlaceSuggestion) => void
}

/**
 * Verwaltet Ortssuche und Routenberechnung.
 *
 * Dieser Hook implementiert den vollständigen Routenplanungs-Workflow:
 *
 * **Autocomplete:**
 * - Debounced Suche während der Eingabe
 * - Separate Vorschläge für Start und Ziel
 * - Integration mit Google Places API
 *
 * **Ortsauswahl:**
 * - Auflösung von Place IDs zu Koordinaten
 * - Unterscheidung zwischen Suchwert und bestätigter Auswahl
 * - "Aktueller Standort" als Start-Option
 *
 * **Routenberechnung:**
 * - Automatische Berechnung wenn Start und Ziel bestätigt sind
 * - Duplikat-Vermeidung durch Route-Key-Tracking
 * - Integration mit Sperren-Prüfung
 * - Karten-Animation zum Anzeigen der Route
 *
 * @param options - Hook-Optionen
 * @returns Hook-State und -Funktionen
 *
 * @example
 * ```tsx
 * const placesSearch = usePlacesSearch({
 *   mapRef,
 *   closures: allClosures,
 *   onRouteResolved: (destination) => {
 *     analytics.trackRoute(destination.label)
 *   },
 * })
 *
 * // Eingabefelder
 * <LocationInput
 *   value={placesSearch.startValue}
 *   onChangeText={placesSearch.setStartValue}
 *   onFocus={() => placesSearch.setActiveInput('start')}
 * />
 *
 * // Vorschlagsliste
 * <SuggestionsList
 *   suggestions={placesSearch.suggestions}
 *   isLoading={placesSearch.isLoading}
 *   onSelect={(p) => placesSearch.selectPrediction(p, placesSearch.activeInput!)}
 * />
 *
 * // Route anzeigen
 * {placesSearch.route && (
 *   <Polyline coordinates={placesSearch.route.coordinates} />
 * )}
 * ```
 */
const usePlacesSearch = (
    options: UsePlacesSearchOptions = {}
): UsePlacesSearchReturn => {

    const {
        debounceDelay = 300,
        routeSearchDelay = 800,
        mapRef,
        closures = [],
        onRouteResolved,
    } = options

    // ==================== Input States ====================
    // Diese sind NUR für Suchanfragen, nicht für bestätigte Werte

    /** Suchwert für das Start-Feld */
    const [startValue, setStartValue] = useState('')
    /** Suchwert für das Ziel-Feld */
    const [destinationValue, setDestinationValue] = useState('')
    /** Aktuell aktives Eingabefeld */
    const [activeInput, setActiveInput] = useState<InputField | null>(null)

    // ==================== Aktueller Standort ====================

    /** Ob "Aktueller Standort" als Start verwendet wird */
    const [isUsingCurrentLocation, setIsUsingCurrentLocation] = useState(false)

    // ==================== Suggestions State ====================

    /** Autocomplete-Vorschläge */
    const [suggestions, setSuggestions] = useState<GooglePlacePrediction[]>([])
    /** Ob Vorschläge geladen werden */
    const [isLoading, setIsLoading] = useState(false)

    // ==================== Ausgewählte Orte ====================
    // Dies sind die BESTÄTIGTEN Auswahlen mit Koordinaten

    /** Bestätigter Startort */
    const [selectedStart, setSelectedStart] = useState<PlaceSuggestion | null>(null)
    /** Bestätigtes Ziel */
    const [selectedDestination, setSelectedDestination] = useState<PlaceSuggestion | null>(null)

    // ==================== Route State ====================

    /** Berechnete Route */
    const [route, setRoute] = useState<RouteInfo | null>(null)
    /** Ob Route gerade berechnet wird */
    const [isSearchingRoute, setIsSearchingRoute] = useState(false)

    // ==================== Refs für Duplikat-Vermeidung ====================

    /** Letzter Routen-Key (verhindert doppelte Suchen) */
    const lastRouteSearchRef = useRef<string | null>(null)
    /** Ob gerade gesucht wird (Flag für Async-Schutz) */
    const isSearchingRef = useRef(false)

    // ==================== Debounced Values ====================

    /** Verzögerter Start-Suchwert für API-Aufrufe */
    const debouncedStart = useDebounce(startValue, debounceDelay)
    /** Verzögerter Ziel-Suchwert für API-Aufrufe */
    const debouncedDestination = useDebounce(destinationValue, debounceDelay)

    // ==================== Autocomplete Effect ====================

    /**
     * Lädt Vorschläge basierend auf dem aktiven Eingabefeld.
     * Wird bei Änderung der debounced Werte ausgeführt.
     */
    useEffect(() => {
        const fetchSuggestions = async () => {
            let query = ''

            if (activeInput === 'start') {
                query = debouncedStart
            } else if (activeInput === 'destination') {
                query = debouncedDestination
            }

            if (!query) {
                setSuggestions([])
                return
            }

            setIsLoading(true)
            const results = await googlePlacesService.searchPlaces(query)
            setSuggestions(results)
            setIsLoading(false)
        }

        fetchSuggestions()
    }, [debouncedStart, debouncedDestination, activeInput])

    // ==================== Auto-Route Effect ====================

    /**
     * Berechnet automatisch eine Route wenn beide Orte bestätigt sind.
     * Verhindert Duplikat-Suchen durch Key-Tracking.
     */
    useEffect(() => {
        const searchRoute = async () => {
            // Benötigt entweder selectedStart oder currentLocation, plus Ziel
            const hasStart = selectedStart !== null || isUsingCurrentLocation
            const hasDestination = selectedDestination !== null

            if (!hasStart || !hasDestination) {
                console.log('[Route] Missing start or destination', {hasStart, hasDestination})
                return
            }

            // Eindeutiger Key für diese Routensuche
            const startKey = isUsingCurrentLocation ? 'current' : selectedStart?.id
            const routeKey = `${startKey}-${selectedDestination.id}`

            // Duplikat-Prüfung
            if (lastRouteSearchRef.current === routeKey || isSearchingRef.current) {
                console.log('[Route] Skipping duplicate search', routeKey)
                return
            }

            console.log('[Route] Starting route search', routeKey)
            lastRouteSearchRef.current = routeKey
            isSearchingRef.current = true
            setIsSearchingRoute(true)

            // Origin: Koordinaten oder "current+location" für Google
            const origin = isUsingCurrentLocation
                ? 'current+location'
                : selectedStart!.coordinate

            console.log('[Route] Searching from', origin, 'to', selectedDestination.coordinate)

            const routeResult = await googlePlacesService.getDirections(
                origin,
                selectedDestination.coordinate
            )

            console.log('[Route] Result:', routeResult ? 'Found route' : 'No route found')

            if (routeResult) {
                // Sperren-Prüfung
                const affectedClosures = getClosuresAffectingRoute(
                    routeResult.coordinates,
                    closures
                )

                const checkedRoute: RouteInfo = {
                    ...routeResult,
                    affectedClosures,
                    isBlocked: affectedClosures.length > 0,
                }

                setRoute(checkedRoute)
                onRouteResolved?.(selectedDestination)

                // Karte zur Route animieren
                if (mapRef?.current && routeResult.coordinates.length > 0) {
                    mapRef.current.fitToCoordinates(routeResult.coordinates, {
                        edgePadding: {top: 200, right: 50, bottom: 200, left: 50},
                        animated: true,
                    })
                }
            }

            setIsSearchingRoute(false)
            isSearchingRef.current = false
        }

        // Debounced Routensuche
        const timeoutId = setTimeout(searchRoute, routeSearchDelay)
        return () => clearTimeout(timeoutId)
    }, [
        selectedStart,
        selectedDestination,
        isUsingCurrentLocation,
        mapRef,
        routeSearchDelay,
        closures,
        onRouteResolved,
    ])

    // ==================== Helper: Map Animation ====================

    /**
     * Animiert die Karte zu einer Koordinate.
     */
    const animateMapToCoordinate = useCallback(
        (coordinate: LatLng) => {
            mapRef?.current?.animateToRegion(
                {
                    ...coordinate,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                },
                700
            )
        }, [mapRef])

    // ==================== Actions ====================

    /**
     * Wählt einen Autocomplete-Vorschlag aus.
     * Löst Place Details auf und setzt den bestätigten Ort.
     */
    const selectPrediction = useCallback(
        async (prediction: GooglePlacePrediction, inputType: InputField) => {
            const place = await googlePlacesService.predictionToSuggestion(prediction)

            if (!place) return

            if (inputType === 'start') {
                setSelectedStart(place)
                setStartValue('')
                setIsUsingCurrentLocation(false)
                lastRouteSearchRef.current = null
            } else {
                setSelectedDestination(place)
                setDestinationValue('')
                animateMapToCoordinate(place.coordinate)
                lastRouteSearchRef.current = null
            }

            setActiveInput(null)
            setSuggestions([])
            Keyboard.dismiss()
        }, [animateMapToCoordinate])

    /**
     * Wählt ein Schnellziel (vordefinierter Ort) aus.
     */
    const selectQuickDestination = useCallback(
        (place: PlaceSuggestion) => {
            setSelectedDestination(place)
            setDestinationValue('')
            setActiveInput(null)
            setSuggestions([])
            lastRouteSearchRef.current = null
            animateMapToCoordinate(place.coordinate)
        }, [animateMapToCoordinate])

    /**
     * Löscht alle Vorschläge und deaktiviert Eingaben.
     */
    const clearSuggestions = useCallback(() => {
        setSuggestions([])
        setActiveInput(null)
    }, [])

    /**
     * Deaktiviert das aktive Eingabefeld.
     */
    const blurInput = useCallback(() => {
        setActiveInput(null)
        setSuggestions([])
        Keyboard.dismiss()
    }, [])

    /**
     * Verwendet den aktuellen GPS-Standort als Start.
     */
    const useCurrentLocation = useCallback(() => {
        setSelectedStart(null)
        setStartValue('')
        setIsUsingCurrentLocation(true)
        setActiveInput(null)
        setSuggestions([])
        lastRouteSearchRef.current = null
        Keyboard.dismiss()
    }, [])

    /**
     * Löscht den ausgewählten Startort.
     */
    const clearStart = useCallback(() => {
        setSelectedStart(null)
        setStartValue('')
        setIsUsingCurrentLocation(false)
        setRoute(null)
        lastRouteSearchRef.current = null
    }, [])

    /**
     * Löscht das ausgewählte Ziel.
     */
    const clearDestination = useCallback(() => {
        setSelectedDestination(null)
        setDestinationValue('')
        setRoute(null)
        lastRouteSearchRef.current = null
    }, [])

    /**
     * Löscht die gesamte Route und alle Auswahlen.
     */
    const clearRoute = useCallback(() => {
        setRoute(null)
        setSelectedStart(null)
        setSelectedDestination(null)
        setStartValue('')
        setDestinationValue('')
        setIsUsingCurrentLocation(false)
        lastRouteSearchRef.current = null
    }, [])

    /**
     * Setzt Start und Ziel direkt (für Edit-Modus).
     * Umgeht den Autocomplete-Workflow.
     */
    const setInitialPlaces = useCallback((start: PlaceSuggestion, destination: PlaceSuggestion) => {
        setSelectedStart(start)
        setSelectedDestination(destination)
        setIsUsingCurrentLocation(false)
        lastRouteSearchRef.current = null
    }, [])

    /**
     * Handler für Start-Wertänderung.
     * Löscht vorherige Auswahl wenn neu getippt wird.
     */
    const handleSetStartValue = useCallback((value: string) => {
        setStartValue(value)
        if (value && (selectedStart || isUsingCurrentLocation)) {
            setSelectedStart(null)
            setIsUsingCurrentLocation(false)
            setRoute(null)
            lastRouteSearchRef.current = null
        }
    }, [selectedStart, isUsingCurrentLocation])

    /**
     * Handler für Ziel-Wertänderung.
     * Löscht vorherige Auswahl wenn neu getippt wird.
     */
    const handleSetDestinationValue = useCallback((value: string) => {
        setDestinationValue(value)
        if (value && selectedDestination) {
            setSelectedDestination(null)
            setRoute(null)
            lastRouteSearchRef.current = null
        }
    }, [selectedDestination])


    return {
        startValue,
        destinationValue,
        setStartValue: handleSetStartValue,
        setDestinationValue: handleSetDestinationValue,
        isUsingCurrentLocation,
        activeInput,
        setActiveInput,
        blurInput,
        suggestions,
        isLoading,
        selectedStart,
        selectedDestination,
        route,
        isSearchingRoute,
        selectPrediction,
        selectQuickDestination,
        clearSuggestions,
        useCurrentLocation,
        clearRoute,
        clearStart,
        clearDestination,
        setInitialPlaces
    }
}

export default usePlacesSearch