import {useState, useEffect, useCallback, RefObject} from 'react'
import {Keyboard} from 'react-native'
import type {LatLng} from 'react-native-maps'
import type MapView from 'react-native-maps'
import {GooglePlacePrediction, InputField, PlaceSuggestion} from '../shared/types/placesSearch'
import {DEFAULT_START_LOCATION} from '../shared/constants/mapConstants'
import useDebounce from './useDebounce'
import {googlePlacesService} from '../lib/googlePlacesService'

interface UsePlacesSearchOptions {
    debounceDelay?: number
    mapRef?: RefObject<MapView | null>
}

interface UsePlacesSearchReturn {
    // Input states
    startValue: string
    destinationValue: string
    setStartValue: (value: string) => void
    setDestinationValue: (value: string) => void

    // Active input management
    activeInput: InputField | null
    setActiveInput: (input: InputField | null) => void

    // Suggestions
    suggestions: GooglePlacePrediction[]
    isLoading: boolean

    // Selected destination
    selectedDestination: PlaceSuggestion | null

    // Actions
    selectPrediction: (prediction: GooglePlacePrediction, inputType: InputField) => Promise<void>
    selectQuickDestination: (place: PlaceSuggestion) => void
    clearSuggestions: () => void
    resetToCurrentLocation: () => void
}

const usePlacesSearch = (
    options: UsePlacesSearchOptions = {}
): UsePlacesSearchReturn => {

    const {debounceDelay = 300, mapRef} = options

    // Input states
    const [startValue, setStartValue] = useState(DEFAULT_START_LOCATION)
    const [destinationValue, setDestinationValue] = useState('')
    const [activeInput, setActiveInput] = useState<InputField | null>(null)

    // Suggestions state
    const [suggestions, setSuggestions] = useState<GooglePlacePrediction[]>([])
    const [isLoading, setIsLoading] = useState(false)

    // Selected destination
    const [selectedDestination, setSelectedDestination] = useState<PlaceSuggestion | null>(null)

    // Debounced values
    const debouncedStart = useDebounce(startValue, debounceDelay)
    const debouncedDestination = useDebounce(destinationValue, debounceDelay)

    // Fetch suggestions based on active input
    useEffect(() => {
        const fetchSuggestions = async () => {
            let query = ''

            if (activeInput === 'start' && debouncedStart !== DEFAULT_START_LOCATION) {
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

    const selectPrediction = useCallback(
        async (prediction: GooglePlacePrediction, inputType: InputField) => {
            const mainText = prediction.structured_formatting.main_text

            if (inputType === 'start') {
                setStartValue(mainText)
            } else {
                setDestinationValue(mainText)

                const place = await googlePlacesService.predictionToSuggestion(prediction)
                if (place) {
                    setSelectedDestination(place)
                    animateMapToCoordinate(place.coordinate)
                }
            }

            setActiveInput(null)
            setSuggestions([])
            Keyboard.dismiss()
        }, [animateMapToCoordinate])

    const selectQuickDestination = useCallback(
        (place: PlaceSuggestion) => {
            setSelectedDestination(place)
            setDestinationValue(place.label)
            setActiveInput(null)
            setSuggestions([])
            animateMapToCoordinate(place.coordinate)
        }, [animateMapToCoordinate])

    const clearSuggestions = useCallback(() => {
        setSuggestions([])
        setActiveInput(null)
    }, [])

    const resetToCurrentLocation = useCallback(() => {
        setStartValue(DEFAULT_START_LOCATION)
    }, [])

    return {
        startValue,
        destinationValue,
        setStartValue,
        setDestinationValue,
        activeInput,
        setActiveInput,
        suggestions,
        isLoading,
        selectedDestination,
        selectPrediction,
        selectQuickDestination,
        clearSuggestions,
        resetToCurrentLocation,
    }
}

export default usePlacesSearch