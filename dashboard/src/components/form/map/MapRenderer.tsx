/**
 * @fileoverview Google Maps Renderer für Geometrien.
 *
 * Rendert eine Google Map mit Markern, Linien oder Polygonen
 * basierend auf den übergebenen Koordinaten und dem Geometriemodus.
 *
 * @module components/form/map/MapRenderer
 */

import {GoogleMap, Marker, Polygon, Polyline} from '@react-google-maps/api'
import type {Coordinate, GeometryMode, MapEditorConfig} from '../../../types/mapTypes'
import {DEFAULT_MAP_OPTIONS} from '../../../types/mapTypes'
import {fitMapToBounds} from '../../../utils/mapUtils'

/**
 * Props für die MapRenderer-Komponente.
 */
interface MapRendererProps {
    /** Editor-Konfiguration mit Farben und Größen */
    config: MapEditorConfig
    /** Anzuzeigende Koordinaten */
    coordinates: Coordinate[]
    /** Aktueller Geometriemodus */
    geometryMode: GeometryMode
    /** Kartenzentrum */
    center: Coordinate
    /** Key zum Erzwingen eines Re-Renders */
    mapKey?: number
    /** Titel für Marker-Tooltips */
    title?: string
    /** Nur-Lese-Modus (deaktiviert Klick-Events) */
    readOnly?: boolean
    /** Fallback-Zentrum wenn keine Koordinaten vorhanden */
    initialCenter?: Coordinate | null
    /** Click-Handler für die Karte */
    onMapClick?: (event: google.maps.MapMouseEvent) => void
}

/**
 * Rendert eine Google Map mit der konfigurierten Geometrie.
 *
 * Darstellungslogik:
 * - `point`: Einzelner Standard-Marker
 * - `line`: Polyline + nummerierte Marker
 * - `polygon`: Gefülltes Polygon + nummerierte Marker
 *
 * @param props - Komponenten-Props
 * @returns Die gerenderte Google Map
 */
const MapRenderer = ({
                         config,
                         coordinates,
                         geometryMode,
                         center,
                         mapKey,
                         title = 'Marker',
                         readOnly = false,
                         initialCenter,
                         onMapClick,
                     }: MapRendererProps) => {

    /** Inline-Styles für den Map-Container */
    const mapContainerStyle = {
        width: '100%',
        height: config.mapHeight,
    }

    /**
     * Callback wenn die Karte geladen wurde.
     * Passt den Viewport an die Koordinaten an.
     */
    const handleMapLoad = (map: google.maps.Map) => {
        // Bei leeren Koordinaten auf initialCenter zentrieren
        if (coordinates.length === 0 && initialCenter) {
            map.setCenter(initialCenter)
            map.setZoom(14)

            return
        }

        // Viewport an alle Koordinaten anpassen
        fitMapToBounds(map, coordinates)
    }

    /**
     * Rendert Marker für alle Koordinaten.
     * Im Punkt-Modus: einfacher Marker
     * Sonst: nummerierte Marker mit Custom-Icon
     */
    const renderMarkers = () => {
        // Punkt-Modus: einfacher Standard-Marker
        if (geometryMode === 'point' && coordinates.length > 0)
            return <Marker position={coordinates[0]} title={title}/>

        // Linien/Polygon-Modus: nummerierte Custom-Marker
        return coordinates.map((coordinate, index) => (
            <Marker key={`${coordinate.lat}-${coordinate.lng}-${index}`}
                    position={coordinate}
                    label={{
                        text: `${index + 1}`,
                        color: '#fff',
                        fontWeight: 'bold',
                    }}
                    icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 12,
                        fillColor: config.markerColor,
                        fillOpacity: 1,
                        strokeColor: '#fff',
                        strokeWeight: 2,
                    }}
                    title={`${title} · Punkt ${index + 1}`}/>
        ))
    }

    /**
     * Rendert die Geometrie (Linie oder Polygon).
     */
    const renderGeometry = () => {
        if (coordinates.length === 0) return null

        // Linien-Modus: Polyline
        if (geometryMode === 'line') {
            return (
                <Polyline key={`line-${coordinates.length}`}
                          path={coordinates}
                          options={{
                              strokeColor: config.strokeColor,
                              strokeOpacity: 1,
                              strokeWeight: 5,
                          }}/>
            )
        }

        // Polygon-Modus: gefülltes Polygon
        if (geometryMode === 'polygon') {
            return (
                <Polygon key={`polygon-${coordinates.length}`}
                         path={coordinates}
                         options={{
                             strokeColor: config.strokeColor,
                             strokeOpacity: 1,
                             strokeWeight: 4,
                             fillColor: config.fillColor,
                             fillOpacity: 0.18,
                         }}/>
            )
        }

        return null
    }

    return (
        <GoogleMap key={mapKey}
                   mapContainerStyle={mapContainerStyle}
                   center={center}
                   zoom={coordinates.length > 0 ? 15 : 12}
                   options={DEFAULT_MAP_OPTIONS}
                   onClick={readOnly ? undefined : onMapClick}
                   onLoad={handleMapLoad}>

            {renderGeometry()}
            {renderMarkers()}
        </GoogleMap>
    )
}

export {
    MapRenderer
}