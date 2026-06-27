/**
 * @fileoverview Timeline-Screen für kommende Sperren und Ereignisse
 *
 * Zeigt eine chronologische Übersicht aller bevorstehenden
 * und laufenden Straßensperren, gruppiert nach Monaten.
 *
 * **Features:**
 * - Filterbare Ansicht (Zukünftige, Laufende, Meine Routen, Baustellen)
 * - Monatliche Gruppierung mit Timeline-Visualisierung
 * - Echtzeit-Updates via Firestore-Subscription
 * - Pull-to-Refresh und "Mehr laden" Pagination
 * - Detail-Drawer für einzelne Sperren
 *
 * @module app/(tabs)/timeline
 */

import React, {useCallback, useEffect, useMemo, useState} from 'react'
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Text,
    FlatList,
} from 'react-native'
import {format, differenceInDays, differenceInMonths} from 'date-fns'
import {de} from 'date-fns/locale'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useFocusEffect} from "@react-navigation/native"
import {collection, getDocs, query, where} from "firebase/firestore"
import type {QueryDocumentSnapshot} from 'firebase/firestore'

import {auth, db} from "../../lib/firebase"
import {fetchUpcomingClosuresPage, subscribeToClosures} from '../../lib/collections/closures'
import {isRouteAffectedByClosure, toClosureDoc, UserRouteDoc} from "../../shared/utils/routeClosureCheck"

import {Drawer} from "../../components/ui/drawer/drawer"
import {RouteHazardDrawerContent} from "../../components/form/map/routeHazardDrawerContent"
import {AnimatedDrawerContentSwitcher} from "../../components/form/map/animatedDrawerContentSwitcher"
import ScreenHeader from "../../components/ui/header/screenHeader"
import ScreenWrapper from "../../components/ui/layout/screenWrapper"
import {ScreenStateContainer} from "../../components/ui/state/screenStateContainer"

import {useTheme, useThemedStyles} from "../../shared/theme/themeProvider"
import type {Theme} from "../../shared/theme/types"
import type {Closure, ClosureType} from '../../shared/types/closure'
import type {RouteInfo} from "../../shared/types/routeInfo"
import {CalendarDays, Clock3} from "lucide-react-native"

/**
 * Verfügbare Filter für die Timeline.
 * @typedef {string} FilterType
 */
type FilterType = 'all' | 'running' | 'routes' | 'construction' | 'future'

/**
 * Deutsche Labels für Sperren-Typen.
 * @constant
 */
const typeLabels: Record<ClosureType, string> = {
    construction: 'Baustelle',
    maintenance: 'Instandhaltung',
    alternating_traffic: 'Wechselverkehr',
    road_closure: 'Straßensperre',
    traffic_lights: 'Ampelregelung',
    congestion: 'Stau',
    event: 'Veranstaltung',
    market: 'Markt',
    procession: 'Umzug',
    hazard: 'Gefahrenstelle',
    other: 'Hinweis',
}

/**
 * Farben für Sperren-Typen in der Timeline.
 * @constant
 */
const typeColors: Record<ClosureType, string> = {
    construction: '#C8443D',
    maintenance: '#E67E22',
    alternating_traffic: '#F39C12',
    road_closure: '#C8443D',
    traffic_lights: '#F39C12',
    congestion: '#E67E22',
    event: '#9B59B6',
    market: '#3498DB',
    procession: '#9B59B6',
    hazard: '#C8443D',
    other: '#95A5A6',
}

/**
 * Formatiert die Dauer einer Sperre.
 *
 * @param startDate - Startdatum
 * @param endDate - Enddatum
 * @returns Formatierte Dauer (z.B. "5 Tage" oder "2 Monate")
 */
const formatDuration = (startDate?: Date, endDate?: Date): string => {
    if (!startDate || !endDate) return ''

    const days = differenceInDays(endDate, startDate) + 1
    const months = differenceInMonths(endDate, startDate)

    if (months >= 1) {
        return `${months} Monat${months > 1 ? 'e' : ''}`
    }

    return `${days} Tag${days > 1 ? 'e' : ''}`
}

/**
 * Prüft ob eine Sperre in der Zukunft liegt.
 * @param c - Die zu prüfende Sperre
 */
const isFuture = (c: Closure) =>
    c.startDate ? c.startDate.getTime() > Date.now() : false

/**
 * Prüft ob eine Sperre aktuell läuft.
 * @param c - Die zu prüfende Sperre
 */
const isRunning = (c: Closure) =>
    c.startDate && c.endDate
        ? c.startDate.getTime() <= Date.now() &&
        c.endDate.getTime() >= Date.now()
        : false

/**
 * Prüft ob eine Sperre vom Typ Baustelle ist.
 * @param c - Die zu prüfende Sperre
 */
const isConstruction = (c: Closure) =>
    c.type === 'construction'

/**
 * Struktur für nach Monaten gruppierte Sperren.
 * @interface GroupedClosures
 */
interface GroupedClosures {
    /** Monatsname (z.B. "JANUAR") */
    month: string
    /** Jahr (z.B. 2024) */
    year: number
    /** Monatsindex (0-11) */
    monthIndex: number
    /** Sperren in diesem Monat */
    items: Closure[]
}

/**
 * Gruppiert Sperren nach Monaten für die Timeline-Anzeige.
 *
 * @param closures - Array aller Sperren
 * @returns Gruppierte und sortierte Sperren
 */
const groupClosuresByMonth = (closures: Closure[]): GroupedClosures[] => {
    // Sperren ohne Startdatum herausfiltern
    const closuresWithDates = closures.filter((closure) => closure.startDate != null)

    // Nach Startdatum sortieren
    const sorted = [...closuresWithDates].sort((a, b) => {
        return a.startDate!.getTime() - b.startDate!.getTime()
    })

    const groups: Map<string, GroupedClosures> = new Map()

    for (const closure of sorted) {
        const startDate = closure.startDate!
        const year = startDate.getFullYear()
        const monthIndex = startDate.getMonth()
        const key = `${year}-${monthIndex}`

        if (groups.has(key)) {
            groups.get(key)!.items.push(closure)
        } else {
            const monthName = format(startDate, 'MMMM', {locale: de}).toUpperCase()
            groups.set(key, {
                month: monthName,
                year,
                monthIndex,
                items: [closure],
            })
        }
    }

    // Nach Jahr/Monat sortieren
    return Array.from(groups.values()).sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year
        return a.monthIndex - b.monthIndex
    })
}

/**
 * Timeline-Screen für kommende Sperren und Ereignisse.
 *
 * Zeigt eine chronologische, nach Monaten gruppierte Übersicht
 * aller Straßensperren mit Filtermöglichkeiten.
 *
 * @returns React-Komponente für den Timeline-Screen
 */
export default function Timeline() {
    /** Anzahl der Sperren pro Seite */
    const PAGE_SIZE = 15

    const insets = useSafeAreaInsets()

    // ═══════════════════════════════════════════════════════════
    // State
    // ═══════════════════════════════════════════════════════════

    const [activeFilter, setActiveFilter] = useState<FilterType>('all')
    const [closures, setClosures] = useState<Closure[]>([])
    const [selectedClosure, setSelectedClosure] = useState<Closure | null>(null)
    const [cursor, setCursor] = useState<QueryDocumentSnapshot | null>(null)
    const [hasMore, setHasMore] = useState(true)
    const [isLoading, setIsLoading] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [myRoutes, setMyRoutes] = useState<(UserRouteDoc & { id: string })[]>([])

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    const loadInitial = useCallback(async (isRefresh = false) => {
        try {
            setError(null)

            if (!isRefresh) setIsLoading(true)

            const page = await fetchUpcomingClosuresPage(PAGE_SIZE, null)

            setClosures(page.closures)
            setCursor(page.nextCursor)
            setHasMore(page.hasMore)
        } catch (err) {
            console.error('Error loading closures:', err)
            setError('Fehler beim Laden der Daten')
        } finally {
            setIsLoading(false)
            setRefreshing(false)
        }
    }, [])

    const loadMore = useCallback(async () => {
        if (!hasMore || isLoadingMore || isLoading) return

        try {
            setIsLoadingMore(true)

            const page = await fetchUpcomingClosuresPage(PAGE_SIZE, cursor)

            setClosures((prev) => [...prev, ...page.closures])
            setCursor(page.nextCursor)
            setHasMore(page.hasMore)
        } catch (err) {
            console.error('Error loading more closures:', err)
        } finally {
            setIsLoadingMore(false)
        }
    }, [cursor, hasMore, isLoadingMore, isLoading])

    useEffect(() => {
        loadInitial()
    }, [loadInitial])

    const onRefresh = useCallback(() => {
        setRefreshing(true)
        loadInitial(true)
    }, [loadInitial])


    /** Filter-Optionen für die Horizontalleiste */
    const filters: { key: FilterType; label: string }[] = [
        {key: 'future', label: 'Zukünftige'},
        {key: 'running', label: 'Laufende'},
        {key: 'routes', label: 'Meine Routen'},
        {key: 'construction', label: 'Baustellen'},
    ]

    useFocusEffect(
        useCallback(() => {
            async function loadMyRoutes() {
                const userId = auth.currentUser?.uid
                if (!userId) return

                const routesSnap = await getDocs(
                    query(collection(db, 'user_routes'), where('userId', '==', userId))
                )
                setMyRoutes(
                    routesSnap.docs.map((d) => ({id: d.id, ...(d.data() as UserRouteDoc)}))
                )
            }

            loadMyRoutes()
        }, [])
    )

    const [allClosures, setAllClosures] = useState<Closure[]>([])

    useEffect(() => {
        const unsubscribe = subscribeToClosures(
            (data) => {
                setAllClosures(data)
                setIsLoading(false)
            },
            (error) => {
                console.error('[Timeline] Fehler beim Laden aller Sperren:', error)
                setError('Fehler beim Laden der Daten')
                setIsLoading(false)
            }
        )
        return unsubscribe
    }, [])

    const affectedClosureIds = useMemo(() => {
        if (myRoutes.length === 0) return new Set<string>()

        const ids = new Set<string>()
        for (const closure of allClosures) {
            const closureDoc = toClosureDoc(closure)
            const isAffected = myRoutes.some((route) =>
                isRouteAffectedByClosure(route, closureDoc)
            )
            if (isAffected) ids.add(closure.id)
        }
        return ids
    }, [allClosures, myRoutes])

    const filteredClosures = useMemo(() => {
        return allClosures.filter((c) => {
            if (activeFilter === 'running' && !isRunning(c)) return false
            if (activeFilter === 'future' && !isFuture(c)) return false
            if (activeFilter === 'construction' && !isConstruction(c)) return false
            if (activeFilter === 'routes' && !affectedClosureIds.has(c.id)) return false

            return true
        })
    }, [allClosures, activeFilter, affectedClosureIds])


    const groupedClosures = useMemo(() => {
        return groupClosuresByMonth(filteredClosures)
    }, [filteredClosures])


    const renderClosureItem = useCallback((closure: Closure) => {
        const dayNumber = closure.startDate
            ? format(closure.startDate, 'dd')
            : '--'
        const dotColor = typeColors[closure.type] || '#95A5A6'

        return (
            <View key={closure.id} style={styles.closureItem}>
                <View style={styles.railColumn}>
                    <View style={[styles.dayCircle, {backgroundColor: dotColor}]}>
                        <Text style={styles.dayCircleText}>{dayNumber}.</Text>
                    </View>
                </View>

                <View style={styles.cardContainer}>
                    <TouchableOpacity style={styles.card}
                                      activeOpacity={0.7}
                                      onPress={() => setSelectedClosure(closure)}>
                        <View style={[styles.cardColorBar, {backgroundColor: dotColor}]}/>

                        <View style={styles.cardContent}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.typeLabel}>
                                    {typeLabels[closure.type]}
                                </Text>

                                <View style={styles.durationBadge}>
                                    <Clock3 size={12}
                                            color={theme.colors.textSecondary}
                                            strokeWidth={2.4}/>

                                    <Text style={styles.durationText}>
                                        {formatDuration(closure.startDate, closure.endDate)}
                                    </Text>
                                </View>
                            </View>

                            <Text style={styles.cardTitle}>{closure.title}</Text>
                            <Text style={styles.cardDescription} numberOfLines={2}>
                                {closure.description}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }, [styles, theme.colors.textSecondary])

    const renderMonthSection = useCallback(({item}: { item: GroupedClosures }) => (
        <View style={styles.monthSection}>
            <Text style={styles.monthLabel}>{item.month} {item.year}</Text>

            <View style={styles.timelineContainer}>
                <View style={styles.timelineLine}/>

                {item.items.map(renderClosureItem)}
            </View>
        </View>
    ), [renderClosureItem, styles])

    const renderListFooter = useCallback(() => {
        if (isLoading || error || !hasMore) return null

        return (
            <TouchableOpacity style={styles.loadMoreButton}
                              onPress={loadMore}
                              disabled={isLoadingMore}
                              activeOpacity={0.7}>
                {
                    isLoadingMore
                        ? <ActivityIndicator size="small" color="#0D0221"/>
                        : <Text style={styles.loadMoreText}>Mehr laden</Text>
                }
            </TouchableOpacity>
        )
    }, [error, hasMore, isLoading, isLoadingMore, loadMore, styles])

    return (
        <ScreenWrapper>
            {/* Header */}
            <ScreenHeader title="Was kommt auf dich zu?"/>

            {/* Filter Buttons */}
            <ScrollView horizontal
                        style={styles.filterScroll}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filterContainer}>
                {
                    filters.map((filter) => (
                        <TouchableOpacity key={filter.key}
                                          style={[
                                              styles.filterButton,
                                              activeFilter === filter.key && styles.filterButtonActive,
                                          ]}
                                          onPress={() => setActiveFilter(filter.key)}
                                          activeOpacity={0.7}>

                            <Text style={[
                                styles.filterText,
                                activeFilter === filter.key && styles.filterTextActive,
                            ]}>
                                {filter.label}
                            </Text>
                        </TouchableOpacity>
                    ))
                }
            </ScrollView>

            <ScreenStateContainer loading={isLoading && !refreshing}
                                  error={error}
                                  empty={groupedClosures.length === 0}
                                  loadingTitle="Ereignisse werden geladen"
                                  loadingDescription="Wir suchen kommende Sperren, Baustellen und Veranstaltungen..."
                                  emptyTitle="Keine bevorstehenden oder laufenden Ereignisse"
                                  emptyDescription="Für diesen Filter wurden aktuell keine zukünftigen Sperren oder Ereignisse gefunden."
                                  emptyIcon={CalendarDays}
                                  retryAction={{
                                      label: 'Erneut versuchen',
                                      onPress: onRefresh,
                                  }}
                                  fullHeight={false}>

                <FlatList data={groupedClosures}
                          keyExtractor={(item) => `${item.year}-${item.monthIndex}`}
                          renderItem={renderMonthSection}
                          contentContainerStyle={styles.scrollContent}
                          showsVerticalScrollIndicator={false}
                          refreshing={refreshing}
                          onRefresh={onRefresh}
                          ListFooterComponent={renderListFooter}/>
            </ScreenStateContainer>

            {
                selectedClosure !== null && (
                    <Drawer snapPoints={['60%', '95%']}
                            initialSnapIndex={0}
                            visible
                            onClose={() => setSelectedClosure(null)}
                            showBackdrop
                            enableClose>
                        <AnimatedDrawerContentSwitcher activeKey={selectedClosure?.id ?? 'empty'}>
                            <RouteHazardDrawerContent
                                route={{affectedClosures: [selectedClosure]} as unknown as RouteInfo}/>
                        </AnimatedDrawerContentSwitcher>
                    </Drawer>
                )
            }
        </ScreenWrapper>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        scrollContent: {
            paddingHorizontal: 16,
            paddingBottom: 32,
        },
        header: {
            paddingTop: 24,
            paddingBottom: 16,
        },
        heading: {
            fontSize: 28,
            fontWeight: '700',
            color: theme.colors.text,
        },
        subtitle: {
            marginTop: 4,
            fontSize: 15,
            color: theme.colors.textSecondary,
            lineHeight: 20,
        },
        filterScroll: {
            flexGrow: 0,
            flexShrink: 0,
            height: 44,
            maxHeight: 44,
            marginBottom: 24,
        },
        filterContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        filterButton: {
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 999,
            backgroundColor: theme.colors.background,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
        filterButtonActive: {
            backgroundColor: theme.colors.accentSoftBg,
            borderColor: theme.colors.tertiaryAction,
        },
        filterText: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.text,
        },
        filterTextActive: {
            color: theme.colors.text
        },
        monthSection: {
            marginBottom: 24,
        },
        monthLabel: {
            fontSize: 12,
            fontWeight: '700',
            color: theme.colors.textSecondary,
            letterSpacing: 1.5,
            marginBottom: 12,
            marginLeft: 56,
        },
        timelineContainer: {
            position: 'relative',
        },
        timelineLine: {
            position: 'absolute',
            left: 21,
            top: 8,
            bottom: 8,
            width: 2,
            backgroundColor: theme.colors.textSecondary,
            borderRadius: 1,
        },
        closureItem: {
            flexDirection: 'row',
            marginBottom: 16,
            alignItems: 'flex-start',
            gap: 12,
        },
        railColumn: {
            width: 44,
            alignItems: 'center',
            paddingTop: 6,
        },
        dayCircle: {
            width: 30,
            height: 30,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: theme.colors.border,
            zIndex: 1,
        },
        dayCircleText: {
            fontSize: 12,
            fontWeight: '700',
            color: theme.colors.text,
        },
        cardContainer: {
            flex: 1,
        },
        card: {
            backgroundColor: theme.colors.background,
            borderRadius: 14,
            flexDirection: 'row',
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: theme.colors.border,
            shadowColor: '#000',
            shadowOffset: {
                width: 0,
                height: 2
            },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 2,
        },
        cardColorBar: {
            width: 4,
        },
        cardContent: {
            flex: 1,
            padding: 14,
        },
        cardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 6,
        },
        typeLabel: {
            fontSize: 13,
            fontWeight: '500',
            color: theme.colors.textSecondary,
        },
        durationBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 8,
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            borderWidth: 1
        },
        durationText: {
            fontSize: 12,
            fontWeight: '600',
            color: theme.colors.text,
        },
        cardTitle: {
            fontSize: 16,
            fontWeight: '700',
            color: theme.colors.text,
            marginBottom: 4,
        },
        cardDescription: {
            fontSize: 14,
            color: theme.colors.textSecondary,
            lineHeight: 20,
        },
        emptyState: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 64,
        },
        emptyText: {
            fontSize: 15,
            color: theme.colors.textSecondary,
            textAlign: 'center',
        },
        loadingContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 64,
        },
        loadingText: {
            marginTop: 12,
            fontSize: 15,
            color: theme.colors.text,
        },
        errorContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 64,
            paddingHorizontal: 16,
        },
        errorText: {
            fontSize: 15,
            color: theme.colors.error,
            textAlign: 'center',
            marginBottom: 12,
        },
        retryButton: {
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 14,
            backgroundColor: theme.colors.background,
        },
        retryButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.text,
        },
        loadMoreButton: {
            alignSelf: 'center',
            marginTop: 8,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 999,
            backgroundColor: theme.colors.background,
            borderWidth: 1,
            borderColor: theme.colors.border,
            minWidth: 140,
            alignItems: 'center',
            justifyContent: 'center',
        },
        loadMoreText: {
            fontSize: 14,
            fontWeight: '700',
            color: theme.colors.text,
        },
    })
