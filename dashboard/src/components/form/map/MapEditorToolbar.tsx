/**
 * @fileoverview Toolbar-Komponente für den MapEditor.
 *
 * Enthält Suchfeld, Modus-Buttons und Aktions-Buttons
 * zur Steuerung des Karten-Editors.
 *
 * @module components/form/map/MapEditorToolbar
 */

import type {RefObject} from 'react'
import {Autocomplete} from '@react-google-maps/api'
import {CircleDot, MapPin, Pentagon, Route, Trash2} from 'lucide-react'
import type {Coordinate, GeometryMode, MapEditorConfig} from '../../../types/mapTypes'

/**
 * Konfiguration für einen Geometriemodus-Button.
 */
type GeometryModeButton = {
    /** Zugehöriger Geometriemodus */
    mode: GeometryMode
    /** Lucide Icon-Komponente */
    icon: typeof CircleDot
    /** Tooltip-Text */
    title: string
}

/**
 * Vordefinierte Buttons für die Geometriemodi.
 */
const GEOMETRY_MODE_BUTTONS: GeometryModeButton[] = [
    {mode: 'point', icon: CircleDot, title: 'Punkt'},
    {mode: 'line', icon: Route, title: 'Straßenstück'},
    {mode: 'polygon', icon: Pentagon, title: 'Fläche'},
]

/**
 * Props für die MapEditorToolbar-Komponente.
 */
interface MapEditorToolbarProps {
    /** Editor-Konfiguration */
    config: MapEditorConfig
    /** Aktuell ausgewählter Geometriemodus */
    geometryMode: GeometryMode
    /** Aktuelle Koordinaten (für Button-Deaktivierung) */
    coordinates: Coordinate[]
    /** Ref zum Suchfeld-Input */
    searchInputRef: RefObject<HTMLInputElement | null>
    /** Vorausgefüllter Suchwert */
    defaultSearchValue?: string
    /** Fehler-Zustand für Styling */
    hasError?: boolean
    /** Callback wenn Autocomplete geladen wurde */
    onAutocompleteLoad: (autocomplete: google.maps.places.Autocomplete) => void
    /** Callback bei Ortsauswahl */
    onPlaceChanged: () => void
    /** Callback bei Moduswechsel */
    onModeChange: (mode: GeometryMode) => void
    /** Callback zum Entfernen des letzten Punktes */
    onRemoveLastPoint: () => void
    /** Callback zum Zurücksetzen aller Punkte */
    onClearAll: () => void
}

/**
 * Toolbar für den MapEditor mit Suche und Steuerungselementen.
 *
 * Features:
 * - Google Places Autocomplete-Suchfeld
 * - Buttons zum Wechseln des Geometriemodus
 * - Button zum Entfernen des letzten Punktes
 * - Button zum Zurücksetzen aller Koordinaten
 *
 * Alle Elemente können über die Config ein-/ausgeblendet werden.
 *
 * @param props - Komponenten-Props
 * @returns Die Toolbar-Komponente
 */
const MapEditorToolbar = ({
                              config,
                              geometryMode,
                              coordinates,
                              searchInputRef,
                              defaultSearchValue = '',
                              hasError = false,
                              onAutocompleteLoad,
                              onPlaceChanged,
                              onModeChange,
                              onRemoveLastPoint,
                              onClearAll,
                          }: MapEditorToolbarProps) => {

    /** Prüft ob Koordinaten vorhanden sind (für Button-Aktivierung) */
    const hasCoordinates = coordinates.length > 0

    return (
        <div className='grid gap-3 p-3 lg:flex lg:items-center lg:gap-2'>
            {/* Geometriemodus-Buttons */}
            {
                config.showModeButtons && (
                    <div className='flex shrink-0 items-center gap-2'>
                        {
                            GEOMETRY_MODE_BUTTONS.map((button) => {
                                // Nur verfügbare Modi anzeigen
                                if (!config.availableModes.includes(button.mode)) return null

                                const Icon = button.icon
                                const isActive = geometryMode === button.mode

                                return (
                                    <button key={button.mode}
                                            type='button'
                                            title={button.title}
                                            className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border text-sm font-black transition ${
                                                isActive
                                                    ? 'border-pavio-primary bg-pavio-primary text-white'
                                                    : 'border-pavio-border bg-white text-pavio-text hover:bg-pavio-primary/10'
                                            }`}
                                            onClick={() => onModeChange(button.mode)}>

                                        <Icon size={18} strokeWidth={2.5}/>
                                    </button>
                                )
                            })
                        }
                    </div>
                )
            }

            {/* Adress-Suchfeld mit Google Places Autocomplete */}
            {
                config.showSearch && (
                    <div className='min-w-0 lg:flex-1'>
                        <Autocomplete onLoad={onAutocompleteLoad}
                                      onPlaceChanged={onPlaceChanged}>
                            <input ref={searchInputRef}
                                   type='text'
                                   placeholder={config.searchPlaceholder}
                                   defaultValue={defaultSearchValue}
                                   className={`h-12 w-full rounded-xl border bg-[#fbfafc] px-4 text-sm text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10 ${
                                       hasError ? 'border-red-400' : 'border-pavio-border'
                                   }`}/>
                        </Autocomplete>
                    </div>
                )
            }

            {/* Aktions-Buttons */}
            <div className='grid grid-cols-2 gap-2 lg:flex lg:shrink-0 lg:items-center'>
                {/* Letzten Punkt entfernen */}
                {
                    config.showRemoveLastButton && (
                        <button type='button'
                                disabled={!hasCoordinates}
                                onClick={onRemoveLastPoint}
                                className='inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-pavio-border bg-white px-3 text-center text-sm font-bold leading-tight text-[#5d5669] transition hover:bg-[#fbfafc] disabled:cursor-not-allowed disabled:opacity-50 lg:px-4'>
                            <MapPin size={16}/>
                            Letzten Punkt entfernen
                        </button>
                    )
                }

                {/* Alle Punkte zurücksetzen */}
                {
                    config.showClearButton && (
                        <button type='button'
                                disabled={!hasCoordinates}
                                onClick={onClearAll}
                                className='inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 lg:px-4'>
                            <Trash2 size={16}/>
                            Zurücksetzen
                        </button>
                    )
                }
            </div>
        </div>
    )
}

export {
    MapEditorToolbar
}