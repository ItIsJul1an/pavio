import {GoogleMap, Marker, Polygon, Polyline} from '@react-google-maps/api'
import type {Coordinate, GeometryMode, MapEditorConfig} from '../../../types/mapTypes'
import {DEFAULT_MAP_OPTIONS} from '../../../types/mapTypes'
import {fitMapToBounds} from '../../../utils/mapUtils'

interface MapRendererProps {
    config: MapEditorConfig
    coordinates: Coordinate[]
    geometryMode: GeometryMode
    center: Coordinate
    mapKey?: number
    title?: string
    readOnly?: boolean
    initialCenter?: Coordinate | null
    onMapClick?: (event: google.maps.MapMouseEvent) => void
}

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

    const mapContainerStyle = {
        width: '100%',
        height: config.mapHeight,
    }

    const handleMapLoad = (map: google.maps.Map) => {
        if (coordinates.length === 0 && initialCenter) {
            map.setCenter(initialCenter)
            map.setZoom(14)

            return
        }

        fitMapToBounds(map, coordinates)
    }

    const renderMarkers = () => {
        if (geometryMode === 'point' && coordinates.length > 0)
            return <Marker position={coordinates[0]} title={title}/>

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

    const renderGeometry = () => {
        if (coordinates.length === 0) return null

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