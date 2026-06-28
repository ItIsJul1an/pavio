/**
 * @fileoverview Typdefinitionen und Konstanten für die Kartenkomponenten.
 *
 * Enthält alle TypeScript-Typen für Koordinaten, Geometriemodi und
 * Konfigurationsoptionen des MapEditors sowie globale Standardwerte.
 *
 * @module types/mapTypes
 */

/**
 * Repräsentiert eine geografische Koordinate mit Breiten- und Längengrad.
 */
export type Coordinate = {
    /** Breitengrad (Latitude) */
    lat: number
    /** Längengrad (Longitude) */
    lng: number
}

/**
 * Verfügbare Geometriemodi für die Kartenbearbeitung.
 *
 * - `point`: Einzelner Punkt (z.B.: für punktuelle Sperren)
 * - `line`: Linienzug (z.B.: für Straßenabschnitte)
 * - `polygon`: Geschlossene Fläche (z.B.: für Sperrgebiete)
 */
export type GeometryMode = 'point' | 'line' | 'polygon'

/**
 * Konfigurationsoptionen für den MapEditor.
 *
 * Ermöglicht die Anpassung von Farben, verfügbaren Modi
 * und UI-Elementen der Kartenkomponente.
 */
export type MapEditorConfig = {
    /** Verfügbare Geometriemodi für den Benutzer */
    availableModes: GeometryMode[]
    /** Linienfarbe für Polylines und Polygon-Ränder (Hex-Farbcode) */
    strokeColor: string
    /** Füllfarbe für Polygone (Hex-Farbcode) */
    fillColor: string
    /** Farbe der Kartenmarker (Hex-Farbcode) */
    markerColor: string
    /** Zeigt das Suchfeld für Adresseingabe an */
    showSearch: boolean
    /** Zeigt Buttons zur Auswahl des Geometriemodus an */
    showModeButtons: boolean
    /** Zeigt Button zum Entfernen des letzten Punktes an */
    showRemoveLastButton: boolean
    /** Zeigt Button zum Zurücksetzen aller Punkte an */
    showClearButton: boolean
    /** Platzhaltertext für das Suchfeld */
    searchPlaceholder: string
    /** Höhe des Karten-Containers (CSS-Wert) */
    mapHeight: string
}

/**
 * Standard-Kartenzentrum (Wien, Österreich).
 * Wird verwendet, wenn keine initialen Koordinaten vorhanden sind.
 */
export const DEFAULT_CENTER: Coordinate = {
    lat: 48.2082,
    lng: 16.3738,
}

/**
 * Standard-Kartenoptionen für Google Maps.
 * Deaktiviert unnötige UI-Elemente für eine aufgeräumte Darstellung.
 */
export const DEFAULT_MAP_OPTIONS: google.maps.MapOptions = {
    /** Deaktiviert Street View Pegman */
    streetViewControl: false,
    /** Deaktiviert Kartentyp-Auswahl (Satellit, Terrain, etc.) */
    mapTypeControl: false,
    /** Aktiviert Vollbild-Button */
    fullscreenControl: true,
    /** Deaktiviert Klick auf POI-Icons */
    clickableIcons: false,
}

/**
 * Distanz in Metern, ab der ein Polygon automatisch geschlossen wird.
 * Wenn der Benutzer nahe genug am ersten Punkt klickt, wird die Linie
 * automatisch zu einem Polygon konvertiert.
 */
export const POLYGON_CLOSE_DISTANCE_METERS = 50

/**
 * Erforderliche Google Maps JavaScript API Libraries.
 */
export const GOOGLE_MAPS_LIBRARIES: 'places'[] = ['places']