import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    onSnapshot,
    orderBy,
    query,
    Timestamp,
    where,
} from 'firebase/firestore'
import {
    type ColumnDef,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    useReactTable,
} from '@tanstack/react-table'
import {deleteObject, ref} from 'firebase/storage'
import {type MouseEvent, useEffect, useMemo, useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {auth, db, storage} from '../firebase/firebase'
import {Edit3, Loader2, Search, Trash2} from "lucide-react";

export function ClosuresPage() {

    type ClosureStatus = 'Aktiv' | 'Geplant' | 'Beendet'

    type ClosureListItem = {
        id: string
        title: string
        type: string
        startDate: Timestamp
        endDate: Timestamp
        createdBy: string
        createdByEmail?: string
        address?: string
        photoUrls?: string[]
    }

    const typeLabels: Record<string, string> = {
        construction: 'Baustelle',
        event: 'Veranstaltung',
        market: 'Markt',
        procession: 'Umzug / Prozession',
        other: 'Sonstiges',
    }

    const navigate = useNavigate()

    const [closures, setClosures] = useState<ClosureListItem[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [errorMessage, setErrorMessage] = useState<string>('')
    const [globalFilter, setGlobalFilter] = useState<string>('')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [typeFilter, setTypeFilter] = useState<string>('all')
    const [deletingClosureId, setDeletingClosureId] = useState<string | null>(null)

    useEffect(() => {
        const currentUser = auth.currentUser

        if (!currentUser) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setClosures([])
            setIsLoading(false)
            setErrorMessage('Sie müssen eingeloggt sein, um Sperren zu laden.')

            return
        }

        const closuresQuery = query(
            collection(db, 'closures'),
            where('createdBy', '==', currentUser.uid),
            orderBy('createdAt', 'desc'),
        )

        return onSnapshot(
            closuresQuery,
            (snapshot) => {
                const loadedClosures = snapshot.docs.map((closureDocument) => ({
                    id: closureDocument.id,
                    ...closureDocument.data(),
                })) as ClosureListItem[]

                setClosures(loadedClosures)
                setIsLoading(false)
                setErrorMessage('')
            },
            (error) => {
                console.error('Fehler beim Laden der Sperren:', error)
                setErrorMessage('Die Sperren konnten nicht geladen werden.')
                setIsLoading(false)
            },
        )
    }, [])

    const formatDateTime = (timestamp: Timestamp) => {
        return timestamp.toDate().toLocaleString('de-AT', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const formatDateRange = (startDate: Timestamp, endDate: Timestamp) => {
        const start = startDate.toDate()
        const end = endDate.toDate()
        const today = new Date()

        const isToday =
            start.toDateString() === today.toDateString() &&
            end.toDateString() === today.toDateString()

        if (isToday) {
            return 'Heute'
        }

        return `${formatDateTime(startDate)} - ${formatDateTime(endDate)}`
    }

    const getClosureStatus = (startDate: Timestamp, endDate: Timestamp): ClosureStatus => {
        const now = new Date()
        const start = startDate.toDate()
        const end = endDate.toDate()

        if (now < start) {
            return 'Geplant'
        }

        if (now > end) {
            return 'Beendet'
        }

        return 'Aktiv'
    }

    const getStatusClasses = (status: ClosureStatus) => {
        switch (status) {
            case 'Aktiv':
                return 'bg-red-50 text-red-700'
            case 'Geplant':
                return 'bg-orange-50 text-orange-700'
            case 'Beendet':
                return 'bg-emerald-50 text-emerald-700'
            default:
                return 'bg-pavio-primary/10 text-pavio-primary'
        }
    }

    const deleteClosure = async (closure: ClosureListItem) => {
        const shouldDelete = window.confirm(
            `Möchten Sie die Sperre "${closure.title}" wirklich löschen? Dieser Vorgang kann nicht rückgängig gemacht werden.`,
        )

        if (!shouldDelete) {
            return
        }

        const currentUser = auth.currentUser

        if (!currentUser) {
            setErrorMessage('Sie müssen eingeloggt sein, um eine Sperre zu löschen.')
            return
        }

        setDeletingClosureId(closure.id)
        setErrorMessage('')

        try {
            const closureDocumentRef = doc(db, 'closures', closure.id)
            const closureSnapshot = await getDoc(closureDocumentRef)

            if (!closureSnapshot.exists()) {
                setErrorMessage('Diese Sperre existiert nicht oder wurde bereits gelöscht.')
                return
            }

            const closureData = {
                id: closureSnapshot.id,
                ...closureSnapshot.data(),
            } as ClosureListItem

            if (closureData.createdBy !== currentUser.uid) {
                setErrorMessage('Sie haben keine Berechtigung, diese Sperre zu löschen.')
                return
            }

            const photoUrls = closureData.photoUrls ?? []

            await Promise.allSettled(
                photoUrls.map((photoUrl) => deleteObject(ref(storage, photoUrl))),
            )

            await deleteDoc(closureDocumentRef)
        } catch (error) {
            console.error('Fehler beim Löschen der Sperre:', error)
            setErrorMessage('Die Sperre konnte nicht gelöscht werden.')
        } finally {
            setDeletingClosureId(null)
        }
    }

    const filteredClosures = useMemo(() => {
        return closures.filter((closure) => {
            const status = getClosureStatus(closure.startDate, closure.endDate)

            const matchesStatus = statusFilter === 'all' || status === statusFilter
            const matchesType = typeFilter === 'all' || closure.type === typeFilter

            return matchesStatus && matchesType
        })
    }, [closures, statusFilter, typeFilter])

    const columns = useMemo<ColumnDef<ClosureListItem>[]>(
        () => [
            {
                accessorKey: 'title',
                header: 'Titel & Ort',
                cell: ({row}) => (
                    <div className='grid gap-1'>
                        <span className='font-black leading-tight text-pavio-text'>
                            {row.original.title}
                        </span>
                        <span className='text-sm font-medium text-pavio-muted'>
                            {row.original.address || 'Kein Ort angegeben'}
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: 'type',
                header: 'Typ',
                cell: ({row}) => (
                    <span className='inline-flex rounded-lg bg-[#f4f2f6] px-3 py-1.5 text-xs font-bold text-[#5d5669]'>
                        {typeLabels[row.original.type] ?? row.original.type}
                    </span>
                ),
            },
            {
                id: 'period',
                header: 'Zeitraum',
                cell: ({row}) => (
                    <span className='font-semibold text-pavio-text'>
                        {formatDateRange(row.original.startDate, row.original.endDate)}
                    </span>
                ),
            },
            {
                id: 'status',
                header: 'Status',
                cell: ({row}) => {
                    const status = getClosureStatus(row.original.startDate, row.original.endDate)

                    return (
                        <span
                            className={[
                                'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-[0.06em]',
                                getStatusClasses(status),
                            ].join(' ')}
                        >
                            <span className='h-1.5 w-1.5 rounded-full bg-current'/>
                            {status}
                        </span>
                    )
                },
            },
            {
                id: 'actions',
                header: 'Aktionen',
                cell: ({row}) => (
                    <div className='flex items-center gap-2'>
                        <button
                            className='inline-flex h-9 w-9 items-center justify-center rounded-lg text-pavio-muted transition hover:bg-pavio-primary/10 hover:text-pavio-primary'
                            type='button'
                            aria-label={`${row.original.title} bearbeiten`}
                            onClick={(event: MouseEvent<HTMLButtonElement>) => {
                                event.stopPropagation()
                                navigate(`/sperren/${row.original.id}/bearbeiten`)
                            }}
                        >
                            <Edit3 size={17} strokeWidth={2.4}/>
                        </button>

                        <button
                            className='inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50'
                            type='button'
                            aria-label={`${row.original.title} löschen`}
                            disabled={deletingClosureId === row.original.id}
                            onClick={(event: MouseEvent<HTMLButtonElement>) => {
                                event.stopPropagation()
                                void deleteClosure(row.original)
                            }}
                        >
                            {
                                deletingClosureId === row.original.id ? (
                                    <Loader2 className='animate-spin' size={17} strokeWidth={2.4}/>
                                ) : (
                                    <Trash2 size={17} strokeWidth={2.4}/>
                                )
                            }
                        </button>
                    </div>
                ),
            },
        ], [deletingClosureId, navigate])

    const table = useReactTable({
        data: filteredClosures,
        columns,
        state: {
            globalFilter,
        },
        initialState: {
            pagination: {
                pageIndex: 0,
                pageSize: 6,
            },
        },
        globalFilterFn: (row, _columnId, filterValue) => {
            const searchValue = String(filterValue).toLowerCase()

            return [
                row.original.title,
                row.original.address,
                typeLabels[row.original.type] ?? row.original.type,
                getClosureStatus(row.original.startDate, row.original.endDate),
            ]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(searchValue))
        },
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    })

    const resetFilters = () => {
        setGlobalFilter('')
        setStatusFilter('all')
        setTypeFilter('all')
    }

    return (
        <section className='grid gap-6'>
            <div className='flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
                <div>
                    <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                        Verwaltung
                    </p>
                    <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                        Sperren
                    </h1>
                </div>

                <button
                    className='rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover'
                    type='button'
                    onClick={() => navigate('/sperren/neu')}
                >
                    Neue Sperre
                </button>
            </div>

            <section
                className='rounded-[18px] border border-pavio-border bg-white p-4 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <div className='grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-center'>
                    <label className='relative block'>
                        <span className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-pavio-muted'>
                            <Search size={18} strokeWidth={2.4}/>
                        </span>
                        <input
                            className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-11 py-3 text-sm font-semibold text-pavio-text outline-none transition placeholder:text-pavio-muted focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                            placeholder='Suchen nach Titel, Ort...'
                            value={globalFilter}
                            onChange={(event) => setGlobalFilter(event.target.value)}
                        />
                    </label>

                    <select
                        className='rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-sm font-bold text-[#5d5669] outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value='all'>Status: Alle</option>
                        <option value='Aktiv'>Aktiv</option>
                        <option value='Geplant'>Geplant</option>
                        <option value='Beendet'>Beendet</option>
                    </select>

                    <select
                        className='rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-sm font-bold text-[#5d5669] outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                        value={typeFilter}
                        onChange={(event) => setTypeFilter(event.target.value)}
                    >
                        <option value='all'>Typ: Alle</option>
                        <option value='construction'>Baustelle</option>
                        <option value='event'>Veranstaltung</option>
                        <option value='market'>Markt</option>
                        <option value='procession'>Umzug / Prozession</option>
                        <option value='other'>Sonstiges</option>
                    </select>

                    <button
                        className='rounded-xl border border-pavio-border bg-white px-4 py-3 text-sm font-bold text-[#5d5669] transition hover:bg-[#fbfafc]'
                        type='button'
                        onClick={resetFilters}
                    >
                        Filter zurücksetzen
                    </button>
                </div>
            </section>

            <section
                className='overflow-hidden rounded-[18px] border border-pavio-border bg-white shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                {isLoading && (
                    <p className='p-6 text-sm font-semibold text-pavio-muted'>
                        Sperren werden geladen...
                    </p>
                )}

                {errorMessage && (
                    <p className='p-6 text-sm font-semibold text-red-600'>
                        {errorMessage}
                    </p>
                )}

                {!isLoading && !errorMessage && closures.length === 0 && (
                    <p className='p-6 text-sm font-semibold text-pavio-muted'>
                        Es wurden noch keine eigenen Sperren erstellt.
                    </p>
                )}

                {!isLoading && !errorMessage && closures.length > 0 && table.getRowModel().rows.length === 0 && (
                    <p className='p-6 text-sm font-semibold text-pavio-muted'>
                        Keine Sperren für die aktuellen Filter gefunden.
                    </p>
                )}

                {!isLoading && !errorMessage && closures.length > 0 && table.getRowModel().rows.length > 0 && (
                    <>
                        <div className='overflow-x-auto'>
                            <table className='w-full min-w-[820px] border-collapse text-left'>
                                <thead>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <tr className='border-b border-pavio-border' key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <th
                                                className='px-6 py-4 text-xs font-black uppercase tracking-[0.06em] text-pavio-muted'
                                                key={header.id}
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(header.column.columnDef.header, header.getContext())}
                                            </th>
                                        ))}
                                    </tr>
                                ))}
                                </thead>

                                <tbody>
                                {table.getRowModel().rows.map((row) => (
                                    <tr
                                        className='cursor-pointer border-b border-pavio-border transition last:border-b-0 hover:bg-[#fbfafc]'
                                        key={row.id}
                                        role='button'
                                        tabIndex={0}
                                        onClick={() => navigate(`/sperren/${row.original.id}`)}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter') {
                                                navigate(`/sperren/${row.original.id}`)
                                            }
                                        }}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td className='px-6 py-4 align-middle' key={cell.id}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        <div
                            className='flex flex-col gap-3 border-t border-pavio-border px-4 py-4 text-sm font-semibold text-pavio-muted sm:flex-row sm:items-center sm:justify-between'>
                            <span>
                                Zeige {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
                                {' '}-
                                {Math.min(
                                    (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                                    table.getFilteredRowModel().rows.length,
                                )}
                                {' '}von {table.getFilteredRowModel().rows.length} Einträgen
                            </span>

                            <div className='flex items-center gap-2'>
                                <button
                                    className='rounded-lg border border-pavio-border bg-white px-4 py-2 text-sm font-bold text-[#5d5669] transition hover:bg-[#fbfafc] disabled:cursor-not-allowed disabled:opacity-50'
                                    type='button'
                                    disabled={!table.getCanPreviousPage()}
                                    onClick={() => table.previousPage()}
                                >
                                    Zurück
                                </button>

                                <button
                                    className='rounded-lg border border-pavio-border bg-white px-4 py-2 text-sm font-bold text-[#5d5669] transition hover:bg-[#fbfafc] disabled:cursor-not-allowed disabled:opacity-50'
                                    type='button'
                                    disabled={!table.getCanNextPage()}
                                    onClick={() => table.nextPage()}
                                >
                                    Weiter
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </section>
        </section>
    )
}