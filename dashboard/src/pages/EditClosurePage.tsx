/**
 * @fileoverview Formular zum Bearbeiten einer bestehenden Sperre.
 *
 * Lädt eine existierende Sperre und ermöglicht das Bearbeiten
 * aller Felder inkl. Hinzufügen/Entfernen von Fotos.
 *
 * @module pages/EditClosurePage
 */

import {type FormEvent, useEffect, useState} from 'react'
import {doc, getDoc, Timestamp, updateDoc} from 'firebase/firestore'
import {getDownloadURL, ref, uploadBytes} from 'firebase/storage'
import ngeohash from 'ngeohash'
import {useNavigate, useParams} from 'react-router-dom'
import {z} from 'zod'
import ClosurePhotoUpload, {type ClosurePhotoFile} from '../components/form/photo_upload/ClosurePhotoUpload.tsx'
import {auth, db, storage} from '../firebase/firebase'
import ClosureLocationMap, {type ClosureLocationValue} from "../components/ui/closure_location/ClosureLocationMap.tsx";
import AlternativeRouteSection, {
    type AlternativeRouteValue
} from "../components/ui/alternative_route/AlternativeRouteSection.tsx";
import {type ClosureType, closureTypeOptions, closureTypes} from "../types/closureTypes.ts";

/**
 * Zod-Validierungsschema für das Bearbeitungsformular.
 * Identisch mit NewClosurePage.
 */
const closureSchema = z
    .object({
        title: z
            .string()
            .trim()
            .min(3, 'Der Titel muss mindestens 3 Zeichen lang sein.'),
        type: z.enum(closureTypes, {
            error: 'Bitte wählen Sie einen Typ aus.',
        }),
        startDate: z
            .string()
            .min(1, 'Bitte geben Sie einen Startzeitpunkt ein.'),
        endDate: z
            .string()
            .min(1, 'Bitte geben Sie einen Endzeitpunkt ein.'),
        description: z
            .string()
            .trim()
            .min(10, 'Die Beschreibung muss mindestens 10 Zeichen lang sein.'),
        affectedModes: z
            .array(z.enum(['car', 'bike', 'walk']))
            .min(1, 'Bitte wählen Sie mindestens einen Verkehrsmodus aus.'),
        location: z.object({
            geometryType: z.enum(['point', 'line', 'polygon']),
            latitude: z.number({
                error: 'Bitte markieren Sie einen Ort auf der Karte.',
            }),
            longitude: z.number({
                error: 'Bitte markieren Sie einen Ort auf der Karte.',
            }),
            address: z.string(),
            coordinates: z
                .array(z.object({
                    lat: z.number(),
                    lng: z.number(),
                }))
                .min(1, 'Bitte markieren Sie einen Ort auf der Karte.'),
        }),
        alternativeRoute: z.object({
            enabled: z.boolean(),
            description: z.string(),
            coordinates: z.array(z.object({
                lat: z.number(),
                lng: z.number(),
            })),
        }),
    })
    .refine((data) => data.location.address.trim().length > 0, {
        message: 'Bitte wählen Sie eine Adresse über die Suche aus.',
        path: ['location'],
    })
    .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
        message: 'Das Ende muss nach dem Start liegen.',
        path: ['endDate'],
    })
    .refine((data) => {
        if (data.location.geometryType === 'line') {
            return data.location.coordinates.length >= 2
        }
        return true
    }, {
        message: 'Für ein Straßenstück müssen mindestens zwei Punkte gesetzt werden.',
        path: ['location'],
    })
    .refine((data) => {
        if (data.location.geometryType === 'polygon') {
            return data.location.coordinates.length >= 3
        }
        return true
    }, {
        message: 'Für eine Fläche müssen mindestens drei Punkte gesetzt werden.',
        path: ['location'],
    })
    .refine((data) => {
        return !(data.alternativeRoute.enabled && data.alternativeRoute.description.trim().length < 10);
    }, {
        message: 'Die Beschreibung der Umfahrung muss mindestens 10 Zeichen lang sein.',
        path: ['alternativeRoute'],
    })

/** Typ der validierten Formulardaten */
type ClosureFormData = z.infer<typeof closureSchema>

/** Typ für feldspezifische Fehlermeldungen */
type FieldErrors = Partial<Record<keyof ClosureFormData | 'location' | 'photos' | 'alternativeRoute', string>>

/**
 * Struktur einer existierenden Sperre aus Firestore.
 */
type ExistingClosure = {
    id: string
    title: string
    type: ClosureType
    description: string
    startDate: Timestamp
    endDate: Timestamp
    createdBy: string
    affectedModes?: string[]
    geometryType?: 'point' | 'line' | 'polygon'
    latitude?: number
    longitude?: number
    address?: string
    coordinates?: {
        lat: number
        lng: number
    }[]
    photoUrls?: string[]
    alternativeRoute?: {
        description: string
        coordinates: {
            lat: number
            lng: number
        }[]
        verifiedByMunicipality?: boolean
    } | null
}

/**
 * Konvertiert Firestore Timestamp zu datetime-local Input-Wert.
 *
 * @param timestamp - Firestore Timestamp
 * @returns ISO-String im Format "YYYY-MM-DDTHH:mm"
 */
const toDateTimeLocalValue = (timestamp: Timestamp) => {
    const date = timestamp.toDate()
    const timezoneOffset = date.getTimezoneOffset() * 60000
    const localDate = new Date(date.getTime() - timezoneOffset)

    return localDate.toISOString().slice(0, 16)
}

/**
 * Bearbeitungsseite für bestehende Sperren.
 *
 * Features:
 * - Lädt existierende Sperre aus Firestore
 * - Berechtigungsprüfung (nur eigene Sperren)
 * - Alle Felder sind bearbeitbar
 * - Bestehende Fotos können entfernt werden
 * - Neue Fotos können hinzugefügt werden
 * - Aktualisiert nur geänderte Felder
 *
 * @returns Die Sperren-Bearbeitungsseite
 */
export function EditClosurePage() {
    const {closureId} = useParams()
    const navigate = useNavigate()

    // Formular-State
    const [title, setTitle] = useState<string>('')
    const [type, setType] = useState<ClosureType | ''>('')
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [affectedModes, setAffectedModes] = useState<string[]>(['car'])
    const [photos, setPhotos] = useState<ClosurePhotoFile[]>([])
    /** URLs der bereits gespeicherten Fotos */
    const [existingPhotoUrls, setExistingPhotoUrls] = useState<string[]>([])
    const [location, setLocation] = useState<ClosureLocationValue>({
        geometryType: 'point',
        latitude: null,
        longitude: null,
        address: '',
        coordinates: [],
    })
    const [alternativeRoute, setAlternativeRoute] = useState<AlternativeRouteValue>({
        enabled: false,
        description: '',
        coordinates: [],
    })

    // UI-State
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
    const [successMessage, setSuccessMessage] = useState<string>('')
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
    const [loadErrorMessage, setLoadErrorMessage] = useState<string>('')

    /**
     * Lädt die existierende Sperre und befüllt das Formular.
     */
    useEffect(() => {
        const loadClosure = async () => {
            if (!closureId) {
                setLoadErrorMessage('Die Sperre konnte nicht gefunden werden.')
                setIsLoading(false)
                return
            }

            const currentUser = auth.currentUser

            if (!currentUser) {
                setLoadErrorMessage('Sie müssen eingeloggt sein, um diese Sperre zu bearbeiten.')
                setIsLoading(false)
                return
            }

            try {
                const closureDocument = await getDoc(doc(db, 'closures', closureId))

                if (!closureDocument.exists()) {
                    setLoadErrorMessage('Diese Sperre existiert nicht oder wurde gelöscht.')
                    setIsLoading(false)
                    return
                }

                const loadedClosure = {
                    id: closureDocument.id,
                    ...closureDocument.data(),
                } as ExistingClosure

                // Berechtigungsprüfung
                if (loadedClosure.createdBy !== currentUser.uid) {
                    setLoadErrorMessage('Sie haben keine Berechtigung, diese Sperre zu bearbeiten.')
                    setIsLoading(false)
                    return
                }

                // Formular mit geladenen Daten befüllen
                setTitle(loadedClosure.title)
                setType(loadedClosure.type)
                setStartDate(toDateTimeLocalValue(loadedClosure.startDate))
                setEndDate(toDateTimeLocalValue(loadedClosure.endDate))
                setDescription(loadedClosure.description)
                setAffectedModes(loadedClosure.affectedModes ?? ['car'])
                setExistingPhotoUrls(loadedClosure.photoUrls ?? [])
                setLocation({
                    geometryType: loadedClosure.geometryType ?? 'point',
                    latitude: loadedClosure.latitude ?? null,
                    longitude: loadedClosure.longitude ?? null,
                    address: loadedClosure.address ?? '',
                    coordinates: loadedClosure.coordinates ?? [],
                })
                setAlternativeRoute({
                    enabled: loadedClosure.alternativeRoute !== null && loadedClosure.alternativeRoute !== undefined,
                    description: loadedClosure.alternativeRoute?.description ?? '',
                    coordinates: loadedClosure.alternativeRoute?.coordinates ?? [],
                })
                setLoadErrorMessage('')
            } catch (error) {
                console.error('Fehler beim Laden der Sperre:', error)
                setLoadErrorMessage('Die Sperre konnte nicht geladen werden.')
            } finally {
                setIsLoading(false)
            }
        }

        void loadClosure()
    }, [closureId])

    /**
     * Erstellt einen Storage-sicheren Dateinamen.
     */
    const createStorageSafeFileName = (fileName: string) => {
        const fileExtension = fileName.split('.').pop() ?? 'jpg'
        const sanitizedBaseName = fileName
            .replace(/\.[^/.]+$/, '')
            .toLowerCase()
            .replace(/[^a-z0-9-_]+/g, '-')
            .replace(/(^-|-$)/g, '')

        return `${sanitizedBaseName || 'foto'}-${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExtension}`
    }

    /**
     * Togglet einen Verkehrsmodus.
     */
    const toggleAffectedMode = (mode: 'car' | 'bike' | 'walk') => {
        setAffectedModes((currentModes) => {
            if (currentModes.includes(mode)) {
                return currentModes.filter((currentMode) => currentMode !== mode)
            }
            return [...currentModes, mode]
        })
    }

    /**
     * Entfernt ein bestehendes Foto aus der Liste.
     * Das tatsächliche Löschen aus dem Storage erfolgt erst beim Speichern.
     *
     * @param photoUrl - URL des zu entfernenden Fotos
     */
    const removeExistingPhoto = (photoUrl: string) => {
        setExistingPhotoUrls((currentPhotoUrls) =>
            currentPhotoUrls.filter((currentPhotoUrl) => currentPhotoUrl !== photoUrl)
        )
    }

    /**
     * Verarbeitet die Formularübermittlung.
     * Lädt neue Fotos hoch und aktualisiert das Firestore-Dokument.
     */
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setFieldErrors({})
        setSuccessMessage('')

        // Validierung
        const validationResult = closureSchema.safeParse({
            title,
            type,
            startDate,
            endDate,
            description,
            affectedModes,
            location,
            alternativeRoute,
        })

        if (!validationResult.success) {
            const formattedErrors = validationResult.error.flatten().fieldErrors

            setFieldErrors({
                title: formattedErrors.title?.[0],
                type: formattedErrors.type?.[0],
                startDate: formattedErrors.startDate?.[0],
                endDate: formattedErrors.endDate?.[0],
                description: formattedErrors.description?.[0],
                affectedModes: formattedErrors.affectedModes?.[0],
                location: formattedErrors.location?.[0],
                alternativeRoute: formattedErrors.alternativeRoute?.[0],
            })

            return
        }

        if (!closureId) {
            setFieldErrors({
                location: 'Die Sperre konnte nicht gefunden werden.',
            })
            return
        }

        setIsSubmitting(true)

        try {
            const currentUser = auth.currentUser

            if (!currentUser) {
                setFieldErrors({
                    location: 'Sie müssen eingeloggt sein, um eine Sperre zu speichern.',
                })
                return
            }

            const data = validationResult.data
            const geohash = ngeohash.encode(data.location.latitude, data.location.longitude)

            // Neue Fotos hochladen
            const uploadedPhotoUrls = await Promise.all(
                photos.map(async (photo) => {
                    const storagePath = `closures/${closureId}/photos/${createStorageSafeFileName(photo.file.name)}`
                    const photoStorageRef = ref(storage, storagePath)

                    await uploadBytes(photoStorageRef, photo.file, {
                        contentType: photo.file.type,
                    })

                    return getDownloadURL(photoStorageRef)
                }),
            )

            // Dokument aktualisieren
            await updateDoc(doc(db, 'closures', closureId), {
                title: data.title,
                type: data.type,
                description: data.description,
                startDate: Timestamp.fromDate(new Date(data.startDate)),
                endDate: Timestamp.fromDate(new Date(data.endDate)),
                latitude: data.location.latitude,
                longitude: data.location.longitude,
                geohash,
                affectedModes: data.affectedModes,
                geometryType: data.location.geometryType,
                coordinates: data.location.coordinates,
                address: data.location.address,
                // Bestehende + neue Fotos kombinieren
                photoUrls: [...existingPhotoUrls, ...uploadedPhotoUrls],
                alternativeRoute: data.alternativeRoute.enabled ? {
                    description: data.alternativeRoute.description,
                    coordinates: data.alternativeRoute.coordinates,
                    verifiedByMunicipality: true,
                } : null,
                updatedAt: Timestamp.now(),
            })

            // Aufräumen und State aktualisieren
            photos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl))
            setPhotos([])
            setExistingPhotoUrls((currentPhotoUrls) => [...currentPhotoUrls, ...uploadedPhotoUrls])
            setSuccessMessage('Sperre wurde erfolgreich aktualisiert.')
        } catch (error) {
            console.error('Fehler beim Aktualisieren der Sperre:', error)
            setFieldErrors({
                location: 'Die Sperre konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.',
            })
        } finally {
            setIsSubmitting(false)
        }
    }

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

    if (loadErrorMessage) {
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
                        {loadErrorMessage}
                    </p>
                </section>
            </section>
        )
    }

    return (
        <section className='grid gap-6'>
            <div className='flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
                <div>
                    <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                        Sperre bearbeiten
                    </p>
                    <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                        {title || 'Sperre'}
                    </h1>
                </div>

                <div className='flex flex-wrap gap-3'>
                    <button
                        className='rounded-xl border border-pavio-border bg-white px-5 py-3.5 font-bold text-[#5d5669] transition hover:bg-[#fbfafc]'
                        type='button'
                        onClick={() => navigate(`/sperren/${closureId}`)}
                    >
                        Abbrechen
                    </button>

                    <button
                        className='rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover'
                        type='button'
                        onClick={() => navigate(`/sperren/${closureId}`)}
                    >
                        Details anzeigen
                    </button>
                </div>
            </div>

            <section
                className='rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <form className='grid gap-8' onSubmit={handleSubmit}>
                    <ClosureLocationMap value={location}
                                        mode='write'
                                        onChange={setLocation}
                                        errorMessage={fieldErrors.location}
                                        title={title || 'Sperre'}/>

                    <div className='grid gap-5'>
                        <div>
                            <h2 className='text-xl font-black text-pavio-text'>
                                2. Details
                            </h2>
                            <p className='mt-1 text-sm text-pavio-muted'>
                                Bearbeiten Sie Beschreibung, Zeitraum und weitere Angaben.
                            </p>
                        </div>

                        <div className='grid gap-5 md:grid-cols-2'>
                            <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                Titel
                                <input
                                    className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                    placeholder='z.B. Wechselweise Anhaltungen, Bauarbeiten'
                                    value={title}
                                    onChange={(event) => setTitle(event.target.value)}
                                />
                                {fieldErrors.title && (
                                    <span className='text-sm font-medium text-red-600'>{fieldErrors.title}</span>
                                )}
                            </label>

                            <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                Typ
                                <select
                                    className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                    value={type}
                                    onChange={(event) => setType(event.target.value as ClosureType)}>
                                    <option value='' disabled>
                                        Typ auswählen
                                    </option>
                                    {
                                        closureTypeOptions.map((closureType) => (
                                            <option key={closureType.value} value={closureType.value}>
                                                {closureType.label}
                                            </option>
                                        ))
                                    }
                                </select>

                                {
                                    fieldErrors.type && (
                                        <span className='text-sm font-medium text-red-600'>{fieldErrors.type}</span>
                                    )
                                }
                            </label>

                            <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                Start
                                <input
                                    className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                    type='datetime-local'
                                    value={startDate}
                                    onChange={(event) => setStartDate(event.target.value)}
                                />
                                {fieldErrors.startDate && (
                                    <span className='text-sm font-medium text-red-600'>{fieldErrors.startDate}</span>
                                )}
                            </label>

                            <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                Ende
                                <input
                                    className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                    type='datetime-local'
                                    value={endDate}
                                    onChange={(event) => setEndDate(event.target.value)}
                                />
                                {fieldErrors.endDate && (
                                    <span className='text-sm font-medium text-red-600'>{fieldErrors.endDate}</span>
                                )}
                            </label>
                        </div>

                        <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                            Beschreibung
                            <textarea
                                className='min-h-32 w-full resize-y rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                placeholder='Kurze Beschreibung der Sperre...'
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                            />
                            {fieldErrors.description && (
                                <span className='text-sm font-medium text-red-600'>{fieldErrors.description}</span>
                            )}
                        </label>

                        <fieldset
                            className='flex flex-col gap-4 rounded-xl border border-pavio-border p-4 sm:flex-row sm:items-center'>
                            <legend className='px-1 text-sm font-bold text-[#5d5669]'>
                                Betroffene Verkehrsmodi
                            </legend>

                            <label className='flex items-center gap-2 text-sm font-semibold text-[#5d5669]'>
                                <input
                                    className='h-4 w-4 accent-pavio-primary'
                                    type='checkbox'
                                    checked={affectedModes.includes('car')}
                                    onChange={() => toggleAffectedMode('car')}
                                />
                                Auto
                            </label>

                            <label className='flex items-center gap-2 text-sm font-semibold text-[#5d5669]'>
                                <input
                                    className='h-4 w-4 accent-pavio-primary'
                                    type='checkbox'
                                    checked={affectedModes.includes('bike')}
                                    onChange={() => toggleAffectedMode('bike')}
                                />
                                Fahrrad
                            </label>

                            <label className='flex items-center gap-2 text-sm font-semibold text-[#5d5669]'>
                                <input
                                    className='h-4 w-4 accent-pavio-primary'
                                    type='checkbox'
                                    checked={affectedModes.includes('walk')}
                                    onChange={() => toggleAffectedMode('walk')}
                                />
                                Fußgänger
                            </label>
                        </fieldset>

                        {fieldErrors.affectedModes && (
                            <span className='text-sm font-medium text-red-600'>
                                {fieldErrors.affectedModes}
                            </span>
                        )}

                        {existingPhotoUrls.length > 0 && (
                            <section className='grid gap-4'>
                                <div>
                                    <h2 className='text-xl font-black text-pavio-text'>
                                        Bestehende Fotos
                                    </h2>
                                    <p className='mt-1 text-sm text-pavio-muted'>
                                        Entfernte Fotos werden nach dem Speichern nicht mehr angezeigt.
                                    </p>
                                </div>

                                <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                                    {existingPhotoUrls.map((photoUrl) => (
                                        <article
                                            className='overflow-hidden rounded-2xl border border-pavio-border bg-white'
                                            key={photoUrl}
                                        >
                                            <img
                                                className='h-44 w-full object-cover'
                                                src={photoUrl}
                                                alt='Bestehendes Foto der Sperre'
                                            />

                                            <div className='p-3'>
                                                <button
                                                    className='rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100'
                                                    type='button'
                                                    onClick={() => removeExistingPhoto(photoUrl)}
                                                >
                                                    Entfernen
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        )}

                        <ClosurePhotoUpload value={photos}
                                            onChange={setPhotos}
                                            errorMessage={fieldErrors.photos}/>

                        <AlternativeRouteSection value={alternativeRoute}
                                                 onChange={setAlternativeRoute}
                                                 errorMessage={fieldErrors.alternativeRoute}
                                                 closureCenter={location.latitude && location.longitude ? {
                                                     lat: location.latitude,
                                                     lng: location.longitude,
                                                 } : null}/>

                        {successMessage && (
                            <p className='rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700'>
                                {successMessage}
                            </p>
                        )}

                        <button
                            className='w-fit rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
                            type='submit'
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Speichert...' : 'Änderungen speichern'}
                        </button>
                    </div>
                </form>
            </section>
        </section>
    )
}