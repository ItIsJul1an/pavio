export type Coordinate = {
    lat: number
    lng: number
}

export type GeometryMode = 'point' | 'line' | 'polygon'

export type MapEditorConfig = {
    availableModes: GeometryMode[]
    strokeColor: string
    fillColor: string
    markerColor: string
    showSearch: boolean
    showModeButtons: boolean
    showRemoveLastButton: boolean
    showClearButton: boolean
    searchPlaceholder: string
    mapHeight: string
}

export const DEFAULT_CENTER: Coordinate = {
    lat: 48.2082,
    lng: 16.3738,
}

export const DEFAULT_MAP_OPTIONS: google.maps.MapOptions = {
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: true,
    clickableIcons: false,
}

export const POLYGON_CLOSE_DISTANCE_METERS = 50

export const GOOGLE_MAPS_LIBRARIES: 'places'[] = ['places']