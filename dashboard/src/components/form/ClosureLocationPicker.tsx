import {
    Autocomplete,
    GoogleMap,
    Marker,
    Polygon,
    Polyline,
    useJsApiLoader,
} from '@react-google-maps/api'
import {useRef, useState} from 'react'

type LocationMode = 'point' | 'line' | 'polygon'

export type ClosureLocationValue = {
    geometryType: LocationMode
    latitude: number | null
    longitude: number | null
    address: string
    coordinates: {
        lat: number
        lng: number
    }[]
}

interface ClosureLocationPickerProps {
    value: ClosureLocationValue
    onChange: (value: ClosureLocationValue) => void
    errorMessage?: string
}

const defaultCenter = {
    lat: 48.2082,
    lng: 16.3738,
}

const mapContainerStyle = {
    width: '100%',
    height: '360px',
}

const libraries: 'places'[] = ['places']

const polygonCloseDistanceInMeters = 25

const getDistanceInMeters = (
    firstPoint: { lat: number; lng: number },
    secondPoint: { lat: number; lng: number },
) => {
    const earthRadiusInMeters = 6371000
    const firstLatitude = firstPoint.lat * Math.PI / 180
    const secondLatitude = secondPoint.lat * Math.PI / 180
    const latitudeDifference = (secondPoint.lat - firstPoint.lat) * Math.PI / 180
    const longitudeDifference = (secondPoint.lng - firstPoint.lng) * Math.PI / 180

    const haversine =
        Math.sin(latitudeDifference / 2) * Math.sin(latitudeDifference / 2) +
        Math.cos(firstLatitude) *
        Math.cos(secondLatitude) *
        Math.sin(longitudeDifference / 2) *
        Math.sin(longitudeDifference / 2)

    const angularDistance = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))

    return earthRadiusInMeters * angularDistance
}

const ClosureLocationPicker = ({value, onChange, errorMessage}: ClosureLocationPickerProps) => {
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)

    const [mapCenter, setMapCenter] = useState(defaultCenter)
    const [mapResetVersion, setMapResetVersion] = useState<number>(0)

    const {isLoaded, loadError} = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
        libraries,
    })

    const handleModeChange = (geometryType: LocationMode) => {
        onChange({
            ...value,
            geometryType,
            latitude: null,
            longitude: null,
            coordinates: [],
        })
    }

    const handleMapClick = (event: google.maps.MapMouseEvent) => {
        if (!event.latLng) {
            return
        }

        const clickedPoint = {
            lat: event.latLng.lat(),
            lng: event.latLng.lng(),
        }

        if (value.geometryType === 'point') {
            onChange({
                ...value,
                latitude: clickedPoint.lat,
                longitude: clickedPoint.lng,
                coordinates: [clickedPoint],
            })

            return
        }

        if (value.geometryType === 'polygon') {
            return
        }

        const firstPoint = value.coordinates[0]
        const shouldClosePolygon =
            value.geometryType === 'line' &&
            value.coordinates.length >= 3 &&
            firstPoint &&
            getDistanceInMeters(firstPoint, clickedPoint) <= polygonCloseDistanceInMeters

        if (shouldClosePolygon) {
            onChange({
                ...value,
                geometryType: 'polygon',
                latitude: firstPoint.lat,
                longitude: firstPoint.lng,
                coordinates: value.coordinates,
            })

            return
        }

        onChange({
            ...value,
            latitude: clickedPoint.lat,
            longitude: clickedPoint.lng,
            coordinates: [...value.coordinates, clickedPoint],
        })
    }

    const handlePlaceChanged = () => {
        const place = autocompleteRef.current?.getPlace()
        const location = place?.geometry?.location

        if (!location) {
            return
        }

        const selectedPoint = {
            lat: location.lat(),
            lng: location.lng(),
        }

        setMapCenter(selectedPoint)

        onChange({
            ...value,
            address: place.formatted_address ?? place.name ?? '',
            latitude: selectedPoint.lat,
            longitude: selectedPoint.lng,
            coordinates: [selectedPoint],
        })
    }

    const clearGeometry = () => {
        setMapResetVersion((currentVersion) => currentVersion + 1)

        onChange({
            ...value,
            geometryType: value.geometryType === 'polygon' ? 'line' : value.geometryType,
            latitude: null,
            longitude: null,
            coordinates: [],
        })
    }

    if (loadError) {
        return (
            <div className='rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700'>
                Google Maps konnte nicht geladen werden. Bitte API-Key und aktivierte APIs prüfen.
            </div>
        )
    }

    if (!isLoaded) {
        return (
            <div className='grid min-h-80 place-items-center rounded-[18px] border border-pavio-border bg-[#f5f2eb] p-6 text-pavio-muted'>
                Karte wird geladen...
            </div>
        )
    }

    return (
        <section className='grid gap-3'>
            <div>
                <h2 className='text-xl font-black text-pavio-text'>
                    1. Ort auf Karte markieren
                </h2>
                <p className='mt-1 text-sm text-pavio-muted'>
                    Zeichnen Sie einen Punkt, ein Straßenstück oder schließen Sie eine Linie zu einer Fläche.
                </p>
            </div>

            <div
                className={[
                    'overflow-hidden rounded-[18px] border bg-white',
                    errorMessage ? 'border-red-400' : 'border-pavio-border',
                ].join(' ')}
            >
                <div className='flex flex-col gap-3 border-b border-pavio-border bg-white p-3 md:flex-row md:items-center'>
                    <div className='flex gap-2'>
                        <button
                            className={[
                                'grid h-10 w-10 place-items-center rounded-xl border text-sm font-black transition',
                                value.geometryType === 'point'
                                    ? 'border-pavio-primary bg-pavio-primary text-white'
                                    : 'border-pavio-border bg-white text-pavio-text hover:bg-pavio-primary/10',
                            ].join(' ')}
                            type='button'
                            onClick={() => handleModeChange('point')}
                            title='Punkt markieren'
                        >
                            ⦿
                        </button>

                        <button
                            className={[
                                'grid h-10 w-10 place-items-center rounded-xl border text-sm font-black transition',
                                value.geometryType === 'line' || value.geometryType === 'polygon'
                                    ? 'border-pavio-primary bg-pavio-primary text-white'
                                    : 'border-pavio-border bg-white text-pavio-text hover:bg-pavio-primary/10',
                            ].join(' ')}
                            type='button'
                            onClick={() => handleModeChange('line')}
                            title='Abschnitt oder Fläche zeichnen'
                        >
                            ⟷
                        </button>
                    </div>

                    <Autocomplete
                        onLoad={(autocomplete) => {
                            autocompleteRef.current = autocomplete
                        }}
                        onPlaceChanged={handlePlaceChanged}
                    >
                        <input
                            className='min-w-0 flex-1 rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-sm text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                            placeholder='Adresse suchen...'
                            type='text'
                        />
                    </Autocomplete>

                    <button
                        className='rounded-xl border border-pavio-border bg-white px-4 py-3 text-sm font-bold text-[#5c5467] transition hover:bg-[#f7f5f0]'
                        type='button'
                        onClick={clearGeometry}
                    >
                        Zurücksetzen
                    </button>
                </div>

                <GoogleMap
                    key={`google-map-${mapResetVersion}`}
                    mapContainerStyle={mapContainerStyle}
                    center={mapCenter}
                    zoom={14}
                    onClick={handleMapClick}
                    options={{
                        mapTypeControl: false,
                        streetViewControl: false,
                        fullscreenControl: false,
                    }}
                >
                    {value.geometryType === 'point' && value.coordinates[0] && (
                        <Marker
                            position={value.coordinates[0]}
                            onUnmount={(marker) => marker.setMap(null)}
                        />
                    )}

                    {(value.geometryType === 'line' || value.geometryType === 'polygon') &&
                        value.coordinates.map((coordinate, index) => (
                            <Marker
                                key={`${coordinate.lat}-${coordinate.lng}-${index}`}
                                position={coordinate}
                                onUnmount={(marker) => marker.setMap(null)}
                            />
                        ))}

                    {value.geometryType === 'line' && value.coordinates.length > 1 && (
                        <Polyline
                            key={`polyline-${value.coordinates.length}`}
                            path={value.coordinates}
                            options={{
                                strokeColor: '#e23b4b',
                                strokeOpacity: 1,
                                strokeWeight: 5,
                            }}
                            onUnmount={(polyline) => polyline.setMap(null)}
                        />
                    )}

                    {value.geometryType === 'polygon' && value.coordinates.length > 2 && (
                        <Polygon
                            key={`polygon-${value.coordinates.length}`}
                            paths={value.coordinates}
                            options={{
                                strokeColor: '#e23b4b',
                                strokeOpacity: 1,
                                strokeWeight: 4,
                                fillColor: '#e23b4b',
                                fillOpacity: 0.18,
                            }}
                            onUnmount={(polygon) => polygon.setMap(null)}
                        />
                    )}
                </GoogleMap>
            </div>

            {errorMessage && (
                <p className='text-sm font-medium text-red-600'>
                    {errorMessage}
                </p>
            )}

            {value.coordinates.length > 0 && (
                <div className='rounded-xl bg-pavio-primary/5 px-4 py-3 text-sm text-pavio-muted'>
                    <strong className='text-pavio-text'>Auswahl:</strong>{' '}
                    {value.geometryType === 'point' && 'Punkt'}
                    {value.geometryType === 'line' && 'Straßenstück'}
                    {value.geometryType === 'polygon' && 'Fläche'}
                    {' '}mit {value.coordinates.length} Koordinate{value.coordinates.length === 1 ? '' : 'n'}

                    {value.geometryType === 'line' && value.coordinates.length >= 3 && (
                        <span className='block pt-1 text-xs'>
                            Tipp: Klicken Sie nahe an den ersten Punkt, um die Linie als Fläche zu schließen.
                        </span>
                    )}
                </div>
            )}
        </section>
    )
}

export default ClosureLocationPicker