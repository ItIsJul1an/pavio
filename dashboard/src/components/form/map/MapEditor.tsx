/**
 * @fileoverview Interaktiver Karten-Editor für Geometrien.
 *
 * Kombiniert die Toolbar und den Map-Renderer zu einem
 * vollständigen Editor für Punkte, Linien und Polygone.
 *
 * @module components/form/map/MapEditor
 */

import type {Coordinate, GeometryMode, MapEditorConfig} from '../../../types/mapTypes'
import {DEFAULT_CENTER} from '../../../types/mapTypes'
import {useMapEditor} from '../../../hooks/useMapEditor'
import {MapEditorToolbar} from './MapEditorToolbar'
import {MapRenderer} from './MapRenderer'

/**
 * Props für die MapEditor-Komponente.
 */
export interface MapEditorProps {
    /** Aktuelle Koordinaten der gezeichneten Geometrie */
    coordinates: Coordinate[]
    /** Aktueller Geometriemodus */
    geometryMode: GeometryMode
    /** Callback bei Koordinatenänderung, optional mit Adresse */
    onChange: (coordinates: Coordinate[], address?: string) => void
    /** Callback bei Geometriemodus-Wechsel */
    onGeometryModeChange?: (mode: GeometryMode) => void
    /** Partielle Konfiguration (wird mit Defaults gemerged) */
    config?: Partial<MapEditorConfig>
    /** Initiales Kartenzentrum */
    initialCenter?: Coordinate | null
    /** Vorausgefüllter Wert für das Suchfeld */
    defaultSearchValue?: string
    /** Titel für Marker-Tooltips */
    title?: string
    /** Nur-Lese-Modus (keine Bearbeitung möglich) */
    readOnly?: boolean
    /** Zeigt Fehler-Styling an */
    hasError?: boolean
    /** Aktiviert automatisches Schließen von Linien zu Polygonen */
    autoClosePolygon?: boolean
}

/**
 * Standard-Konfiguration für den MapEditor.
 */
const DEFAULT_CONFIG: MapEditorConfig = {
    availableModes: ['point', 'line', 'polygon'],
    strokeColor: '#e23b4b',
    fillColor: '#e23b4b',
    markerColor: '#e23b4b',
    showSearch: true,
    showModeButtons: true,
    showRemoveLastButton: true,
    showClearButton: true,
    searchPlaceholder: 'Adresse oder Standort suchen...',
    mapHeight: '420px',
}

/**
 * Vollständiger Karten-Editor mit Toolbar und Karte.
 *
 * Features:
 * - Adresssuche via Google Places Autocomplete
 * - Wechsel zwischen Punkt-, Linien- und Polygon-Modus
 * - Klick auf Karte zum Hinzufügen von Punkten
 * - Punkte entfernen oder komplett zurücksetzen
 * - Nur-Lese-Modus für Detailansichten
 * - Automatisches Polygon-Schließen bei Klick nahe Startpunkt
 *
 * @param props - Komponenten-Props
 * @returns Der vollständige MapEditor
 *
 * @example
 * <MapEditor
 *   coordinates={coordinates}
 *   geometryMode="line"
 *   onChange={(coords, addr) => setLocation({ coordinates: coords, address: addr })}
 *   config={{ markerColor: '#10b981' }}
 * />
 */
const MapEditor = ({
                       coordinates,
                       geometryMode,
                       onChange,
                       onGeometryModeChange,
                       config: configOverrides,
                       initialCenter,
                       defaultSearchValue = '',
                       title = 'Marker',
                       readOnly = false,
                       hasError = false,
                       autoClosePolygon = false,
                   }: MapEditorProps) => {

    // Konfiguration mit Defaults zusammenführen
    const config: MapEditorConfig = {...DEFAULT_CONFIG, ...configOverrides}

    // Hook für die gesamte Editor-Logik
    const {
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
    } = useMapEditor({
        coordinates,
        geometryMode,
        initialCenter,
        autoClosePolygon,
        onCoordinatesChange: onChange,
        onGeometryModeChange,
    })

    // Fehler beim Laden der Google Maps API
    if (loadError) {
        return (
            <div
                className='grid min-h-72 place-items-center rounded-2xl border border-pavio-border bg-[#fbfafc] p-6 text-center'>
                <p className='text-sm font-semibold text-red-600'>
                    Die Karte konnte nicht geladen werden.
                </p>
            </div>
        )
    }

    // Ladeindikator während API lädt
    if (!isLoaded) {
        return (
            <div
                className='grid min-h-72 place-items-center rounded-2xl border border-pavio-border bg-[#fbfafc] p-6 text-center'>
                <p className='text-sm font-semibold text-pavio-muted'>
                    Karte wird geladen...
                </p>
            </div>
        )
    }

    return (
        <div className={`overflow-hidden rounded-[18px] border bg-white ${
            hasError ? 'border-red-400' : 'border-pavio-border'
        }`}>

            {/* Toolbar nur im Bearbeitungsmodus anzeigen */}
            {
                !readOnly && (
                    <MapEditorToolbar config={config}
                                      geometryMode={geometryMode}
                                      coordinates={coordinates}
                                      searchInputRef={searchInputRef}
                                      defaultSearchValue={defaultSearchValue}
                                      hasError={hasError}
                                      onAutocompleteLoad={handleAutocompleteLoad}
                                      onPlaceChanged={handlePlaceChanged}
                                      onModeChange={changeGeometryMode}
                                      onRemoveLastPoint={removeLastPoint}
                                      onClearAll={clearAllPoints}/>
                )
            }

            {/* Die eigentliche Google Map mit Markern und Geometrien */}
            <MapRenderer config={config}
                         coordinates={coordinates}
                         geometryMode={geometryMode}
                         center={computedCenter}
                         mapKey={readOnly ? undefined : mapResetVersion}
                         title={title}
                         readOnly={readOnly}
                         initialCenter={initialCenter ?? DEFAULT_CENTER}
                         onMapClick={handleMapClick}/>
        </div>
    )
}

export {
    MapEditor
}