/**
 * @fileoverview Standort-Auswahl-Komponente für Sperren.
 *
 * Wrapper um den MapEditor mit spezieller Logik für die
 * Sperrenlokalisierung. Unterstützt Lese- und Bearbeitungsmodus.
 *
 * @module components/ui/closure_location/ClosureLocationMap
 */

import {useMemo} from 'react'
import {MapEditor} from '../../form/map/MapEditor.tsx'
import type {Coordinate, GeometryMode} from '../../../types/mapTypes.ts'

/**
 * Wert-Objekt für die Sperrenlokalisierung.
 * Enthält alle relevanten Standortdaten einer Sperre.
 */
export type ClosureLocationValue = {
    /** Geometrietyp (Punkt, Linie oder Fläche) */
    geometryType: GeometryMode
    /** Breitengrad des Hauptstandorts (kann null sein) */
    latitude: number | null
    /** Längengrad des Hauptstandorts (kann null sein) */
    longitude: number | null
    /** Formatierte Adresse */
    address: string
    /** Alle Koordinaten der Geometrie */
    coordinates: Coordinate[]
}

/**
 * Props für die ClosureLocationMap-Komponente.
 */
interface ClosureLocationMapProps {
    /** Aktueller Standortwert */
    value: ClosureLocationValue
    /** Modus: 'read' für Anzeige, 'write' für Bearbeitung */
    mode?: 'read' | 'write'
    /** Callback bei Wertänderung (nur im write-Modus) */
    onChange?: (value: ClosureLocationValue) => void
    /** Fehlermeldung für Validierung */
    errorMessage?: string
    /** Titel für Marker-Tooltips */
    title?: string
}

/**
 * Standort-Auswahl für Sperren mit Karte und Adresssuche.
 *
 * Features:
 * - Lese-Modus: Zeigt gespeicherte Koordinaten auf der Karte
 * - Bearbeitungs-Modus: Ermöglicht Auswahl via Suche oder Kartenklick
 * - Automatisches Polygon-Schließen bei Linien
 * - Status-Anzeige mit aktueller Auswahl
 *
 * @param props - Komponenten-Props
 * @returns Die Standort-Auswahl-Komponente
 *
 * @example
 * // Bearbeitungsmodus
 * <ClosureLocationMap
 *   value={location}
 *   mode="write"
 *   onChange={setLocation}
 *   errorMessage={errors.location}
 * />
 *
 * // Lesemodus
 * <ClosureLocationMap value={closure.location} mode="read" />
 */
const ClosureLocationMap = ({
                                value,
                                mode = 'write',
                                onChange,
                                errorMessage,
                                title = 'Sperre',
                            }: ClosureLocationMapProps) => {

    const isReadOnly = mode === 'read'

    /**
     * Normalisiert Koordinaten aus verschiedenen Quellen.
     * Priorisiert: coordinates-Array > einzelne lat/lng Werte
     */
    const normalizedCoordinates = useMemo((): Coordinate[] => {
        if (value.coordinates.length > 0) return value.coordinates

        if (typeof value.latitude === 'number' && typeof value.longitude === 'number')
            return [{lat: value.latitude, lng: value.longitude}]

        return []
    }, [value.coordinates, value.latitude, value.longitude])

    /**
     * Handler für Koordinatenänderungen vom MapEditor.
     * Aktualisiert auch latitude/longitude basierend auf dem ersten Punkt.
     */
    const handleCoordinatesChange = (coordinates: Coordinate[], address?: string) => {
        if (!onChange) return

        const firstCoordinate = coordinates[0]

        onChange({
            ...value,
            latitude: firstCoordinate?.lat ?? null,
            longitude: firstCoordinate?.lng ?? null,
            coordinates,
            // Adresse nur aktualisieren wenn explizit übergeben
            ...(address !== undefined && {address}),
        })
    }

    /**
     * Handler für Geometriemodus-Wechsel.
     * Behält bestehende Koordinaten und Adresse bei.
     */
    const handleGeometryModeChange = (geometryType: GeometryMode) => {
        if (!onChange) return

        onChange({
            ...value,
            geometryType,
        })
    }

    /**
     * Rendert Statusinfo über aktuelle Auswahl.
     */
    const renderStatusInfo = () => {
        // Lesemodus ohne Koordinaten
        if (isReadOnly && normalizedCoordinates.length === 0) {
            return (
                <p className="text-sm font-semibold text-pavio-muted">
                    Für diese Sperre wurden keine Koordinaten gespeichert.
                </p>
            )
        }

        // Bearbeitungsmodus mit Koordinaten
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
                    {/* Hinweis für automatisches Polygon-Schließen */}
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
            {/* Überschrift und Beschreibung */}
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

            {/* Eingebetteter MapEditor */}
            <MapEditor coordinates={normalizedCoordinates}
                       geometryMode={value.geometryType}
                       onChange={handleCoordinatesChange}
                       onGeometryModeChange={handleGeometryModeChange}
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
                       }}/>

            {/* Fehlermeldung */}
            {
                errorMessage && (
                    <p className="text-sm font-medium text-red-600">{errorMessage}</p>
                )
            }

            {/* Statusinfo */}
            {renderStatusInfo()}
        </section>
    )
}

export default ClosureLocationMap