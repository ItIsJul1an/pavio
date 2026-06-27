/**
 * @fileoverview Formular zum Erstellen einer neuen Sperre.
 *
 * Mehrstufiges Formular mit Standortauswahl auf der Karte,
 * Detaileingaben, Foto-Upload und optionaler Umfahrungsroute.
 *
 * @module pages/NewClosurePage
 */

import {type FormEvent, useEffect, useState} from 'react'
import {addDoc, collection, doc, getDoc, Timestamp, updateDoc} from 'firebase/firestore'
import {getDownloadURL, ref, uploadBytes} from 'firebase/storage'
import ngeohash from 'ngeohash'
import {z} from 'zod'
import ClosurePhotoUpload, {type ClosurePhotoFile} from '../components/form/photo_upload/ClosurePhotoUpload.tsx'
import {auth, db, storage} from '../firebase/firebase'
import ClosureLocationMap, {type ClosureLocationValue} from "../components/ui/closure_location/ClosureLocationMap.tsx";
import AlternativeRouteSection, {
    type AlternativeRouteValue
} from "../components/ui/alternative_route/AlternativeRouteSection.tsx";
import {type ClosureType, closureTypeOptions, closureTypes} from "../types/closureTypes.ts";

/**
 * Zod-Validierungsschema für das Sperrformular.
 *
 * Validiert alle Pflichtfelder und enthält Custom-Refinements für:
 * - Adresse muss ausgefüllt sein
 * - Endzeit muss nach Startzeit liegen
 * - Mindestanzahl Punkte für Linien (2) und Polygone (3)
 * - Mindestlänge der Umfahrungsbeschreibung wenn aktiviert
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
    // Custom Validierungen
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
 * Formular zum Erstellen einer neuen Sperre.
 *
 * Workflow:
 * 1. Standort auf der Karte markieren und Adresse suchen
 * 2. Details eingeben (Titel, Typ, Zeitraum, Beschreibung, Verkehrsmodi)
 * 3. Optional: Fotos hochladen (automatische Komprimierung)
 * 4. Optional: Umfahrungsempfehlung hinzufügen
 * 5. Speichern in Firestore mit Geohash für Geo-Queries
 *
 * Features:
 * - Clientseitige Validierung mit Zod
 * - Automatische Geohash-Berechnung für Geo-Queries
 * - Foto-Upload mit Komprimierung zu Firebase Storage
 * - Gemeinde-Metadaten aus Custom Claims
 * - Formular-Reset nach erfolgreichem Speichern
 *
 * @returns Die Neue-Sperre-Seite
 */
export function NewClosurePage() {

    // Gemeinde-Informationen aus Custom Claims
    const [gemeinde, setGemeinde] = useState<{ id: string; name: string } | null>(null)

    // Formular-State für alle Eingabefelder
    const [title, setTitle] = useState<string>('')
    const [type, setType] = useState<ClosureType | ''>('')
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [affectedModes, setAffectedModes] = useState<string[]>(['car'])
    const [photos, setPhotos] = useState<ClosurePhotoFile[]>([])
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
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

    /**
     * Lädt Gemeindeinformationen aus Firebase Custom Claims.
     */
    useEffect(() => {
        const loadGemeinde = async () => {
            const user = auth.currentUser
            if (!user) return

            let tokenResult = await user.getIdTokenResult()
            let gid = tokenResult.claims.gemeindeId as string | undefined

            if (!gid) {
                tokenResult = await user.getIdTokenResult(true)
                gid = tokenResult.claims.gemeindeId as string | undefined
            }

            if (!gid) return

            const snap = await getDoc(doc(db, 'municipality', gid))

            if (snap.exists() && typeof snap.data().name === 'string') {
                setGemeinde({id: gid, name: snap.data().name as string})
            }
        }

        void loadGemeinde()
    }, [])

    /**
     * Erstellt einen Storage-sicheren Dateinamen für Uploads.
     * Entfernt Sonderzeichen und fügt Timestamp + Random-ID hinzu.
     *
     * @param fileName - Originaler Dateiname
     * @returns Sanitierter Dateiname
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
     * Togglet einen Verkehrsmodus in der Auswahl.
     *
     * @param mode - Der zu togglende Modus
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
     * Verarbeitet die Formularübermittlung.
     *
     * Workflow:
     * 1. Clientseitige Validierung
     * 2. Dokument in Firestore erstellen
     * 3. Fotos zu Firebase Storage hochladen
     * 4. Dokument mit Foto-URLs aktualisieren
     * 5. Formular zurücksetzen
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

            // Geohash für Geo-Queries berechnen
            const geohash = ngeohash.encode(data.location.latitude, data.location.longitude)

            // Dokument erstellen (ohne Fotos)
            const closureDocumentRef = await addDoc(collection(db, 'closures'), {
                title: data.title,
                type: data.type,
                description: data.description,
                startDate: Timestamp.fromDate(new Date(data.startDate)),
                endDate: Timestamp.fromDate(new Date(data.endDate)),
                latitude: data.location.latitude,
                longitude: data.location.longitude,
                geohash,
                source: gemeinde ? `Gemeinde ${gemeinde.name}` : 'Gemeinde-Dashboard',
                gemeindeId: gemeinde?.id ?? null,
                affectedModes: data.affectedModes,
                geometryType: data.location.geometryType,
                coordinates: data.location.coordinates,
                address: data.location.address,
                photoUrls: [],
                alternativeRoute: data.alternativeRoute.enabled ? {
                    description: data.alternativeRoute.description,
                    coordinates: data.alternativeRoute.coordinates,
                    verifiedByMunicipality: true,
                } : null,
                createdBy: currentUser.uid,
                createdByEmail: currentUser.email,
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
            })

            // Fotos hochladen
            const photoUrls = await Promise.all(
                photos.map(async (photo) => {
                    const storagePath = `closures/${closureDocumentRef.id}/photos/${createStorageSafeFileName(photo.file.name)}`
                    const photoStorageRef = ref(storage, storagePath)

                    await uploadBytes(photoStorageRef, photo.file, {
                        contentType: photo.file.type,
                    })

                    return getDownloadURL(photoStorageRef)
                }),
            )

            // Dokument mit Foto-URLs aktualisieren
            if (photoUrls.length > 0) {
                await updateDoc(doc(db, 'closures', closureDocumentRef.id), {
                    photoUrls,
                    updatedAt: Timestamp.now(),
                })
            }

            // Erfolg: Formular zurücksetzen
            setSuccessMessage('Sperre wurde erfolgreich gespeichert.')
            setTitle('')
            setType('')
            setStartDate('')
            setEndDate('')
            setDescription('')
            setAffectedModes(['car'])
            photos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl))
            setPhotos([])
            setLocation({
                geometryType: 'point',
                latitude: null,
                longitude: null,
                address: '',
                coordinates: [],
            })
            setAlternativeRoute({
                enabled: false,
                description: '',
                coordinates: [],
            })
        } catch (error) {
            console.error('Fehler beim Speichern der Sperre:', error)
            setFieldErrors({
                location: 'Die Sperre konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.',
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <section className='grid gap-6'>
            <div>
                <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                    Neue Meldung
                </p>
                <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                    Sperre eintragen
                </h1>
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
                                Beschreiben Sie die Sperre und legen Sie den Zeitraum fest.
                            </p>
                        </div>

                        <div className='grid gap-5 md:grid-cols-2'>
                            <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                Titel
                                <input
                                    className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                    placeholder='z.B. Wechselweise Anhaltungen, Bauarbeiten'
                                    value={title}
                                    onChange={(event) => setTitle(event.target.value)}/>

                                {
                                    fieldErrors.title && (
                                        <span className='text-sm font-medium text-red-600'>{fieldErrors.title}</span>
                                    )
                                }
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

                        {
                            successMessage && (
                                <p className='rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700'>
                                    {successMessage}
                                </p>
                            )
                        }

                        <button
                            className='w-fit rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
                            type='submit'
                            disabled={isSubmitting}>
                            {isSubmitting ? 'Speichert...' : 'Sperre speichern'}
                        </button>
                    </div>
                </form>
            </section>
        </section>
    )
}