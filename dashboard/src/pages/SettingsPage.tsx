/**
 * @fileoverview Einstellungsseite für Gemeinde-Stammdaten.
 *
 * Zeigt die offiziellen Gemeindedaten an und ermöglicht das
 * Bearbeiten von Kontaktdaten und zuständiger Abteilung.
 *
 * @module pages/SettingsPage
 */

import {doc, getDoc, serverTimestamp, updateDoc} from 'firebase/firestore'
import {type FormEvent, useEffect, useState} from 'react'
import {auth, db} from '../firebase/firebase'

/**
 * Einstellungsseite für Gemeinde-Daten.
 *
 * Features:
 * - Lädt Gemeindedaten aus dem municipality-Dokument
 * - Zeigt offizielle Stammdaten (Name, PLZ, Bezirk, Bundesland) als Read-Only
 * - Bearbeitbare Felder: Kontakt-E-Mail und zuständige Abteilung
 * - Gemeinde-ID wird aus Firebase Custom Claims geladen
 * - Speichert Änderungen in Firestore mit Timestamp
 *
 * @returns Die Einstellungsseite
 */
const SettingsPage = () => {

    /** Firestore-Dokument-ID der Gemeinde (aus Custom Claims) */
    const [gemeindeId, setGemeindeId] = useState<string | null>(null)

    // Offizielle Stammdaten (Read-Only)
    const [name, setName] = useState('')
    const [bezirk, setBezirk] = useState('')
    const [plz, setPlz] = useState('')
    const [bundesland, setBundesland] = useState('')

    // Bearbeitbare Felder
    /** Öffentliche Kontakt-E-Mail der Gemeinde */
    const [contactEmail, setContactEmail] = useState('')
    /** Zuständige Abteilung (z.B. "Bauamt") */
    const [department, setDepartment] = useState('')

    // UI-State
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [showSuccess, setShowSuccess] = useState(false)

    /**
     * Lädt die Gemeindedaten beim ersten Rendern.
     * Die gemeindeId wird aus dem Firebase Custom Claim ausgelesen.
     */
    useEffect(() => {
        const loadGemeinde = async () => {
            try {
                const user = auth.currentUser

                if (!user) {
                    setErrorMessage('Nicht angemeldet.')
                    return
                }

                // gemeindeId aus Custom Claim laden
                // Falls nicht im Cache, mit Force-Refresh nachladen
                let tokenResult = await user.getIdTokenResult()
                let resolvedId = tokenResult.claims.gemeindeId as string | undefined

                if (!resolvedId) {
                    tokenResult = await user.getIdTokenResult(true)
                    resolvedId = tokenResult.claims.gemeindeId as string | undefined
                }

                if (!resolvedId) {
                    setErrorMessage('Mit diesem Konto ist keine Gemeinde verknüpft.')
                    return
                }

                // Gemeindedaten aus Firestore laden
                const snapshot = await getDoc(doc(db, 'municipality', resolvedId))

                if (!snapshot.exists()) {
                    setErrorMessage('Gemeinde-Daten wurden nicht gefunden.')
                    return
                }

                const data = snapshot.data()

                // State mit geladenen Daten befüllen
                setGemeindeId(resolvedId)
                setName(typeof data.name === 'string' ? data.name : '')
                setBezirk(typeof data.bezirk === 'string' ? data.bezirk : '')
                setPlz(typeof data.plz === 'string' ? data.plz : '')
                setBundesland(typeof data.bundesland === 'string' ? data.bundesland : '')
                setContactEmail(typeof data.contactEmail === 'string' ? data.contactEmail : '')
                setDepartment(typeof data.department === 'string' ? data.department : '')
            } catch {
                setErrorMessage('Fehler beim Laden der Gemeinde-Daten.')
            } finally {
                setIsLoading(false)
            }
        }

        void loadGemeinde()
    }, [])

    /**
     * Speichert die bearbeitbaren Felder in Firestore.
     *
     * @param event - Das Submit-Event des Formulars
     */
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (!gemeindeId) return

        setIsSaving(true)
        setErrorMessage('')
        setShowSuccess(false)

        try {
            await updateDoc(doc(db, 'municipality', gemeindeId), {
                contactEmail: contactEmail.trim(),
                department: department.trim(),
                updatedAt: serverTimestamp(),
            })

            setShowSuccess(true)
        } catch {
            setErrorMessage('Speichern fehlgeschlagen. Bitte erneut versuchen.')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className='grid gap-6'>
            {/* Header */}
            <div>
                <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                    Administration
                </p>
                <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                    Einstellungen
                </h1>
            </div>

            <section
                className='rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>

                {/* Ladezustand */}
                {
                    isLoading ? (
                        <p className='font-semibold text-pavio-muted'>Lade Gemeinde-Daten...</p>
                    ) : !gemeindeId ? (
                        // Fehlerzustand: Keine Gemeinde verknüpft
                        <p className='text-sm font-medium text-red-600'>
                            {errorMessage || 'Gemeinde-Daten nicht verfügbar.'}
                        </p>
                    ) : (
                        <div className='grid gap-6'>
                            {/* Gemeinde-Header mit Logo und Stammdaten */}
                            <div className='flex flex-wrap items-center gap-3 border-b border-pavio-border pb-5'>
                                <div
                                    className='grid h-12 w-12 place-items-center rounded-xl bg-pavio-primary text-lg font-black text-white'>
                                    {name.charAt(0) || 'G'}
                                </div>
                                <div>
                                    <strong className='block text-lg text-pavio-text'>{name}</strong>
                                    <span className='block text-sm text-pavio-muted'>
                                        {[plz, bezirk, bundesland].filter(Boolean).join(' · ')}
                                    </span>
                                </div>
                            </div>

                            {/* Einstellungsformular */}
                            <form className='grid gap-5' onSubmit={handleSubmit}>
                                {/* Gemeindename (Read-Only) */}
                                <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                    Gemeindename
                                    <input
                                        className='w-full rounded-xl border border-pavio-border bg-[#f1eee8] px-4 py-3 text-pavio-muted outline-none'
                                        value={name}
                                        readOnly
                                        disabled/>

                                    <span className='text-xs font-normal text-pavio-muted'>
                                        Offizieller Gemeindename – nicht änderbar.
                                    </span>
                                </label>

                                {/* Kontakt-E-Mail (bearbeitbar) */}
                                <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                    Kontakt-E-Mail
                                    <input
                                        className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                        type='email'
                                        value={contactEmail}
                                        onChange={(event) => {
                                            setContactEmail(event.target.value)
                                            setShowSuccess(false)
                                        }}
                                        placeholder='z.B. bauamt@gemeinde.gv.at'/>
                                    <span className='text-xs font-normal text-pavio-muted'>
                                        Öffentliche Kontaktadresse – unabhängig von der Login-E-Mail.
                                    </span>
                                </label>

                                {/* Zuständige Abteilung (bearbeitbar) */}
                                <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                                    Zuständige Abteilung
                                    <input
                                        className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                                        value={department}
                                        onChange={(event) => {
                                            setDepartment(event.target.value)
                                            setShowSuccess(false)
                                        }}
                                        placeholder='z.B. Bauamt'/>
                                </label>

                                {/* Fehlermeldung */}
                                {
                                    errorMessage && (
                                        <p className='text-sm font-medium text-red-600'>{errorMessage}</p>
                                    )
                                }

                                {/* Erfolgsmeldung */}
                                {
                                    showSuccess && (
                                        <p className='text-sm font-medium text-emerald-600'>
                                            Änderungen gespeichert.
                                        </p>
                                    )
                                }

                                {/* Speichern-Button */}
                                <button
                                    className='w-fit rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
                                    type='submit'
                                    disabled={isSaving}>
                                    {isSaving ? 'Speichern...' : 'Speichern'}
                                </button>
                            </form>
                        </div>
                    )
                }
            </section>
        </section>
    )
}

export default SettingsPage