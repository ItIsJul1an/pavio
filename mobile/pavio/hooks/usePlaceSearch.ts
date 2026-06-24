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


interface UsePlacesSearchOptions {
    debounceDelay?: number
    routeSearchDelay?: number
    mapRef?: RefObject<MapView | null>
    closures?: Closure[]
    onRouteResolved?: (destination: PlaceSuggestion) => void
}

interface UsePlacesSearchReturn {
    // Input states (for search query)
    startValue: string
    destinationValue: string
    setStartValue: (value: string) => void
    setDestinationValue: (value: string) => void

    // Current location state
    isUsingCurrentLocation: boolean

    // Active input management
    activeInput: InputField | null
    setActiveInput: (input: InputField | null) => void
    blurInput: () => void

    // Suggestions
    suggestions: GooglePlacePrediction[]
    isLoading: boolean

    // Selected places (confirmed selections)
    selectedStart: PlaceSuggestion | null
    selectedDestination: PlaceSuggestion | null

    // Route
    route: RouteInfo | null
    isSearchingRoute: boolean

    // Actions
    selectPrediction: (prediction: GooglePlacePrediction, inputType: InputField) => Promise<void>
    selectQuickDestination: (place: PlaceSuggestion) => void
    clearSuggestions: () => void
    useCurrentLocation: () => void
    clearRoute: () => void
    clearStart: () => void
    clearDestination: () => void

    setInitialPlaces: (start: PlaceSuggestion, destination: PlaceSuggestion) => void
}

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

    // Input states - these are ONLY for search queries, not confirmed values
    const [startValue, setStartValue] = useState('')
    const [destinationValue, setDestinationValue] = useState('')
    const [activeInput, setActiveInput] = useState<InputField | null>(null)

    // Track if user selected "Current Location"
    const [isUsingCurrentLocation, setIsUsingCurrentLocation] = useState(false)

    // Suggestions state
    const [suggestions, setSuggestions] = useState<GooglePlacePrediction[]>([])
    const [isLoading, setIsLoading] = useState(false)

    // Selected places with coordinates - these are the CONFIRMED selections
    const [selectedStart, setSelectedStart] = useState<PlaceSuggestion | null>(null)
    const [selectedDestination, setSelectedDestination] = useState<PlaceSuggestion | null>(null)

    // Route state
    const [route, setRoute] = useState<RouteInfo | null>(null)
    const [isSearchingRoute, setIsSearchingRoute] = useState(false)

    // Track last searched route to prevent duplicate searches
    const lastRouteSearchRef = useRef<string | null>(null)
    const isSearchingRef = useRef(false)

    // Debounced values for autocomplete
    const debouncedStart = useDebounce(startValue, debounceDelay)
    const debouncedDestination = useDebounce(destinationValue, debounceDelay)

    // Fetch suggestions based on active input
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

    // Auto-search route when both start and destination are CONFIRMED
    useEffect(() => {
        const searchRoute = async () => {
            // Need either selectedStart or currentLocation, plus destination
            const hasStart = selectedStart !== null || isUsingCurrentLocation
            const hasDestination = selectedDestination !== null

            if (!hasStart || !hasDestination) {
                console.log('[Route] Missing start or destination', {hasStart, hasDestination})
                return
            }

            // Create a unique key for this route search
            const startKey = isUsingCurrentLocation ? 'current' : selectedStart?.id
            const routeKey = `${startKey}-${selectedDestination.id}`

            // Skip if we already searched for this exact route or currently searching
            if (lastRouteSearchRef.current === routeKey || isSearchingRef.current) {
                console.log('[Route] Skipping duplicate search', routeKey)
                return
            }

            console.log('[Route] Starting route search', routeKey)
            lastRouteSearchRef.current = routeKey
            isSearchingRef.current = true
            setIsSearchingRoute(true)

            // Determine origin - either coordinates or "current location" string for Google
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

                // Fit map to show entire route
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

        // Debounce the route search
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

    // Select a prediction from suggestions - this CONFIRMS the selection
    const selectPrediction = useCallback(
        async (prediction: GooglePlacePrediction, inputType: InputField) => {
            const place = await googlePlacesService.predictionToSuggestion(prediction)

            if (!place) return

            if (inputType === 'start') {
                setSelectedStart(place)
                setStartValue('') // Clear search query
                setIsUsingCurrentLocation(false)
                lastRouteSearchRef.current = null
            } else {
                setSelectedDestination(place)
                setDestinationValue('') // Clear search query
                animateMapToCoordinate(place.coordinate)
                lastRouteSearchRef.current = null
            }

            setActiveInput(null)
            setSuggestions([])
            Keyboard.dismiss()
        }, [animateMapToCoordinate])

    const selectQuickDestination = useCallback(
        (place: PlaceSuggestion) => {
            setSelectedDestination(place)
            setDestinationValue('')
            setActiveInput(null)
            setSuggestions([])
            lastRouteSearchRef.current = null
            animateMapToCoordinate(place.coordinate)
        }, [animateMapToCoordinate])

    const clearSuggestions = useCallback(() => {
        setSuggestions([])
        setActiveInput(null)
    }, [])

    // Blur input - dismiss keyboard and clear active state
    const blurInput = useCallback(() => {
        setActiveInput(null)
        setSuggestions([])
        Keyboard.dismiss()
    }, [])

    const useCurrentLocation = useCallback(() => {
        setSelectedStart(null)
        setStartValue('')
        setIsUsingCurrentLocation(true)
        setActiveInput(null)
        setSuggestions([])
        lastRouteSearchRef.current = null
        Keyboard.dismiss()
    }, [])

    // Clear start selection completely
    const clearStart = useCallback(() => {
        setSelectedStart(null)
        setStartValue('')
        setIsUsingCurrentLocation(false)
        setRoute(null)
        lastRouteSearchRef.current = null
    }, [])

    // Clear destination selection completely
    const clearDestination = useCallback(() => {
        setSelectedDestination(null)
        setDestinationValue('')
        setRoute(null)
        lastRouteSearchRef.current = null
    }, [])

    const clearRoute = useCallback(() => {
        setRoute(null)
        setSelectedStart(null)
        setSelectedDestination(null)
        setStartValue('')
        setDestinationValue('')
        setIsUsingCurrentLocation(false)
        lastRouteSearchRef.current = null
    }, [])

    // Used by the edit flow: pre-fills both places at once without
    // going through the suggestion-selection flow, then lets the existing
    // route-search effect pick it up automatically.
    const setInitialPlaces = useCallback((start: PlaceSuggestion, destination: PlaceSuggestion) => {
        setSelectedStart(start)
        setSelectedDestination(destination)
        setIsUsingCurrentLocation(false)
        lastRouteSearchRef.current = null
    }, [])

    // Handle start value change - only updates search query, doesn't affect selection
    const handleSetStartValue = useCallback((value: string) => {
        setStartValue(value)
        // If user starts typing again, clear the previous selection
        if (value && (selectedStart || isUsingCurrentLocation)) {
            setSelectedStart(null)
            setIsUsingCurrentLocation(false)
            setRoute(null)
            lastRouteSearchRef.current = null
        }
    }, [selectedStart, isUsingCurrentLocation])

    // Handle destination value change - only updates search query
    const handleSetDestinationValue = useCallback((value: string) => {
        setDestinationValue(value)
        // If user starts typing again, clear the previous selection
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