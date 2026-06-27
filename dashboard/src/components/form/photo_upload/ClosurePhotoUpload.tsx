/**
 * @fileoverview Drag-and-Drop Foto-Upload-Komponente für Sperren.
 *
 * Ermöglicht das Hochladen mehrerer Bilder mit automatischer
 * Komprimierung vor dem Upload. Unterstützt Drag-and-Drop
 * sowie klassische Dateiauswahl.
 *
 * @module components/form/photo_upload/ClosurePhotoUpload
 */

import imageCompression from 'browser-image-compression'
import {type ChangeEvent, type DragEvent, useMemo, useRef, useState} from 'react'

/**
 * Repräsentiert ein ausgewähltes und komprimiertes Foto.
 */
export type ClosurePhotoFile = {
    /** Eindeutige ID für React Keys */
    id: string
    /** Komprimierte Datei zum Upload */
    file: File
    /** Blob-URL für die Vorschau */
    previewUrl: string
    /** Originalgröße in Bytes */
    originalSize: number
    /** Größe nach Komprimierung in Bytes */
    compressedSize: number
}

/**
 * Props für die ClosurePhotoUpload-Komponente.
 */
interface ClosurePhotoUploadProps {
    /** Aktuelle Liste der ausgewählten Fotos */
    value: ClosurePhotoFile[]
    /** Callback bei Änderung der Fotoliste */
    onChange: (photos: ClosurePhotoFile[]) => void
    /** Externe Fehlermeldung (z.B. von Validierung) */
    errorMessage?: string
    /** Maximale Anzahl erlaubter Fotos */
    maxFiles?: number
}

/**
 * Foto-Upload-Komponente mit Drag-and-Drop und Komprimierung.
 *
 * Features:
 * - Drag-and-Drop Support
 * - Automatische Bildkomprimierung (max. 0.9 MB, 1600px)
 * - Vorschau mit Original- und komprimierter Größe
 * - Unterstützt JPG, PNG und WebP
 * - Maximal konfigurierbare Dateianzahl
 *
 * @param props - Komponenten-Props
 * @returns Die Upload-Komponente mit Vorschau
 *
 * @example
 * const [photos, setPhotos] = useState<ClosurePhotoFile[]>([])
 * <ClosurePhotoUpload value={photos} onChange={setPhotos} maxFiles={6} />
 */
const ClosurePhotoUpload = ({
                                value,
                                onChange,
                                errorMessage,
                                maxFiles = 6,
                            }: ClosurePhotoUploadProps) => {

    /** Ref zum versteckten File-Input */
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    /** Drag-Over-Zustand für visuelles Feedback */
    const [isDragging, setIsDragging] = useState(false)
    /** Lädt gerade Bilder werden verarbeitet */
    const [isProcessing, setIsProcessing] = useState(false)
    /** Lokale Fehlermeldung (z.B.: falsches Format) */
    const [localErrorMessage, setLocalErrorMessage] = useState<string>('')

    /** Erlaubte MIME-Types für Bilder */
    const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp']

    /**
     * Formatiert Bytes in lesbare Größenangabe.
     *
     * @param bytes - Dateigröße in Bytes
     * @returns Formatierter String (KB oder MB)
     *
     * @example
     * formatFileSize(512000)  // => "500 KB"
     * formatFileSize(1572864) // => "1.5 MB"
     */
    const formatFileSize = (bytes: number) => {
        if (bytes < 1024 * 1024) {
            return `${Math.round(bytes / 1024)} KB`
        }

        return `${(bytes / 1024 / 1024).toFixed(1)} MB`
    }

    /**
     * Generiert eine eindeutige ID für Fotos.
     * Verwendet crypto.randomUUID wenn verfügbar, sonst Fallback.
     *
     * @returns Eindeutige ID als String
     */
    const createPhotoId = () => {
        if (crypto.randomUUID) {
            return crypto.randomUUID()
        }

        return `${Date.now()}-${Math.random().toString(36).slice(2)}`
    }

    /**
     * Komprimiert ein Bild auf max. 0.9 MB und 1600px.
     *
     * Verwendet die browser-image-compression Library mit Web Workers
     * für nicht-blockierende Verarbeitung.
     *
     * @param file - Originale Bilddatei
     * @returns Komprimierte Bilddatei als Promise
     */
    const compressImage = async (file: File) => {
        const compressedBlob = await imageCompression(file, {
            maxSizeMB: 0.9,
            maxWidthOrHeight: 1600,
            useWebWorker: true,
            fileType: file.type,
            initialQuality: 0.82,
        })

        return new File(
            [compressedBlob],
            file.name,
            {
                type: compressedBlob.type || file.type,
                lastModified: Date.now(),
            },
        )
    }

    /**
     * Berechnet verbleibende Upload-Slots.
     * Memoisiert für Performance-Optimierung.
     */
    const remainingSlots = useMemo(() => {
        return Math.max(maxFiles - value.length, 0)
    }, [maxFiles, value.length])

    /**
     * Verarbeitet ausgewählte/gedroppte Dateien.
     *
     * Workflow:
     * 1. Prüft ob noch Slots verfügbar sind
     * 2. Filtert ungültige Dateitypen
     * 3. Begrenzt auf verfügbare Slots
     * 4. Komprimiert alle Bilder parallel
     * 5. Erstellt Vorschau-URLs und fügt Fotos hinzu
     *
     * @param files - Array der ausgewählten/gedroppten Dateien
     */
    const processFiles = async (files: File[]) => {
        setLocalErrorMessage('')

        // Prüfen ob noch Platz ist
        if (remainingSlots <= 0) {
            setLocalErrorMessage(`Es können maximal ${maxFiles} Fotos hinzugefügt werden.`)
            return
        }

        // Nur erlaubte Bildformate akzeptieren
        const imageFiles = files.filter((file) => acceptedImageTypes.includes(file.type))

        if (imageFiles.length !== files.length) {
            setLocalErrorMessage('Es sind nur Bilder im Format JPG, PNG oder WebP erlaubt.')
        }

        // Auf verfügbare Slots begrenzen
        const filesToProcess = imageFiles.slice(0, remainingSlots)

        if (filesToProcess.length === 0) return

        setIsProcessing(true)

        try {
            // Alle Bilder parallel komprimieren
            const processedPhotos = await Promise.all(
                filesToProcess.map(async (file) => {
                    const compressedFile = await compressImage(file)

                    return {
                        id: createPhotoId(),
                        file: compressedFile,
                        previewUrl: URL.createObjectURL(compressedFile),
                        originalSize: file.size,
                        compressedSize: compressedFile.size,
                    }
                }),
            )

            onChange([...value, ...processedPhotos])
        } catch (error) {
            console.error('Fehler beim Verarbeiten der Bilder:', error)
            setLocalErrorMessage('Die Bilder konnten nicht verarbeitet werden. Bitte versuchen Sie es erneut.')
        } finally {
            setIsProcessing(false)

            // Input zurücksetzen für erneute Auswahl derselben Datei
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    /**
     * Handler für Dateiauswahl über den File-Input.
     *
     * @param event - Change-Event des File-Inputs
     */
    const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? [])
        await processFiles(files)
    }

    /**
     * Handler für Drag-Over Event.
     * Verhindert Default-Verhalten und aktiviert visuelles Feedback.
     *
     * @param event - DragEvent des Labels
     */
    const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault()
        setIsDragging(true)
    }

    /**
     * Handler für Drag-Leave Event.
     * Deaktiviert visuelles Feedback.
     */
    const handleDragLeave = () => {
        setIsDragging(false)
    }

    /**
     * Handler für Drop Event.
     * Verhindert Default-Verhalten und verarbeitet die gedroppten Dateien.
     *
     * @param event - DragEvent mit den gedroppten Dateien
     */
    const handleDrop = async (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault()
        setIsDragging(false)

        const files = Array.from(event.dataTransfer.files)
        await processFiles(files)
    }

    /**
     * Entfernt ein einzelnes Foto aus der Liste.
     * Gibt auch die Blob-URL frei um Memory Leaks zu vermeiden.
     *
     * @param photoId - ID des zu entfernenden Fotos
     */
    const removePhoto = (photoId: string) => {
        const photoToRemove = value.find((photo) => photo.id === photoId)

        // Blob-URL freigeben
        if (photoToRemove) {
            URL.revokeObjectURL(photoToRemove.previewUrl)
        }

        onChange(value.filter((photo) => photo.id !== photoId))
    }

    /**
     * Entfernt alle Fotos aus der Liste.
     * Gibt alle Blob-URLs frei um Memory Leaks zu vermeiden.
     */
    const clearPhotos = () => {
        value.forEach((photo) => URL.revokeObjectURL(photo.previewUrl))
        onChange([])
    }

    return (
        <section className='grid gap-4'>
            {/* Überschrift und Beschreibung */}
            <div>
                <h2 className='text-xl font-black text-pavio-text'>
                    3. Fotos hinzufügen (Optional)
                </h2>
                <p className='mt-1 text-sm text-pavio-muted'>
                    Laden Sie optional Fotos zur Sperre hoch. Die Bilder werden vor dem Upload automatisch verkleinert
                    und komprimiert.
                </p>
            </div>

            {/* Drag-and-Drop Zone / Upload-Bereich */}
            <label
                className={[
                    'grid min-h-52 cursor-pointer place-items-center rounded-[18px] border-2 border-dashed bg-[#fbfafc] p-6 text-center transition',
                    isDragging
                        ? 'border-pavio-primary bg-pavio-primary/5'
                        : 'border-pavio-border hover:border-pavio-primary hover:bg-pavio-primary/5',
                    errorMessage || localErrorMessage ? 'border-red-400' : '',
                ].join(' ')}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {/* Versteckter File-Input */}
                <input
                    ref={fileInputRef}
                    className='hidden'
                    type='file'
                    accept='image/jpeg,image/png,image/webp'
                    multiple
                    disabled={isProcessing || remainingSlots <= 0}
                    onChange={handleInputChange}
                />

                {/* Upload-UI */}
                <div className='grid gap-3'>
                    {/* Icon */}
                    <span
                        className='mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-pavio-primary/10 text-2xl'>
                        📷
                    </span>

                    {/* Anweisungstext */}
                    <div>
                        <strong className='block text-base text-pavio-text'>
                            Drag-and-Drop oder Foto auswählen
                        </strong>
                        <span className='mt-1 block text-sm text-pavio-muted'>
                            JPG, PNG oder WebP · maximal {maxFiles} Fotos · automatische Komprimierung
                        </span>
                    </div>

                    {/* Action-Button */}
                    <span className='mx-auto w-fit rounded-xl bg-pavio-primary px-4 py-2 text-sm font-bold text-white'>
                        {isProcessing ? 'Bilder werden verarbeitet...' : 'Dateien auswählen'}
                    </span>

                    {/* Verbleibende Slots Anzeige */}
                    <span className='text-xs font-medium text-pavio-muted'>
                        Noch {remainingSlots} Upload-Platz{remainingSlots === 1 ? '' : 'e'} frei
                    </span>
                </div>
            </label>

            {/* Fehlermeldung (extern oder lokal) */}
            {(errorMessage || localErrorMessage) && (
                <p className='text-sm font-medium text-red-600'>
                    {errorMessage || localErrorMessage}
                </p>
            )}

            {/* Foto-Vorschau Liste */}
            {value.length > 0 && (
                <div className='grid gap-3'>
                    {/* Header mit "Alle entfernen" Button */}
                    <div className='flex items-center justify-between gap-3'>
                        <strong className='text-sm text-pavio-text'>
                            Ausgewählte Fotos
                        </strong>

                        <button
                            className='rounded-lg border border-pavio-border bg-white px-3 py-2 text-xs font-bold text-[#5c5467] transition hover:bg-[#f7f5f0]'
                            type='button'
                            onClick={clearPhotos}
                        >
                            Alle entfernen
                        </button>
                    </div>

                    {/* Foto-Karten Grid */}
                    <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                        {value.map((photo) => (
                            <article
                                key={photo.id}
                                className='overflow-hidden rounded-2xl border border-pavio-border bg-white'
                            >
                                {/* Bild-Vorschau */}
                                <img
                                    className='h-44 w-full object-cover'
                                    src={photo.previewUrl}
                                    alt='Vorschau des hochgeladenen Fotos'
                                />

                                {/* Metadaten und Aktionen */}
                                <div className='grid gap-2 p-3'>
                                    <div className='min-w-0'>
                                        {/* Dateiname (gekürzt bei Überlänge) */}
                                        <strong className='block truncate text-sm text-pavio-text'>
                                            {photo.file.name}
                                        </strong>
                                        {/* Größenvergleich: Original → Komprimiert */}
                                        <span className='block text-xs text-pavio-muted'>
                                            {formatFileSize(photo.originalSize)} → {formatFileSize(photo.compressedSize)}
                                        </span>
                                    </div>

                                    {/* Entfernen-Button */}
                                    <button
                                        className='w-fit rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100'
                                        type='button'
                                        onClick={() => removePhoto(photo.id)}
                                    >
                                        Entfernen
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}

export default ClosurePhotoUpload