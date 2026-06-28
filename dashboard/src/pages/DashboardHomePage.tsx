/**
 * @fileoverview Dashboard-Startseite mit Statistiken und Übersicht.
 *
 * Zeigt eine Zusammenfassung der Sperren der Gemeinde an,
 * inklusive Statistik-Karten und einer Liste der letzten Einträge.
 *
 * @module pages/DashboardHomePage
 */

import {collection, doc, getDoc, onSnapshot, query, Timestamp, where, QueryConstraint} from 'firebase/firestore'
import {useEffect, useMemo, useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {auth, db} from '../firebase/firebase'

/**
 * Mögliche Sperrentypen für die Statistik-Berechnung.
 */
type ClosureType =
    | 'construction'
    | 'maintenance'
    | 'alternating_traffic'
    | 'road_closure'
    | 'traffic_lights'
    | 'congestion'
    | 'event'
    | 'market'
    | 'procession'
    | 'hazard'
    | 'other'

/**
 * Struktur eines Sperreneintrags für die Übersichtsliste.
 */
interface ClosureItem {
    /** Eindeutige Firestore-Dokument-ID */
    id: string
    /** Titel der Sperre */
    title: string
    /** Typ der Sperre */
    type: ClosureType
    /** Startzeitpunkt (kann null sein) */
    startDate: Date | null
    /** Endzeitpunkt (kann null sein) */
    endDate: Date | null
    /** Erstellungszeitpunkt */
    createdAt: Date | null
}

/** Mapping von Sperrentyp zu deutschem Label */
const TYPE_LABELS: Record<ClosureType, string> = {
    construction: 'Baustelle',
    maintenance: 'Wartung',
    alternating_traffic: 'Wechselverkehr',
    road_closure: 'Straßensperre',
    traffic_lights: 'Ampelregelung',
    congestion: 'Stau',
    event: 'Veranstaltung',
    market: 'Markt',
    procession: 'Umzug',
    hazard: 'Gefahr',
    other: 'Hinweis',
}

/** Sperrentypen, die als Events zählen */
const EVENT_TYPES: ClosureType[] = ['event', 'market', 'procession']

/** Sperrentypen, die als Hinweise/Gefahren zählen */
const NOTICE_TYPES: ClosureType[] = ['hazard', 'other']

/**
 * Konvertiert Firestore Timestamp zu Date.
 *
 * @param value - Firestore Timestamp oder Date
 * @returns Date-Objekt oder null
 */
const toDate = (value: unknown): Date | null => {
    if (value instanceof Timestamp) return value.toDate()
    if (value instanceof Date) return value
    if (value && typeof value === 'object' && 'toDate' in value) return (value as Timestamp).toDate()
    return null
}

/** Formatter für deutsches Datumsformat */
const dateFormatter = new Intl.DateTimeFormat('de-AT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
})

/**
 * Formatiert einen Zeitraum als lesbare Zeichenkette.
 *
 * @param start - Startdatum
 * @param end - Enddatum
 * @returns Formatierter Zeitraum-String
 */
const formatRange = (start: Date | null, end: Date | null): string => {
    if (start && end) return `${dateFormatter.format(start)} – ${dateFormatter.format(end)}`
    if (start) return dateFormatter.format(start)
    return 'Kein Datum'
}

/**
 * Dashboard-Startseite mit Statistiken und Übersicht.
 *
 * Features:
 * - Echtzeit-Updates via Firestore Snapshot Listener
 * - Statistik-Karten: Aktive Sperren, Geplant, Events, Hinweise
 * - Liste der 5 neuesten Einträge
 * - Lädt Gemeindenamen aus Custom Claims
 * - Quick-Action Button für neue Sperre
 *
 * @returns Die Dashboard-Startseite
 */
const DashboardHomePage = () => {

    const navigate = useNavigate()

    /** Name der Gemeinde aus Firestore */
    const [gemeindeName, setGemeindeName] = useState('')
    /** Alle Sperren des aktuellen Benutzers */
    const [closures, setClosures] = useState<ClosureItem[]>([])
    /** Ladezustand */
    const [isLoading, setIsLoading] = useState(true)

    /**
     * Lädt den Gemeindenamen aus dem municipality-Dokument.
     * Die gemeindeId wird aus dem Firebase Custom Claim ausgelesen.
     */
    useEffect(() => {
        const loadName = async () => {
            const user = auth.currentUser
            if (!user) return

            // Custom Claim auslesen (evtl. mit Force-Refresh)
            let tokenResult = await user.getIdTokenResult()
            let gid = tokenResult.claims.gemeindeId as string | undefined

            if (!gid) {
                tokenResult = await user.getIdTokenResult(true)
                gid = tokenResult.claims.gemeindeId as string | undefined
            }

            if (!gid) return

            // Gemeindedaten laden
            const snap = await getDoc(doc(db, 'municipality', gid))

            if (snap.exists() && typeof snap.data().name === 'string') {
                setGemeindeName(snap.data().name as string)
            }
        }

        void loadName()
    }, [])

    /**
     * Lädt Sperren der eigenen Gemeinde live.
     * Verwendet Firestore Snapshot Listener für Echtzeit-Updates.
     */
    useEffect(() => {
        const user = auth.currentUser

        if (!user) {
            setIsLoading(false)
            return
        }

        const queryConstraints: QueryConstraint[] = [
            where('createdBy', '==', user.uid),
        ]

        const closuresQuery = query(collection(db, 'closures'), ...queryConstraints)

        // Snapshot Listener für Echtzeit-Updates
        const unsubscribe = onSnapshot(closuresQuery, (snap) => {
            const items = snap.docs.map((d) => {
                const data = d.data()
                return {
                    id: d.id,
                    title: typeof data.title === 'string' ? data.title : 'Sperre',
                    type: (data.type ?? 'other') as ClosureType,
                    startDate: toDate(data.startDate),
                    endDate: toDate(data.endDate),
                    createdAt: toDate(data.createdAt),
                }
            })
            setClosures(items)
            setIsLoading(false)
        }, () => {
            setIsLoading(false)
        })

        return () => unsubscribe()
    }, [])

    /**
     * Berechnet Statistiken aus den Sperrendaten.
     */
    const stats = useMemo(() => {
        const now = new Date()
        const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

        /** Prüft ob eine Sperre aktuell aktiv ist */
        const isActive = (c: ClosureItem) =>
            c.startDate && c.endDate && c.startDate <= now && c.endDate >= now

        /** Prüft ob eine Sperre in der Zukunft geplant ist */
        const isPlanned = (c: ClosureItem) => c.startDate && c.startDate > now

        /** Prüft ob ein Event diese Woche stattfindet */
        const isEventThisWeek = (c: ClosureItem) =>
            EVENT_TYPES.includes(c.type)
            && c.startDate && c.endDate
            && c.startDate <= weekEnd && c.endDate >= now

        /** Prüft ob ein Hinweis/Gefahr noch offen ist */
        const isOpenNotice = (c: ClosureItem) =>
            NOTICE_TYPES.includes(c.type) && (!c.endDate || c.endDate >= now)

        return {
            active: closures.filter(isActive).length,
            planned: closures.filter(isPlanned).length,
            eventsThisWeek: closures.filter(isEventThisWeek).length,
            openNotices: closures.filter(isOpenNotice).length,
        }
    }, [closures])

    /**
     * Die 5 neuesten Sperren, sortiert nach Erstellungsdatum.
     */
    const recentClosures = useMemo(() => {
        return [...closures]
            .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
            .slice(0, 5)
    }, [closures])

    /** Konfiguration der Statistik-Karten */
    const statCards: { label: string; value: number }[] = [
        {label: 'Aktive Sperren', value: stats.active},
        {label: 'Geplante Sperren', value: stats.planned},
        {label: 'Events diese Woche', value: stats.eventsThisWeek},
        {label: 'Gefahren & Hinweise', value: stats.openNotices},
    ]

    return (
        <section className='grid gap-6'>
            {/* Header mit Gemeindename und Quick-Action */}
            <div className='flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
                <div>
                    <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                        {gemeindeName || 'Gemeinde'}
                    </p>
                    <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                        Übersicht
                    </h1>
                </div>

                <button
                    className='rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover'
                    type='button'
                    onClick={() => navigate('/sperren/neu')}>
                    Neue Sperre
                </button>
            </div>

            {/* Statistik-Karten */}
            <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-4'>
                {
                    statCards.map((card) => (
                        <article key={card.label}
                                 className='grid gap-2 rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                            <span className='text-sm font-bold text-pavio-muted'>{card.label}</span>
                            <strong className='text-4xl leading-none text-pavio-primary'>
                                {isLoading ? '–' : card.value}
                            </strong>
                        </article>
                    ))
                }
            </div>

            {/* Liste der letzten Einträge */}
            <section
                className='rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <h2 className='mb-4 text-2xl font-bold text-pavio-text'>
                    Aktuelle Einträge
                </h2>

                {
                    isLoading ? (
                        <p className='text-pavio-muted'>Lade Einträge...</p>
                    ) : recentClosures.length === 0 ? (
                        <p className='text-pavio-muted'>
                            Noch keine Sperren eingetragen. Lege mit „Neue Sperre eintragen" los.
                        </p>
                    ) : (
                        <ul className='grid gap-2'>
                            {
                                recentClosures.map((closure) => (
                                    <li key={closure.id}
                                        className='flex w-full items-center justify-between gap-4 rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-left transition hover:border-pavio-primary hover:bg-pavio-primary/5'>
                                        <span className='min-w-0'>
                                            <span className='block truncate font-bold text-pavio-text'>
                                                {closure.title}
                                            </span>

                                            <span className='block text-sm text-pavio-muted'>
                                                {formatRange(closure.startDate, closure.endDate)}
                                            </span>

                                            <span
                                                className='shrink-0 rounded-lg bg-pavio-primary/10 px-3 py-1 text-xs font-bold text-pavio-primary'>
                                                {TYPE_LABELS[closure.type] ?? 'Hinweis'}
                                            </span>
                                        </span>
                                    </li>
                                ))
                            }
                        </ul>
                    )
                }
            </section>
        </section>
    )
}

export default DashboardHomePage