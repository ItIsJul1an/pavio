import {useMemo} from 'react'
import {MapEditor} from './MapEditor'
import type {Coordinate, GeometryMode} from '../../../types/mapTypes'

export type ClosureLocationValue = {
    geometryType: GeometryMode
    latitude: number | null
    longitude: number | null
    address: string
    coordinates: Coordinate[]
}

interface ClosureLocationMapProps {
    value: ClosureLocationValue
    mode?: 'read' | 'write'
    onChange?: (value: ClosureLocationValue) => void
    errorMessage?: string
    title?: string
}

const ClosureLocationMap = ({
                                value,
                                mode = 'write',
                                onChange,
                                errorMessage,
                                title = 'Sperre',
                            }: ClosureLocationMapProps) => {

    const isReadOnly = mode === 'read'

    const normalizedCoordinates = useMemo((): Coordinate[] => {
        if (value.coordinates.length > 0) return value.coordinates

        if (typeof value.latitude === 'number' && typeof value.longitude === 'number')
            return [{lat: value.latitude, lng: value.longitude}]

        return []
    }, [value.coordinates, value.latitude, value.longitude])

    const handleCoordinatesChange = (coordinates: Coordinate[], address?: string) => {
        if (!onChange) return

        const firstCoordinate = coordinates[0]

        onChange({
            ...value,
            latitude: firstCoordinate?.lat ?? null,
            longitude: firstCoordinate?.lng ?? null,
            coordinates,
            // Wenn eine Adresse mitgegeben wurde, diese verwenden
            ...(address !== undefined && {address}),
        })
    }

    const handleGeometryModeChange = (geometryType: GeometryMode) => {
        if (!onChange) return

        // Nur den Modus ändern, Koordinaten und Adresse beibehalten
        onChange({
            ...value,
            geometryType,
        })
    }

    const handleAddressChange = (address: string) => {
        console.log(address)

        if (!onChange) return

        onChange({
            ...value,
            address,
        })
    }

    const renderStatusInfo = () => {
        if (isReadOnly && normalizedCoordinates.length === 0) {
            return (
                <p className="text-sm font-semibold text-pavio-muted">
                    Für diese Sperre wurden keine Koordinaten gespeichert.
                </p>
            )
        }

        if (!isReadOnly && value.coordinates.length > 0) {
            const geometryLabels: Record<GeometryMode, string> = {
                point: 'Punkt',
                line: 'Straßenstück',
                polygon: 'Fläche',
            }

            return (
                <div className="rounded-xl bg-pavio-primary/5 px-4 py-3 text-sm text-pavio-muted">
                    <span className="block">
                        <strong className="text-pavio-text">Auswahl:</strong>{' '}
                        {geometryLabels[value.geometryType]} mit {value.coordinates.length}{' '}
                        Koordinate{value.coordinates.length === 1 ? '' : 'n'}
                    </span>
                    <span
                        className={`block ${value.address === '' ? 'text-red-600!' : 'text-pavio-text'}`}
                    >
                        <strong className={value.address === '' ? 'text-red-600' : 'text-pavio-text'}>
                            Standort:
                        </strong>{' '}
                        {value.address === ''
                            ? 'Bitte wählen Sie noch einen konkreten Standort aus!'
                            : value.address}
                    </span>
                    {value.geometryType === 'line' && value.coordinates.length >= 3 && (
                        <span className="block pt-1 text-xs">
                            Tipp: Klicken Sie nahe an den ersten Punkt, um die Linie automatisch
                            als Fläche zu schließen.
                        </span>
                    )}
                </div>
            )
        }

        return null
    }

    return (
        <section className="grid gap-4">
            <div>
                <h2 className="text-xl font-black text-pavio-text">
                    {isReadOnly ? 'Lage der Sperre' : '1. Ort markieren'}
                </h2>
                <p className="mt-1 text-sm text-pavio-muted">
                    {
                        isReadOnly
                            ? 'Darstellung der gespeicherten Koordinaten auf der Karte.'
                            : 'Suchen Sie nach einer Adresse und wählen Sie einen Vorschlag aus. Anschließend können Sie' +
                            ' bei Bedarf weitere Punkte direkt auf der Karte setzen.'
                    }
                </p>
            </div>

            <MapEditor coordinates={normalizedCoordinates}
                       geometryMode={value.geometryType}
                       onChange={handleCoordinatesChange}
                       onGeometryModeChange={handleGeometryModeChange}
                       onAddressChange={handleAddressChange}
                       defaultSearchValue={value.address}
                       title={title}
                       readOnly={isReadOnly}
                       hasError={!!errorMessage}
                       autoClosePolygon={true}
                       config={{
                           availableModes: ['point', 'line', 'polygon'],
                           strokeColor: '#e23b4b',
                           fillColor: '#e23b4b',
                           markerColor: '#e23b4b',
                           mapHeight: '380px',
                       }}/>

            {
                errorMessage && (
                    <p className="text-sm font-medium text-red-600">{errorMessage}</p>
                )
            }

            {renderStatusInfo()}
        </section>
    )
}

export default ClosureLocationMap