import {Route} from 'lucide-react'
import {MapEditor} from '../../form/map/MapEditor.tsx'
import type {Coordinate, GeometryMode} from '../../../types/mapTypes.ts'

export type AlternativeRouteValue = {
    enabled: boolean
    description: string
    coordinates: Coordinate[]
}

interface AlternativeRouteSectionProps {
    value: AlternativeRouteValue
    onChange: (value: AlternativeRouteValue) => void
    errorMessage?: string
    closureCenter?: Coordinate | null
}

const ALTERNATIVE_ROUTE_CONFIG = {
    availableModes: ['line'] as GeometryMode[],
    strokeColor: '#10b981',
    fillColor: '#10b981',
    markerColor: '#10b981',
    showModeButtons: false,
    showSearch: true,
    showRemoveLastButton: true,
    showClearButton: true,
    searchPlaceholder: 'Adresse oder Standort suchen...',
}

const AlternativeRouteSection = ({
                                     value,
                                     onChange,
                                     errorMessage,
                                     closureCenter,
                                 }: AlternativeRouteSectionProps) => {
    const handleToggle = () => {
        onChange({
            ...value,
            enabled: !value.enabled,
        })
    }

    const handleDescriptionChange = (description: string) => {
        onChange({
            ...value,
            description,
        })
    }

    const handleCoordinatesChange = (coordinates: Coordinate[]) => {
        onChange({
            ...value,
            coordinates,
        })
    }

    return (
        <section className="grid gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-black text-pavio-text">
                        4. Empfohlene Umfahrung (Optional)
                    </h2>
                    <p className="mt-1 text-sm text-pavio-muted">
                        Optional: Geben Sie eine verifizierte Umfahrungsroute an, die in der
                        App als offizielle Empfehlung angezeigt wird.
                    </p>
                </div>

                <button
                    type="button"
                    role="switch"
                    aria-checked={value.enabled}
                    onClick={handleToggle}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        value.enabled ? 'bg-pavio-primary' : 'bg-gray-200'
                    }`}
                >
                    <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                            value.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                    />
                </button>
            </div>

            {value.enabled && (
                <div
                    className={`grid gap-4 rounded-[18px] border bg-white p-4 ${
                        errorMessage ? 'border-red-400' : 'border-pavio-border'
                    }`}
                >
                    <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3">
                        <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                            <Route className="text-emerald-600" size={20} strokeWidth={2.4}/>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-emerald-800">
                                Verifizierte Gemeinde-Empfehlung
                            </p>
                            <p className="text-xs text-emerald-700">
                                Diese Route wird in der App als offizielle Alternative markiert.
                            </p>
                        </div>
                    </div>

                    <label className="grid gap-2 text-sm font-semibold text-[#5d5669]">
                        Beschreibung der Umfahrung
                        <textarea
                            className="min-h-24 w-full resize-y rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition placeholder:text-pavio-muted focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10"
                            placeholder='z.B. "Umfahren Sie die Sperre über die Hauptstraße Richtung Süden, dann links in die Bahnhofstraße..."'
                            value={value.description}
                            onChange={(event) => handleDescriptionChange(event.target.value)}
                        />
                    </label>

                    <div className="grid gap-3">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-[#5d5669]">
                                Route auf der Karte zeichnen
                                <span className="ml-2 text-xs font-normal text-pavio-muted">
                                    (optional)
                                </span>
                            </label>
                        </div>

                        <MapEditor coordinates={value.coordinates}
                                   geometryMode="line"
                                   onChange={handleCoordinatesChange}
                                   initialCenter={closureCenter}
                                   title="Umfahrung"
                                   config={ALTERNATIVE_ROUTE_CONFIG}/>
                    </div>

                    {value.coordinates.length > 0 && (
                        <div className="rounded-xl bg-pavio-primary/5 px-4 py-3 text-sm text-pavio-muted">
                            <span className="block">
                                <strong className="text-pavio-text">Auswahl:</strong>{' '}
                                Straßenstück mit {value.coordinates.length}{' '}
                                Koordinate{value.coordinates.length === 1 ? '' : 'n'}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {errorMessage && (
                <p className="text-sm font-medium text-red-600">{errorMessage}</p>
            )}
        </section>
    )
}

export default AlternativeRouteSection