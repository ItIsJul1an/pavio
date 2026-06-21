import {
    Autocomplete,
    GoogleMap,
    Marker,
    Polygon,
    Polyline,
    useJsApiLoader,
} from '@react-google-maps/api'
import {useMemo, useRef, useState} from 'react'
import {CircleDot, Pentagon, Route} from 'lucide-react'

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

interface ClosureLocationMapProps {
    value: ClosureLocationValue
    mode?: 'read' | 'write'
    onChange?: (value: ClosureLocationValue) => void
    errorMessage?: string
    title?: string
}

const defaultCenter = {
    lat: 48.2082,
    lng: 16.3738,
}

const mapContainerStyle = {
    width: '100%',
    height: '380px',
}

const libraries: 'places'[] = ['places']

const polygonCloseDistanceInMeters = 50

const GEOMETRY_MODE_BUTTONS = [
    {
        geometryType: 'point',
        icon: CircleDot,
        title: 'Punkt',
        isActive: (currentGeometryType: LocationMode) => currentGeometryType === 'point',
    },
    {
        geometryType: 'line',
        icon: Route,
        title: 'Straßenstück',
        isActive: (currentGeometryType: LocationMode) => currentGeometryType === 'line',
    },
    {
        geometryType: 'polygon',
        icon: Pentagon,
        title: 'Fläche',
        isActive: (currentGeometryType: LocationMode) => currentGeometryType === 'polygon',
    }
] as const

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

const ClosureLocationMap = ({
                                value,
                                mode = 'write',
                                onChange,
                                errorMessage,
                                title = 'Sperre',
                            }: ClosureLocationMapProps) => {

    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
    const searchInputRef = useRef<HTMLInputElement | null>(null)

    const [mapCenter, setMapCenter] = useState(defaultCenter)
    const [mapResetVersion, setMapResetVersion] = useState<number>(0)

    const isWriteMode = mode === 'write'

    const {isLoaded, loadError} = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
        libraries,
    })

    const normalizedCoordinates = useMemo(() => {
        if (value.coordinates.length > 0) {
            return value.coordinates
        }

        if (typeof value.latitude === 'number' && typeof value.longitude === 'number') {
            return [
                {
                    lat: value.latitude,
                    lng: value.longitude,
                },
            ]
        }

        return []
    }, [value.coordinates, value.latitude, value.longitude])

    const previewCenter = useMemo(() => {
        if (normalizedCoordinates.length === 0) {
            return mapCenter
        }

        const total = normalizedCoordinates.reduce(
            (currentTotal, coordinate) => ({
                lat: currentTotal.lat + coordinate.lat,
                lng: currentTotal.lng + coordinate.lng,
            }),
            {
                lat: 0,
                lng: 0,
            },
        )

        return {
            lat: total.lat / normalizedCoordinates.length,
            lng: total.lng / normalizedCoordinates.length,
        }
    }, [mapCenter, normalizedCoordinates])

    const updateValue = (nextValue: ClosureLocationValue) => {
        if (!isWriteMode || !onChange) {
            return
        }

        onChange(nextValue)
    }

    const handleModeChange = (geometryType: LocationMode) => {
        updateValue({
            ...value,
            geometryType,
            latitude: null,
            longitude: null,
            coordinates: [],
        })
    }

    const handleMapClick = (event: google.maps.MapMouseEvent) => {
        if (!isWriteMode || !event.latLng) {
            return
        }

        const clickedPoint = {
            lat: event.latLng.lat(),
            lng: event.latLng.lng(),
        }

        if (value.geometryType === 'point') {
            updateValue({
                ...value,
                latitude: clickedPoint.lat,
                longitude: clickedPoint.lng,
                coordinates: [clickedPoint],
            })

            return
        }

        if (value.geometryType === 'polygon') {
            updateValue({
                ...value,
                latitude: clickedPoint.lat,
                longitude: clickedPoint.lng,
                coordinates: [...value.coordinates, clickedPoint],
            })

            return
        }

        const firstPoint = value.coordinates[0]
        const shouldClosePolygon =
            value.geometryType === 'line' &&
            value.coordinates.length >= 3 &&
            firstPoint &&
            getDistanceInMeters(firstPoint, clickedPoint) <= polygonCloseDistanceInMeters

        if (shouldClosePolygon) {
            updateValue({
                ...value,
                geometryType: 'polygon',
                latitude: firstPoint.lat,
                longitude: firstPoint.lng,
                coordinates: value.coordinates,
            })

            return
        }

        updateValue({
            ...value,
            latitude: clickedPoint.lat,
            longitude: clickedPoint.lng,
            coordinates: [...value.coordinates, clickedPoint],
        })
    }

    const handlePlaceChanged = () => {
        if (!isWriteMode) {
            return
        }

        const place = autocompleteRef.current?.getPlace()

        if (!place?.geometry?.location) {
            return
        }

        const selectedPoint = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
        }

        setMapCenter(selectedPoint)
        setMapResetVersion((currentVersion) => currentVersion + 1)

        const selectedAddress = place.formatted_address ?? place.name ?? ''

        if (value.coordinates.length > 0) {
            updateValue({
                ...value,
                address: selectedAddress,
            })

            return
        }

        updateValue({
            ...value,
            latitude: selectedPoint.lat,
            longitude: selectedPoint.lng,
            address: selectedAddress,
            coordinates: [selectedPoint],
        })
    }

    const removeLastPoint = () => {
        if (!isWriteMode) {
            return
        }

        const nextCoordinates = value.coordinates.slice(0, -1)
        const nextFirstCoordinate = nextCoordinates[0]

        updateValue({
            ...value,
            latitude: nextFirstCoordinate?.lat ?? null,
            longitude: nextFirstCoordinate?.lng ?? null,
            coordinates: nextCoordinates,
        })
    }

    const clearLocation = () => {
        setMapResetVersion((currentVersion) => currentVersion + 1)

        if (searchInputRef.current) searchInputRef.current.value = ''

        updateValue({
            ...value,
            latitude: null,
            longitude: null,
            address: '',
            coordinates: [],
        })
    }

    const handleMapLoad = (map: google.maps.Map) => {
        if (normalizedCoordinates.length === 0) {
            return
        }

        const bounds = new google.maps.LatLngBounds()

        normalizedCoordinates.forEach((coordinate) => {
            bounds.extend(coordinate)
        })

        if (normalizedCoordinates.length === 1) {
            map.setCenter(normalizedCoordinates[0])
            map.setZoom(16)
            return
        }

        map.fitBounds(bounds, 56)
    }

    if (loadError) {
        return (
            <section className='grid gap-4'>
                <div
                    className='grid min-h-72 place-items-center rounded-2xl border border-pavio-border bg-[#fbfafc] p-6 text-center'>
                    <p className='text-sm font-semibold text-red-600'>
                        Die Karte konnte nicht geladen werden.
                    </p>
                </div>
            </section>
        )
    }

    if (!isLoaded) {
        return (
            <section className='grid gap-4'>
                <div
                    className='grid min-h-72 place-items-center rounded-2xl border border-pavio-border bg-[#fbfafc] p-6 text-center'>
                    <p className='text-sm font-semibold text-pavio-muted'>
                        Karte wird geladen...
                    </p>
                </div>
            </section>
        )
    }

    return (
        <section className='grid gap-4'>
            {
                isWriteMode ? (
                    <div>
                        <h2 className='text-xl font-black text-pavio-text'>
                            1. Ort markieren
                        </h2>
                        <p className='mt-1 text-sm text-pavio-muted'>
                            Suchen Sie nach einer Adresse und wählen Sie einen Vorschlag aus. Anschließend können Sie
                            bei Bedarf weitere Punkte direkt auf der Karte setzen.
                        </p>
                    </div>
                ) : (
                    <div>
                        <h2 className='text-xl font-black text-pavio-text'>
                            Lage der Sperre
                        </h2>
                        <p className='mt-1 text-sm text-pavio-muted'>
                            Darstellung der gespeicherten Koordinaten auf der Karte.
                        </p>
                    </div>
                )
            }


            <div
                className={`overflow-hidden rounded-[18px] border bg-white ${errorMessage ? 'border-red-400' : 'border-pavio-border'}`}>
                {
                    isWriteMode && (
                        <div className='grid gap-3 p-3 lg:flex lg:items-center lg:gap-2'>
                            <div className='flex shrink-0 items-center gap-2'>
                                {
                                    GEOMETRY_MODE_BUTTONS.map((geometryModeButton) => {
                                        const Icon = geometryModeButton.icon

                                        return (
                                            <button
                                                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border text-sm font-black transition 
                                                        ${geometryModeButton.isActive(value.geometryType)
                                                    ? 'border-pavio-primary bg-pavio-primary text-white'
                                                    : 'border-pavio-border bg-white text-pavio-text hover:bg-pavio-primary/10'}`}
                                                key={geometryModeButton.geometryType}
                                                type='button'
                                                onClick={() => handleModeChange(geometryModeButton.geometryType)}
                                                title={geometryModeButton.title}>
                                                <Icon size={18} strokeWidth={2.5}/>
                                            </button>
                                        )
                                    })
                                }
                            </div>

                            <div className='min-w-0 lg:flex-1'>
                                <Autocomplete onLoad={(autocomplete) => autocompleteRef.current = autocomplete}
                                              onPlaceChanged={handlePlaceChanged}>
                                    <input ref={searchInputRef}
                                           className={`h-12 w-full rounded-xl border bg-[#fbfafc] px-4 text-sm 
                                                text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10
                                                ${errorMessage ? 'border-red-400' : 'border-pavio-border'}`}
                                           placeholder='Adresse suchen...'
                                           defaultValue={value.address ?? ''}
                                           required
                                           type='text'/>
                                </Autocomplete>
                            </div>

                            <div className='grid grid-cols-2 gap-2 lg:flex lg:shrink-0 lg:items-center'>
                                <button
                                    className='inline-flex h-12 items-center justify-center rounded-xl border border-pavio-border bg-white px-3 text-center text-sm font-bold leading-tight text-[#5d5669] transition hover:bg-[#fbfafc] disabled:cursor-not-allowed disabled:opacity-50 lg:px-4'
                                    type='button'
                                    disabled={value.coordinates.length === 0}
                                    onClick={removeLastPoint}>
                                    Letzten Punkt entfernen
                                </button>

                                <button
                                    className='inline-flex h-12 items-center justify-center rounded-xl border border-pavio-border bg-white px-3 text-center text-sm font-bold leading-tight text-[#5d5669] transition hover:bg-[#fbfafc] disabled:cursor-not-allowed disabled:opacity-50 lg:px-4'
                                    type='button'
                                    disabled={value.coordinates.length === 0}
                                    onClick={clearLocation}>
                                    Zurücksetzen
                                </button>
                            </div>
                        </div>
                    )
                }

                <GoogleMap key={isWriteMode ? mapResetVersion : undefined}
                           mapContainerStyle={mapContainerStyle}
                           center={previewCenter}
                           zoom={normalizedCoordinates.length > 0 ? 15 : 12}
                           options={{
                               streetViewControl: false,
                               mapTypeControl: false,
                               fullscreenControl: true,
                               clickableIcons: false,
                           }}
                           onClick={handleMapClick}
                           onLoad={handleMapLoad}>
                    {
                        value.geometryType === 'point' && normalizedCoordinates.length > 0 && (
                            <Marker position={normalizedCoordinates[0]}
                                    title={title}/>
                        )
                    }

                    {
                        value.geometryType === 'line' && normalizedCoordinates.length > 0 && (
                            <>
                                <Polyline key={`line-${value.coordinates.length}`}
                                          path={normalizedCoordinates}
                                          options={{
                                              strokeColor: '#e23b4b',
                                              strokeOpacity: 1,
                                              strokeWeight: 5,
                                          }}/>

                                {
                                    normalizedCoordinates.map((coordinate, index) => (
                                        <Marker key={`${coordinate.lat}-${coordinate.lng}-${index}`}
                                                position={coordinate}
                                                label={`${index + 1}`}
                                                title={`${title} · Punkt ${index + 1}`}/>
                                    ))
                                }
                            </>
                        )
                    }

                    {
                        value.geometryType === 'polygon' && normalizedCoordinates.length > 0 && (
                            <>
                                <Polygon key={`polygon-${value.coordinates.length}`}
                                         path={normalizedCoordinates}
                                         options={{
                                             strokeColor: '#e23b4b',
                                             strokeOpacity: 1,
                                             strokeWeight: 4,
                                             fillColor: '#e23b4b',
                                             fillOpacity: 0.18,
                                         }}/>

                                {
                                    normalizedCoordinates.map((coordinate, index) => (
                                        <Marker key={`${coordinate.lat}-${coordinate.lng}-${index}`}
                                                position={coordinate}
                                                label={`${index + 1}`}
                                                title={`${title} · Punkt ${index + 1}`}/>
                                    ))
                                }
                            </>
                        )
                    }
                </GoogleMap>
            </div>

            {
                errorMessage && (
                    <p className='text-sm font-medium text-red-600'>
                        {errorMessage}
                    </p>
                )
            }

            {
                !isWriteMode && normalizedCoordinates.length === 0 && (
                    <p className='text-sm font-semibold text-pavio-muted'>
                        Für diese Sperre wurden keine Koordinaten gespeichert.
                    </p>
                )
            }

            {
                isWriteMode && value.coordinates.length > 0 && (
                    <div className='rounded-xl bg-pavio-primary/5 px-4 py-3 text-sm text-pavio-muted'>
                        <span className='block'>
                            <strong className='text-pavio-text'>Auswahl:</strong>{' '}
                            {value.geometryType === 'point' && 'Punkt'}
                            {value.geometryType === 'line' && 'Straßenstück'}
                            {value.geometryType === 'polygon' && 'Fläche'}
                            {' '}mit {value.coordinates.length} Koordinate{value.coordinates.length === 1 ? '' : 'n'}
                        </span>

                        <span className='block'>
                            <strong className='text-pavio-text'>Standort:</strong>{' '}
                            {value.address}
                        </span>

                        {
                            value.geometryType === 'line' && value.coordinates.length >= 3 && (
                                <span className='block pt-1 text-xs'>
                                    Tipp: Klicken Sie nahe an den ersten Punkt, um die Linie automatisch als Fläche zu schließen.
                                </span>
                            )
                        }
                    </div>
                )
            }
        </section>
    )
}

export default ClosureLocationMap