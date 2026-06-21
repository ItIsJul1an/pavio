import imageCompression from 'browser-image-compression'
import {type ChangeEvent, type DragEvent, useMemo, useRef, useState} from 'react'

export type ClosurePhotoFile = {
    id: string
    file: File
    previewUrl: string
    originalSize: number
    compressedSize: number
}

interface ClosurePhotoUploadProps {
    value: ClosurePhotoFile[]
    onChange: (photos: ClosurePhotoFile[]) => void
    errorMessage?: string
    maxFiles?: number
}

const ClosurePhotoUpload = ({
                                value,
                                onChange,
                                errorMessage,
                                maxFiles = 6,
                            }: ClosurePhotoUploadProps) => {

    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const [isDragging, setIsDragging] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)
    const [localErrorMessage, setLocalErrorMessage] = useState<string>('')

    const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp']

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024 * 1024) {
            return `${Math.round(bytes / 1024)} KB`
        }

        return `${(bytes / 1024 / 1024).toFixed(1)} MB`
    }

    const createPhotoId = () => {
        if (crypto.randomUUID) {
            return crypto.randomUUID()
        }

        return `${Date.now()}-${Math.random().toString(36).slice(2)}`
    }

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

    const remainingSlots = useMemo(() => {
        return Math.max(maxFiles - value.length, 0)
    }, [maxFiles, value.length])

    const processFiles = async (files: File[]) => {
        setLocalErrorMessage('')

        if (remainingSlots <= 0) {
            setLocalErrorMessage(`Es können maximal ${maxFiles} Fotos hinzugefügt werden.`)
            return
        }

        const imageFiles = files.filter((file) => acceptedImageTypes.includes(file.type))

        if (imageFiles.length !== files.length) {
            setLocalErrorMessage('Es sind nur Bilder im Format JPG, PNG oder WebP erlaubt.')
        }

        const filesToProcess = imageFiles.slice(0, remainingSlots)

        if (filesToProcess.length === 0) {
            return
        }

        setIsProcessing(true)

        try {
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

            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? [])
        await processFiles(files)
    }

    const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = () => {
        setIsDragging(false)
    }

    const handleDrop = async (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault()
        setIsDragging(false)

        const files = Array.from(event.dataTransfer.files)
        await processFiles(files)
    }

    const removePhoto = (photoId: string) => {
        const photoToRemove = value.find((photo) => photo.id === photoId)

        if (photoToRemove) {
            URL.revokeObjectURL(photoToRemove.previewUrl)
        }

        onChange(value.filter((photo) => photo.id !== photoId))
    }

    const clearPhotos = () => {
        value.forEach((photo) => URL.revokeObjectURL(photo.previewUrl))
        onChange([])
    }

    return (
        <section className='grid gap-4'>
            <div>
                <h2 className='text-xl font-black text-pavio-text'>
                    3. Fotos hinzufügen (Optional)
                </h2>
                <p className='mt-1 text-sm text-pavio-muted'>
                    Laden Sie optional Fotos zur Sperre hoch. Die Bilder werden vor dem Upload automatisch verkleinert
                    und komprimiert.
                </p>
            </div>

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
                <input
                    ref={fileInputRef}
                    className='hidden'
                    type='file'
                    accept='image/jpeg,image/png,image/webp'
                    multiple
                    disabled={isProcessing || remainingSlots <= 0}
                    onChange={handleInputChange}
                />

                <div className='grid gap-3'>
                    <span
                        className='mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-pavio-primary/10 text-2xl'>
                        📷
                    </span>

                    <div>
                        <strong className='block text-base text-pavio-text'>
                            Drag-and-Drop oder Foto auswählen
                        </strong>
                        <span className='mt-1 block text-sm text-pavio-muted'>
                            JPG, PNG oder WebP · maximal {maxFiles} Fotos · automatische Komprimierung
                        </span>
                    </div>

                    <span className='mx-auto w-fit rounded-xl bg-pavio-primary px-4 py-2 text-sm font-bold text-white'>
                        {isProcessing ? 'Bilder werden verarbeitet...' : 'Dateien auswählen'}
                    </span>

                    <span className='text-xs font-medium text-pavio-muted'>
                        Noch {remainingSlots} Upload-Platz{remainingSlots === 1 ? '' : 'e'} frei
                    </span>
                </div>
            </label>

            {(errorMessage || localErrorMessage) && (
                <p className='text-sm font-medium text-red-600'>
                    {errorMessage || localErrorMessage}
                </p>
            )}

            {value.length > 0 && (
                <div className='grid gap-3'>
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

                    <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                        {value.map((photo) => (
                            <article
                                key={photo.id}
                                className='overflow-hidden rounded-2xl border border-pavio-border bg-white'
                            >
                                <img
                                    className='h-44 w-full object-cover'
                                    src={photo.previewUrl}
                                    alt='Vorschau des hochgeladenen Fotos'
                                />

                                <div className='grid gap-2 p-3'>
                                    <div className='min-w-0'>
                                        <strong className='block truncate text-sm text-pavio-text'>
                                            {photo.file.name}
                                        </strong>
                                        <span className='block text-xs text-pavio-muted'>
                                            {formatFileSize(photo.originalSize)} → {formatFileSize(photo.compressedSize)}
                                        </span>
                                    </div>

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