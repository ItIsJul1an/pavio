import type {Coordinate, GeometryMode, MapEditorConfig} from '../../../types/mapTypes'
import {DEFAULT_CENTER} from '../../../types/mapTypes'
import {useMapEditor} from '../../../hooks/useMapEditor'
import {MapEditorToolbar} from './MapEditorToolbar'
import {MapRenderer} from './MapRenderer'

export interface MapEditorProps {
    coordinates: Coordinate[]
    geometryMode: GeometryMode
    onChange: (coordinates: Coordinate[], address?: string) => void
    onGeometryModeChange?: (mode: GeometryMode) => void
    onAddressChange?: (address: string) => void
    config?: Partial<MapEditorConfig>
    initialCenter?: Coordinate | null
    defaultSearchValue?: string
    title?: string
    readOnly?: boolean
    hasError?: boolean
    autoClosePolygon?: boolean
}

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
    mapHeight: '380px',
}

const MapEditor = ({
                       coordinates,
                       geometryMode,
                       onChange,
                       onGeometryModeChange,
                       onAddressChange,
                       config: configOverrides,
                       initialCenter,
                       defaultSearchValue = '',
                       title = 'Marker',
                       readOnly = false,
                       hasError = false,
                       autoClosePolygon = false,
                   }: MapEditorProps) => {

    const config: MapEditorConfig = {...DEFAULT_CONFIG, ...configOverrides}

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
        onAddressChange,
    })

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