import {useRef, useState, useMemo, useCallback} from 'react'
import {useJsApiLoader} from '@react-google-maps/api'
import type {Coordinate, GeometryMode} from '../types/mapTypes.ts'
import {
    DEFAULT_CENTER,
    GOOGLE_MAPS_LIBRARIES,
    POLYGON_CLOSE_DISTANCE_METERS,
} from '../types/mapTypes.ts'
import {calculateCenter, getDistanceInMeters} from '../utils/mapUtils.ts'

export type UseMapEditorOptions = {
    coordinates: Coordinate[]
    geometryMode: GeometryMode
    initialCenter?: Coordinate | null
    autoClosePolygon?: boolean
    onCoordinatesChange: (coordinates: Coordinate[], address?: string) => void
    onGeometryModeChange?: (mode: GeometryMode) => void
    onAddressChange?: (address: string) => void
}

const useMapEditor = ({
                          coordinates,
                          geometryMode,
                          initialCenter,
                          autoClosePolygon = false,
                          onCoordinatesChange,
                          onGeometryModeChange,
                          onAddressChange,
                      }: UseMapEditorOptions) => {

    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
    const searchInputRef = useRef<HTMLInputElement | null>(null)

    const [mapCenter, setMapCenter] = useState<Coordinate>(initialCenter ?? DEFAULT_CENTER)
    const [mapResetVersion, setMapResetVersion] = useState<number>(0)

    const {isLoaded, loadError} = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
        libraries: GOOGLE_MAPS_LIBRARIES,
    })

    const computedCenter = useMemo(() => {
        if (coordinates.length > 0) return calculateCenter(coordinates)

        return initialCenter ?? mapCenter
    }, [coordinates, initialCenter, mapCenter])

    const handleMapClick = useCallback((event: google.maps.MapMouseEvent) => {
        if (!event.latLng) return

        const clickedPoint: Coordinate = {
            lat: event.latLng.lat(),
            lng: event.latLng.lng(),
        }

        if (geometryMode === 'point') {
            onCoordinatesChange([clickedPoint])
            return
        }

        // Auto-close polygon wenn nahe am ersten Punkt
        if (autoClosePolygon && geometryMode === 'line' && coordinates.length >= 3) {
            const firstPoint = coordinates[0]

            if (getDistanceInMeters(firstPoint, clickedPoint) <= POLYGON_CLOSE_DISTANCE_METERS) {
                onGeometryModeChange?.('polygon')
                return
            }
        }

        onCoordinatesChange([...coordinates, clickedPoint])
    }, [coordinates, geometryMode, autoClosePolygon, onCoordinatesChange, onGeometryModeChange])

    const handlePlaceChanged = useCallback(() => {
        const place = autocompleteRef.current?.getPlace()

        if (!place?.geometry?.location) return

        const selectedPoint: Coordinate = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
        }

        const selectedAddress = place.formatted_address ?? place.name ?? ''

        // Wenn bereits Koordinaten existieren --> nur Adresse setzen, Koordinaten beibehalten
        if (coordinates.length > 0) {
            onCoordinatesChange(coordinates, selectedAddress)

            return
        }

        // Wenn noch keine Koordinaten --> Karte zentrieren und Punkt setzen
        setMapCenter(selectedPoint)
        setMapResetVersion((v) => v + 1)

        onCoordinatesChange([selectedPoint], selectedAddress)
    }, [coordinates, onCoordinatesChange])

    const handleAutocompleteLoad = useCallback((autocomplete: google.maps.places.Autocomplete) => {
        autocompleteRef.current = autocomplete
    }, [])

    const removeLastPoint = useCallback(() => {
        onCoordinatesChange(coordinates.slice(0, -1))
    }, [coordinates, onCoordinatesChange])

    const clearAllPoints = useCallback(() => {
        setMapResetVersion((v) => v + 1)

        if (searchInputRef.current) searchInputRef.current.value = ''

        onCoordinatesChange([])
        onAddressChange?.('')
    }, [onCoordinatesChange, onAddressChange])

    const changeGeometryMode = useCallback((mode: GeometryMode) => {
        if (searchInputRef.current) searchInputRef.current.value = ''

        onGeometryModeChange?.(mode)
        setMapResetVersion((v) => v + 1)
    }, [onGeometryModeChange])

    return {
        autocompleteRef,
        searchInputRef,
        isLoaded,
        loadError,
        computedCenter,
        mapResetVersion,
        handleMapClick,
        handlePlaceChanged,
        handleAutocompleteLoad,
        removeLastPoint,
        clearAllPoints,
        changeGeometryMode,
    }
}

export {
    useMapEditor
}