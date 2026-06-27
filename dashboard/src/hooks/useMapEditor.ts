/**
 * @fileoverview Custom Hook für die MapEditor-Logik.
 *
 * Kapselt die gesamte Zustandsverwaltung und Interaktionslogik
 * für den interaktiven Karten-Editor.
 *
 * @module hooks/useMapEditor
 */

import {useRef, useState, useMemo, useCallback} from 'react'
import {useJsApiLoader} from '@react-google-maps/api'
import type {Coordinate, GeometryMode} from '../types/mapTypes.ts'
import {
    DEFAULT_CENTER,
    GOOGLE_MAPS_LIBRARIES,
    POLYGON_CLOSE_DISTANCE_METERS,
} from '../types/mapTypes.ts'
import {calculateCenter, getDistanceInMeters} from '../utils/mapUtils.ts'

/**
 * Konfigurationsoptionen für den useMapEditor Hook.
 */
export type UseMapEditorOptions = {
    /** Aktuelle Koordinaten der Geometrie */
    coordinates: Coordinate[]
    /** Aktueller Geometriemodus (point/line/polygon) */
    geometryMode: GeometryMode
    /** Initiales Kartenzentrum (optional) */
    initialCenter?: Coordinate | null
    /** Automatisches Schließen von Polygonen aktivieren */
    autoClosePolygon?: boolean
    /** Callback bei Koordinatenänderung */
    onCoordinatesChange: (coordinates: Coordinate[], address?: string) => void
    /** Callback bei Geometriemodus-Änderung */
    onGeometryModeChange?: (mode: GeometryMode) => void
}

/**
 * Custom Hook für die Verwaltung des MapEditor-Zustands.
 *
 * Stellt folgende Funktionalitäten bereit:
 * - Google Maps API Laden
 * - Klick-Handling auf der Karte
 * - Google Places Autocomplete Integration
 * - Koordinaten-Management (hinzufügen, entfernen, leeren)
 * - Automatisches Polygon-Schließen
 *
 * @param options - Hook-Konfiguration
 * @returns Objekt mit Refs, State und Handler-Funktionen
 *
 * @example
 * const {
 *   isLoaded,
 *   handleMapClick,
 *   removeLastPoint,
 *   clearAllPoints
 * } = useMapEditor({
 *   coordinates,
 *   geometryMode: 'line',
 *   onCoordinatesChange: setCoordinates
 * })
 */
const useMapEditor = ({
                          coordinates,
                          geometryMode,
                          initialCenter,
                          autoClosePolygon = false,
                          onCoordinatesChange,
                          onGeometryModeChange,
                      }: UseMapEditorOptions) => {

    /** Ref für Google Places Autocomplete-Instanz */
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
    /** Ref für das Suchfeld-Input-Element */
    const searchInputRef = useRef<HTMLInputElement | null>(null)

    /** Aktuelles Kartenzentrum */
    const [mapCenter, setMapCenter] = useState<Coordinate>(initialCenter ?? DEFAULT_CENTER)
    /** Versions-Counter zum Erzwingen von Karten-Resets */
    const [mapResetVersion, setMapResetVersion] = useState<number>(0)

    /** Google Maps API Ladestatus */
    const {isLoaded, loadError} = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
        libraries: GOOGLE_MAPS_LIBRARIES,
    })

    /**
     * Berechnetes Kartenzentrum basierend auf Koordinaten.
     * Priorisiert: vorhandene Koordinaten > initialCenter > mapCenter
     */
    const computedCenter = useMemo(() => {
        if (coordinates.length > 0) return calculateCenter(coordinates)

        return initialCenter ?? mapCenter
    }, [coordinates, initialCenter, mapCenter])

    /**
     * Handler für Klicks auf die Karte.
     * Fügt neue Koordinaten hinzu oder schließt Polygone automatisch.
     */
    const handleMapClick = useCallback((event: google.maps.MapMouseEvent) => {
        if (!event.latLng) return

        const clickedPoint: Coordinate = {
            lat: event.latLng.lat(),
            lng: event.latLng.lng(),
        }

        // Im Punkt-Modus wird nur ein Punkt gesetzt
        if (geometryMode === 'point') {
            onCoordinatesChange([clickedPoint])
            return
        }

        // Auto-Close: Wenn nahe am ersten Punkt, zu Polygon konvertieren
        if (autoClosePolygon && geometryMode === 'line' && coordinates.length >= 3) {
            const firstPoint = coordinates[0]

            if (getDistanceInMeters(firstPoint, clickedPoint) <= POLYGON_CLOSE_DISTANCE_METERS) {
                onGeometryModeChange?.('polygon')
                return
            }
        }

        // Punkt zur Koordinatenliste hinzufügen
        onCoordinatesChange([...coordinates, clickedPoint])
    }, [coordinates, geometryMode, autoClosePolygon, onCoordinatesChange, onGeometryModeChange])

    /**
     * Handler für Auswahl eines Places Autocomplete-Ergebnisses.
     * Setzt Kartenzentrum und Koordinaten auf den ausgewählten Ort.
     */
    const handlePlaceChanged = useCallback(() => {
        const place = autocompleteRef.current?.getPlace()

        if (!place?.geometry?.location) return

        const selectedPoint: Coordinate = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
        }

        const selectedAddress = place.formatted_address ?? place.name ?? ''

        setMapCenter(selectedPoint)
        setMapResetVersion((v) => v + 1)

        onCoordinatesChange([selectedPoint], selectedAddress)
    }, [onCoordinatesChange])

    /**
     * Callback wenn Autocomplete initialisiert wird.
     * Speichert die Instanz in der Ref.
     */
    const handleAutocompleteLoad = useCallback((autocomplete: google.maps.places.Autocomplete) => {
        autocompleteRef.current = autocomplete
    }, [])

    /**
     * Entfernt den zuletzt hinzugefügten Punkt.
     */
    const removeLastPoint = useCallback(() => {
        onCoordinatesChange(coordinates.slice(0, -1))
    }, [coordinates, onCoordinatesChange])

    /**
     * Löscht alle Koordinaten und setzt das Suchfeld zurück.
     */
    const clearAllPoints = useCallback(() => {
        setMapResetVersion((v) => v + 1)

        if (searchInputRef.current) searchInputRef.current.value = ''

        onCoordinatesChange([], '')
    }, [onCoordinatesChange])

    /**
     * Wechselt den Geometriemodus (point/line/polygon).
     */
    const changeGeometryMode = useCallback((mode: GeometryMode) => {
        onGeometryModeChange?.(mode)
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