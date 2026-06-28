/**
 * @fileoverview Detailansicht einer einzelnen Sperre.
 *
 * Zeigt alle Informationen einer Sperre inkl. Karte, Zeitraum,
 * Fotos und Umfahrungsempfehlung in einer Nur-Lese-Ansicht an.
 *
 * @module pages/ClosureDetailsPage
 */

import {doc, getDoc, Timestamp} from 'firebase/firestore'
import {useEffect, useState} from 'react'
import {useNavigate, useParams} from 'react-router-dom'
import {auth, db} from '../firebase/firebase'
import ClosureLocationMap, {type ClosureLocationValue} from "../components/ui/closure_location/ClosureLocationMap.tsx";
import {ShieldCheck} from "lucide-react";
import {GoogleMap, Marker, Polyline, useJsApiLoader} from "@react-google-maps/api";

/**
 * Struktur einer Sperre für die Detailansicht.
 */
type ClosureDetail = {
    /** Firestore-Dokument-ID */
    id: string
    /** Titel der Sperre */
    title: string
    /** Kategorie (z.B. 'construction', 'event') */
    type: string
    /** Ausführliche Beschreibung */
    description: string
    /** Startzeitpunkt */
    startDate: Timestamp
    /** Endzeitpunkt */
    endDate: Timestamp
    /** UID des Erstellers */
    createdBy: string
    /** E-Mail des Erstellers */
    createdByEmail?: string
    /** Formatierte Adresse */
    address?: string
    /** Betroffene Verkehrsmodi (car, bike, walk) */
    affectedModes?: string[]
    /** Geometrietyp der Sperre */
    geometryType?: 'point' | 'line' | 'polygon'
    /** Breitengrad des Hauptstandorts */
    latitude?: number
    /** Längengrad des Hauptstandorts */
    longitude?: number
    /** Alle Koordinaten der Geometrie */
    coordinates?: {
        lat: number
        lng: number
    }[]
    /** URLs der hochgeladenen Fotos */
    photoUrls?: string[]
    /** Optionale Umfahrungsempfehlung */
    alternativeRoute?: {
        /** Textuelle Beschreibung der Umfahrung */
        description: string
        /** Koordinaten der Umfahrungsroute */
        coordinates: {
            lat: number
            lng: number
        }[]
        /** Ob die Umfahrung von der Gemeinde verifiziert wurde */
        verifiedByMunicipality?: boolean
    }
    /** Quelle der Sperre (z.B. "Gemeinde Musterstadt") */
    source?: string
    /** Erstellungszeitpunkt */
    createdAt?: Timestamp
    /** Zeitpunkt der letzten Aktualisierung */
    updatedAt?: Timestamp
}

/** Mapping von Typ-Werten zu deutschen Labels */
const typeLabels: Record<string, string> = {
    construction: 'Baustelle',
    event: 'Veranstaltung',
    market: 'Markt',
    procession: 'Umzug / Prozession',
    other: 'Sonstiges',
}

/** Mapping von Geometrietypen zu deutschen Labels */
const geometryLabels: Record<string, string> = {
    point: 'Punkt',
    line: 'Straßenstück',
    polygon: 'Fläche',
}

/** Mapping von Verkehrsmodi zu deutschen Labels */
const affectedModeLabels: Record<string, string> = {
    car: 'Auto',
    bike: 'Fahrrad',
    walk: 'Fußgänger',
}

/** Mögliche Statuswerte */
type ClosureStatus = 'Aktiv' | 'Geplant' | 'Beendet'

/**
 * Formatiert einen Timestamp als deutsches Datum mit Uhrzeit.
 */
const formatDateTime = (timestamp?: Timestamp) => {
    if (!timestamp) {
        return 'Nicht angegeben'
    }

    return timestamp.toDate().toLocaleString('de-AT', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

/**
 * Berechnet den aktuellen Status einer Sperre.
 */
const getClosureStatus = (startDate: Timestamp, endDate: Timestamp): ClosureStatus => {
    const now = new Date()
    const start = startDate.toDate()
    const end = endDate.toDate()

    if (now < start) return 'Geplant'
    if (now > end) return 'Beendet'
    return 'Aktiv'
}

/**
 * Gibt CSS-Klassen für das Status-Badge zurück.
 */
const getStatusClasses = (status: ClosureStatus) => {
    switch (status.toLocaleLowerCase()) {
        case 'aktiv':
            return 'bg-red-50 text-red-700'
        case 'geplant':
            return 'bg-orange-50 text-orange-700'
        case 'beendet':
            return 'bg-emerald-50 text-emerald-700'
        default:
            return 'bg-pavio-primary/10 text-pavio-primary'
    }
}

/** Google Maps Libraries */
const libraries: 'places'[] = ['places']

/** Containerstyle für die Umfahrungskarte */
const alternativeMapContainerStyle = {
    width: '100%',
    height: '280px',
}

/**
 * Detailansicht einer Sperre.
 *
 * Features:
 * - Lädt Sperrendaten aus Firestore anhand der URL-Parameter
 * - Berechtigungsprüfung: Nur eigene Sperren sind sichtbar
 * - Kartenanzeige mit allen Koordinaten
 * - Detailkarten für Zeitraum und Ort
 * - Fotogalerie mit Lightbox-Links
 * - Separate Karte für Umfahrungsempfehlung
 * - Navigation zu Bearbeiten-Seite
 *
 * @returns Die Sperren-Detailseite
 */
export function ClosureDetailPage() {

    const {closureId} = useParams()
    const navigate = useNavigate()

    const [closure, setClosure] = useState<ClosureDetail | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [errorMessage, setErrorMessage] = useState<string>('')

    /** Google Maps API Loader */
    const {isLoaded: isMapLoaded} = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
        libraries,
    })

    /**
     * Lädt die Sperre aus Firestore und prüft Berechtigungen.
     */
    useEffect(() => {
        const loadClosure = async () => {
            if (!closureId) {
                setErrorMessage('Die Sperre konnte nicht gefunden werden.')
                setIsLoading(false)
                return
            }

            const currentUser = auth.currentUser

            if (!currentUser) {
                setErrorMessage('Sie müssen eingeloggt sein, um diese Sperre anzuzeigen.')
                setIsLoading(false)
                return
            }

            try {
                const closureDocument = await getDoc(doc(db, 'closures', closureId))

                if (!closureDocument.exists()) {
                    setErrorMessage('Diese Sperre existiert nicht oder wurde gelöscht.')
                    setIsLoading(false)
                    return
                }

                const loadedClosure = {
                    id: closureDocument.id,
                    ...closureDocument.data(),
                } as ClosureDetail

                // Berechtigungsprüfung
                if (loadedClosure.createdBy !== currentUser.uid) {
                    setErrorMessage('Sie haben keine Berechtigung, diese Sperre anzuzeigen.')
                    setIsLoading(false)
                    return
                }

                setClosure(loadedClosure)
                setErrorMessage('')
            } catch (error) {
                console.error('Fehler beim Laden der Sperre:', error)
                setErrorMessage('Die Sperre konnte nicht geladen werden.')
            } finally {
                setIsLoading(false)
            }
        }

        void loadClosure()
    }, [closureId])

    // Ladezustand
    if (isLoading) {
        return (
            <section
                className='rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <p className='text-sm font-semibold text-pavio-muted'>
                    Sperre wird geladen...
                </p>
            </section>
        )
    }

    // Fehlerzustand
    if (errorMessage || !closure) {
        return (
            <section className='grid gap-4'>
                <button
                    className='w-fit rounded-xl border border-pavio-border bg-white px-4 py-3 text-sm font-bold text-[#5d5669] transition hover:bg-[#fbfafc]'
                    type='button'
                    onClick={() => navigate('/sperren')}
                >
                    Zurück zur Übersicht
                </button>

                <section
                    className='rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                    <p className='text-sm font-semibold text-red-600'>
                        {errorMessage || 'Die Sperre konnte nicht geladen werden.'}
                    </p>
                </section>
            </section>
        )
    }

    const status = getClosureStatus(closure.startDate, closure.endDate)

    /** Normalisierte Standortdaten für ClosureLocationMap */
    const locationValue: ClosureLocationValue = {
        geometryType: closure.geometryType ?? 'point',
        latitude: closure.latitude ?? null,
        longitude: closure.longitude ?? null,
        address: closure.address ?? '',
        coordinates: closure.coordinates ?? [],
    }

    const hasAlternativeRoute = closure.alternativeRoute !== null && closure.alternativeRoute !== undefined

    /** Berechnet den Mittelpunkt der Umfahrungsroute für die Karte */
    const alternativeRouteCenter = hasAlternativeRoute && closure.alternativeRoute!.coordinates.length > 0
        ? {
            lat: closure.alternativeRoute!.coordinates.reduce((sum, c) => sum + c.lat, 0) / closure.alternativeRoute!.coordinates.length,
            lng: closure.alternativeRoute!.coordinates.reduce((sum, c) => sum + c.lng, 0) / closure.alternativeRoute!.coordinates.length,
        }
        : closure.latitude && closure.longitude
            ? {lat: closure.latitude, lng: closure.longitude}
            : {lat: 48.2082, lng: 16.3738}

    /**
     * Callback wenn die Umfahrungskarte geladen wurde.
     * Passt den Viewport an alle Routenpunkte an.
     */
    const handleAlternativeMapLoad = (map: google.maps.Map) => {
        if (!hasAlternativeRoute || !closure.alternativeRoute?.coordinates.length) {
            return
        }

        const bounds = new google.maps.LatLngBounds()

        closure.alternativeRoute.coordinates.forEach((coordinate) => {
            bounds.extend(coordinate)
        })

        if (closure.alternativeRoute.coordinates.length === 1) {
            map.setCenter(closure.alternativeRoute.coordinates[0])
            map.setZoom(15)
            return
        }

        map.fitBounds(bounds, 56)
    }

    return (
        <section className='grid gap-6'>
            <div className='flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
                <div>
                    <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                        Sperre anzeigen
                    </p>
                    <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                        {closure.title}
                    </h1>
                </div>

                <div className='flex flex-wrap gap-3'>
                    <button
                        className='rounded-xl border border-pavio-border bg-white px-5 py-3.5 font-bold text-[#5d5669] transition hover:bg-[#fbfafc]'
                        type='button'
                        onClick={() => navigate('/sperren')}
                    >
                        Zurück
                    </button>

                    <button
                        className='rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover'
                        type='button'
                        onClick={() => navigate(`/sperren/${closure.id}/bearbeiten`)}
                    >
                        Bearbeiten
                    </button>
                </div>
            </div>

            <section
                className='grid gap-6 rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <div className='flex flex-wrap items-center gap-3'>
                        <span
                            className='inline-flex rounded-lg bg-[#f4f2f6] px-3 py-1.5 text-xs font-bold text-[#5d5669]'>
                            {typeLabels[closure.type] ?? closure.type}
                        </span>

                    <span className={[
                        'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-[0.06em]',
                        getStatusClasses(status),
                    ].join(' ')}>
                        <span className='h-1.5 w-1.5 rounded-full bg-current'/>{status}</span>
                </div>

                <ClosureLocationMap value={locationValue}
                                    mode='read'
                                    title={closure.title}/>

                <div className='grid gap-5 md:grid-cols-2'>
                    <article className='rounded-2xl border border-pavio-border bg-[#fbfafc] p-5'>
                        <p className='text-xs font-black uppercase tracking-[0.08em] text-pavio-muted'>
                            Zeitraum
                        </p>
                        <p className='mt-2 text-base font-bold text-pavio-text'>
                            {formatDateTime(closure.startDate)}
                        </p>
                        <p className='mt-1 text-sm font-semibold text-pavio-muted'>
                            bis {formatDateTime(closure.endDate)}
                        </p>
                    </article>

                    <article className='rounded-2xl border border-pavio-border bg-[#fbfafc] p-5'>
                        <p className='text-xs font-black uppercase tracking-[0.08em] text-pavio-muted'>
                            Ort
                        </p>
                        <p className='mt-2 text-base font-bold text-pavio-text'>
                            {closure.address || 'Kein Ort angegeben'}
                        </p>
                        {closure.latitude && closure.longitude && (
                            <p className='mt-1 text-sm font-semibold text-pavio-muted'>
                                {closure.latitude.toFixed(5)}, {closure.longitude.toFixed(5)}
                            </p>
                        )}
                    </article>
                </div>

                <article className='rounded-2xl border border-pavio-border bg-[#fbfafc] p-5'>
                    <p className='text-xs font-black uppercase tracking-[0.08em] text-pavio-muted'>
                        Beschreibung
                    </p>
                    <p className='mt-3 whitespace-pre-line text-sm font-medium leading-6 text-[#5d5669]'>
                        {closure.description}
                    </p>
                </article>

                <div className='grid gap-5 md:grid-cols-2'>
                    <article className='rounded-2xl border border-pavio-border bg-[#fbfafc] p-5'>
                        <p className='text-xs font-black uppercase tracking-[0.08em] text-pavio-muted'>
                            Betroffene Verkehrsmodi
                        </p>
                        <div className='mt-3 flex flex-wrap gap-2'>
                            {(closure.affectedModes ?? []).length > 0 ? (
                                closure.affectedModes?.map((mode) => (
                                    <span
                                        className='rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#5d5669]'
                                        key={mode}
                                    >
                                        {affectedModeLabels[mode] ?? mode}
                                    </span>
                                ))
                            ) : (
                                <span className='text-sm font-semibold text-pavio-muted'>
                                    Nicht angegeben
                                </span>
                            )}
                        </div>
                    </article>

                    <article className='rounded-2xl border border-pavio-border bg-[#fbfafc] p-5'>
                        <p className='text-xs font-black uppercase tracking-[0.08em] text-pavio-muted'>
                            Geometrie
                        </p>
                        <p className='mt-2 text-base font-bold text-pavio-text'>
                            {closure.geometryType ? geometryLabels[closure.geometryType] : 'Nicht angegeben'}
                        </p>
                        <p className='mt-1 text-sm font-semibold text-pavio-muted'>
                            {closure.coordinates?.length ?? 0} Punkt{(closure.coordinates?.length ?? 0) === 1 ? '' : 'e'}
                        </p>
                    </article>
                </div>

                {(closure.photoUrls ?? []).length > 0 && (
                    <section className='grid gap-4'>
                        <div>
                            <h2 className='text-xl font-black text-pavio-text'>
                                Fotos
                            </h2>
                            <p className='mt-1 text-sm text-pavio-muted'>
                                Hochgeladene Bilder zu dieser Sperre.
                            </p>
                        </div>

                        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                            {closure.photoUrls?.map((photoUrl) => (
                                <a
                                    className='overflow-hidden rounded-2xl border border-pavio-border bg-white transition hover:opacity-90'
                                    href={photoUrl}
                                    key={photoUrl}
                                    rel='noreferrer'
                                    target='_blank'
                                >
                                    <img
                                        className='h-48 w-full object-cover'
                                        src={photoUrl}
                                        alt='Foto der Sperre'
                                    />
                                </a>
                            ))}
                        </div>
                    </section>
                )}

                {hasAlternativeRoute && (
                    <section className='grid gap-4'>
                        <div>
                            <h2 className='text-xl font-black text-pavio-text'>
                                Empfohlene Umfahrung
                            </h2>
                            {
                                closure.alternativeRoute?.verifiedByMunicipality ?
                                    <p className='mt-1 flex items-center gap-1.5 text-sm font-semibold text-emerald-600'>
                                        <ShieldCheck size={14} strokeWidth={2.5}/>
                                        Offizielle Umfahrungsempfehlung der Gemeinde.
                                    </p> :
                                    <p className='mt-1 text-sm text-pavio-muted'>
                                        Keine offizielle Umfahrungsempfehlung der Gemeinde.
                                    </p>
                            }
                        </div>

                        {closure.alternativeRoute?.coordinates && closure.alternativeRoute.coordinates.length > 0 && isMapLoaded && (
                            <div className='overflow-hidden rounded-2xl border border-pavio-border'>
                                <GoogleMap
                                    mapContainerStyle={alternativeMapContainerStyle}
                                    center={alternativeRouteCenter}
                                    zoom={14}
                                    options={{
                                        streetViewControl: false,
                                        mapTypeControl: false,
                                        fullscreenControl: true,
                                        clickableIcons: false,
                                    }}
                                    onLoad={handleAlternativeMapLoad}
                                >
                                    <Polyline
                                        path={closure.alternativeRoute.coordinates}
                                        options={{
                                            strokeColor: '#10b981',
                                            strokeOpacity: 1,
                                            strokeWeight: 5,
                                        }}
                                    />

                                    {closure.alternativeRoute.coordinates.map((coordinate, index) => (
                                        <Marker
                                            key={`${coordinate.lat}-${coordinate.lng}-${index}`}
                                            position={coordinate}
                                            label={{
                                                text: `${index + 1}`,
                                                color: '#fff',
                                                fontWeight: 'bold',
                                            }}
                                            icon={{
                                                path: google.maps.SymbolPath.CIRCLE,
                                                scale: 12,
                                                fillColor: '#10b981',
                                                fillOpacity: 1,
                                                strokeColor: '#fff',
                                                strokeWeight: 2,
                                            }}
                                            title={`Umfahrung · Punkt ${index + 1}`}
                                        />
                                    ))}
                                </GoogleMap>
                            </div>
                        )}

                        {closure.alternativeRoute?.coordinates && closure.alternativeRoute.coordinates.length > 0 && (
                            <div className='rounded-xl bg-pavio-primary/5 px-4 py-3 text-sm text-pavio-muted'>
                                    <span className='block'>
                                        <strong className='text-pavio-text'>Route:</strong>{' '}
                                        {closure.alternativeRoute.coordinates.length} Punkt{closure.alternativeRoute.coordinates.length === 1 ? '' : 'e'}
                                    </span>
                            </div>
                        )}

                        <article className='rounded-2xl border border-pavio-border bg-[#fbfafc] p-5'>
                            <p className='text-xs font-black uppercase tracking-[0.08em] text-pavio-muted'>
                                Beschreibung
                            </p>
                            <p className='mt-3 whitespace-pre-line text-sm font-medium leading-6 text-[#5d5669]'>
                                {closure.alternativeRoute?.description || 'Keine Beschreibung vorhanden.'}
                            </p>
                        </article>
                    </section>
                )}
            </section>
        </section>
    )
}